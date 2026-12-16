import { PDFDocument } from 'pdf-lib';
import type { SupportingDocCategory, SupportingDocumentMeta } from '../types/cv';

export interface SupportingDocumentRecord extends SupportingDocumentMeta {
  pdfBytes: ArrayBuffer;
}

export interface MergedPdfPackageResult {
  blob: Blob;
  totalPages: number;
  mergedCount: number;
  skippedFiles: string[];
}

const DB_NAME = 'cv_studyosu_supporting_docs_v1';
const DB_VERSION = 1;
const STORE_NAME = 'attachments';
export const MAX_SUPPORTING_PDF_BYTES = 20 * 1024 * 1024; // 20 MB per PDF
export const WARNING_SUPPORTING_PDF_BYTES = 5 * 1024 * 1024; // 5 MB warning threshold

export function normalizePdfFileName(rawName: string): string {
  const cleaned = rawName
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return `${cleaned || 'Destekleyici_Belge'}.pdf`;
}

export const SUPPORTING_DOC_CATEGORIES: {
  id: SupportingDocCategory;
  label: string;
  hint: string;
}[] = [
  { id: 'portfolio', label: 'Portfolyo', hint: 'Tasarım, proje veya ürün sunumu' },
  { id: 'transcript', label: 'Transkript', hint: 'Üniversite not dökümü belgesi' },
  { id: 'certificate', label: 'Sertifika', hint: 'Eğitim, kurs veya dil belgesi' },
  { id: 'reference', label: 'Referans Mektubu', hint: 'Akademik veya yönetici referansı' },
  { id: 'cover_letter', label: 'Ön Yazı / Niyet', hint: 'Motivasyon veya başvuru mektubu' },
  { id: 'other', label: 'Diğer Belge', hint: 'Ek çalışma, makale veya belge' },
];

export function getSupportingCategoryLabel(cat: SupportingDocCategory): string {
  return (
    SUPPORTING_DOC_CATEGORIES.find((c) => c.id === cat)?.label || 'Diğer Belge'
  );
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// In-memory fallback if IndexedDB is blocked in a restricted sandboxed iframe
const memoryFallback = new Map<string, SupportingDocumentRecord>();

function openSupportingDocsDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('docId', 'docId', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function stripBytes(record: SupportingDocumentRecord): SupportingDocumentMeta {
  const { pdfBytes: _unused, ...meta } = record;
  return meta;
}

function sortByOrder<T extends { order: number; addedAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.addedAt.localeCompare(b.addedAt);
  });
}

function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  // Standard PDFs begin with "%PDF-" (some generators prepend a few whitespace/BOM bytes)
  const searchLen = Math.min(bytes.length - 5, 1024);
  for (let i = 0; i <= searchLen; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

function cleanDefaultTitle(fileName: string): string {
  return fileName
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || 'Destekleyici Belge';
}

export async function listSupportingDocsMeta(
  docId: string
): Promise<SupportingDocumentMeta[]> {
  if (!docId) return [];
  const db = await openSupportingDocsDB();
  if (!db) {
    const list = Array.from(memoryFallback.values())
      .filter((r) => r.docId === docId)
      .map(stripBytes);
    return sortByOrder(list);
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const index = store.index('docId');
      const req = index.getAll(docId);
      req.onsuccess = () => {
        const records = (req.result as SupportingDocumentRecord[]) || [];
        resolve(sortByOrder(records.map(stripBytes)));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function getIncludedSupportingDocsWithBytes(
  docId: string
): Promise<SupportingDocumentRecord[]> {
  if (!docId) return [];
  const db = await openSupportingDocsDB();
  if (!db) {
    const list = Array.from(memoryFallback.values()).filter(
      (r) => r.docId === docId && r.includedInExport
    );
    return sortByOrder(list);
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const index = store.index('docId');
      const req = index.getAll(docId);
      req.onsuccess = () => {
        const records = ((req.result as SupportingDocumentRecord[]) || []).filter(
          (r) => r.includedInExport && r.pdfBytes && r.pdfBytes.byteLength > 0
        );
        resolve(sortByOrder(records));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function addSupportingPdf(
  docId: string,
  file: File,
  category: SupportingDocCategory,
  customTitle?: string
): Promise<SupportingDocumentMeta> {
  const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
  const isPdfMime = file.type === 'application/pdf' || file.type === '';
  if (!isPdfExt && !isPdfMime) {
    throw new Error(`"${file.name}" geçerli bir PDF dosyası değil.`);
  }
  if (file.size <= 0) {
    throw new Error(`"${file.name}" dosyası boş.`);
  }
  if (file.size > MAX_SUPPORTING_PDF_BYTES) {
    throw new Error(
      `"${file.name}" maksimum 20 MB sınırını aşıyor (${formatFileSize(file.size)}).`
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const uint8 = new Uint8Array(arrayBuffer);
  if (!hasPdfMagicHeader(uint8)) {
    throw new Error(
      `"${file.name}" geçerli bir PDF başlığı (%PDF-) içermiyor.`
    );
  }

  let pageCount = 1;
  try {
    const parsedPdf = await PDFDocument.load(arrayBuffer, {
      ignoreEncryption: true,
    });
    pageCount = Math.max(1, parsedPdf.getPageCount());
  } catch {
    throw new Error(
      `"${file.name}" bozuk veya şifre korumalı olduğu için okunamadı. Şifresiz bir PDF yükleyin.`
    );
  }

  const existing = await listSupportingDocsMeta(docId);
  const maxOrder = existing.reduce((max, item) => Math.max(max, item.order), -1);

  const record: SupportingDocumentRecord = {
    id: `sdoc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    docId,
    fileName: file.name,
    title: (customTitle || '').trim() || cleanDefaultTitle(file.name),
    category,
    fileSize: file.size,
    pageCount,
    includedInExport: true,
    order: maxOrder + 1,
    addedAt: new Date().toISOString(),
    pdfBytes: arrayBuffer,
  };

  const db = await openSupportingDocsDB();
  if (!db) {
    memoryFallback.set(record.id, record);
    return stripBytes(record);
  }

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(new Error('PDF tarayıcı deposuna kaydedilemedi.'));
  });

  return stripBytes(record);
}

export async function updateSupportingDocMeta(
  id: string,
  patch: Partial<
    Pick<
      SupportingDocumentMeta,
      'title' | 'fileName' | 'category' | 'includedInExport' | 'order'
    >
  >
): Promise<SupportingDocumentMeta | null> {
  const db = await openSupportingDocsDB();
  if (!db) {
    const existing = memoryFallback.get(id);
    if (!existing) return null;
    const updated: SupportingDocumentRecord = { ...existing, ...patch };
    memoryFallback.set(id, updated);
    return stripBytes(updated);
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const existing = getReq.result as SupportingDocumentRecord | undefined;
        if (!existing) {
          resolve(null);
          return;
        }
        const updated: SupportingDocumentRecord = { ...existing, ...patch };
        store.put(updated);
        tx.oncomplete = () => resolve(stripBytes(updated));
        tx.onerror = () => resolve(null);
      };
      getReq.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function replaceSupportingDocBytes(
  id: string,
  newPdfBytes: ArrayBuffer,
  pageCount?: number
): Promise<SupportingDocumentMeta | null> {
  const db = await openSupportingDocsDB();
  if (!db) {
    const existing = memoryFallback.get(id);
    if (!existing) return null;
    const updated: SupportingDocumentRecord = {
      ...existing,
      pdfBytes: newPdfBytes,
      fileSize: newPdfBytes.byteLength,
      pageCount: pageCount ?? existing.pageCount,
    };
    memoryFallback.set(id, updated);
    return stripBytes(updated);
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const existing = getReq.result as SupportingDocumentRecord | undefined;
        if (!existing) {
          resolve(null);
          return;
        }
        const updated: SupportingDocumentRecord = {
          ...existing,
          pdfBytes: newPdfBytes,
          fileSize: newPdfBytes.byteLength,
          pageCount: pageCount ?? existing.pageCount,
        };
        store.put(updated);
        tx.oncomplete = () => resolve(stripBytes(updated));
        tx.onerror = () => resolve(null);
      };
      getReq.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function reorderSupportingDocs(
  docId: string,
  orderedIds: string[]
): Promise<void> {
  const db = await openSupportingDocsDB();
  if (!db) {
    orderedIds.forEach((id, idx) => {
      const rec = memoryFallback.get(id);
      if (rec && rec.docId === docId) {
        memoryFallback.set(id, { ...rec, order: idx });
      }
    });
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      orderedIds.forEach((id, idx) => {
        const req = store.get(id);
        req.onsuccess = () => {
          const rec = req.result as SupportingDocumentRecord | undefined;
          if (rec && rec.docId === docId) {
            store.put({ ...rec, order: idx });
          }
        };
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteSupportingDoc(id: string): Promise<void> {
  const db = await openSupportingDocsDB();
  if (!db) {
    memoryFallback.delete(id);
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteSupportingDocsForDraft(docId: string): Promise<void> {
  const items = await listSupportingDocsMeta(docId);
  await Promise.all(items.map((item) => deleteSupportingDoc(item.id)));
}

export async function cloneSupportingDocsForDraft(
  sourceDocId: string,
  targetDocId: string
): Promise<void> {
  const db = await openSupportingDocsDB();
  if (!db) {
    const sourceRecords = Array.from(memoryFallback.values()).filter(
      (r) => r.docId === sourceDocId
    );
    sourceRecords.forEach((rec, idx) => {
      const cloned: SupportingDocumentRecord = {
        ...rec,
        id: `sdoc_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        docId: targetDocId,
        pdfBytes: rec.pdfBytes.slice(0),
      };
      memoryFallback.set(cloned.id, cloned);
    });
    return;
  }

  const sourceRecords = await new Promise<SupportingDocumentRecord[]>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).index('docId').getAll(sourceDocId);
      req.onsuccess = () =>
        resolve((req.result as SupportingDocumentRecord[]) || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  if (sourceRecords.length === 0) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      sourceRecords.forEach((rec, idx) => {
        store.put({
          ...rec,
          id: `sdoc_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          docId: targetDocId,
          pdfBytes: rec.pdfBytes.slice(0),
        });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getSupportingDocBlob(id: string): Promise<Blob | null> {
  const db = await openSupportingDocsDB();
  if (!db) {
    const rec = memoryFallback.get(id);
    if (!rec) return null;
    return new Blob([rec.pdfBytes], { type: 'application/pdf' });
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = req.result as SupportingDocumentRecord | undefined;
        if (!rec || !rec.pdfBytes) {
          resolve(null);
          return;
        }
        resolve(new Blob([rec.pdfBytes], { type: 'application/pdf' }));
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function mergeCVWithSupportingPDFs(
  cvPdfBytes: ArrayBuffer,
  attachments: SupportingDocumentRecord[]
): Promise<MergedPdfPackageResult> {
  const mergedPdf = await PDFDocument.create();

  // 1. Copy CV pages first
  const cvDoc = await PDFDocument.load(cvPdfBytes);
  const cvPageIndices = cvDoc.getPageIndices();
  const copiedCvPages = await mergedPdf.copyPages(cvDoc, cvPageIndices);
  copiedCvPages.forEach((page) => mergedPdf.addPage(page));

  let mergedCount = 0;
  const skippedFiles: string[] = [];

  // 2. Append each included supporting PDF in user-defined order
  for (const attachment of attachments) {
    try {
      const attachDoc = await PDFDocument.load(attachment.pdfBytes, {
        ignoreEncryption: true,
      });
      const indices = attachDoc.getPageIndices();
      if (indices.length === 0) {
        skippedFiles.push(attachment.title || attachment.fileName);
        continue;
      }
      const copiedPages = await mergedPdf.copyPages(attachDoc, indices);
      copiedPages.forEach((page) => mergedPdf.addPage(page));
      mergedCount += 1;
    } catch (err) {
      console.warn(
        `Supporting PDF could not be merged (${attachment.fileName}):`,
        err
      );
      skippedFiles.push(attachment.title || attachment.fileName);
    }
  }

  const finalBytes = await mergedPdf.save();
  const blob = new Blob([new Uint8Array(finalBytes)], {
    type: 'application/pdf',
  });

  return {
    blob,
    totalPages: mergedPdf.getPageCount(),
    mergedCount,
    skippedFiles,
  };
}
