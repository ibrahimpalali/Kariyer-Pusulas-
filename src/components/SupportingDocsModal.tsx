import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  FilePlus2,
  FileText,
  LayoutGrid,
  Loader2,
  Minimize2,
  Package,
  Paperclip,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { SupportingDocCategory, SupportingDocumentMeta } from '../types/cv';
import {
  addSupportingPdf,
  deleteSupportingDoc,
  formatFileSize,
  getSupportingCategoryLabel,
  getSupportingDocBlob,
  MAX_SUPPORTING_PDF_BYTES,
  normalizePdfFileName,
  reorderSupportingDocs,
  replaceSupportingDocBytes,
  SUPPORTING_DOC_CATEGORIES,
  updateSupportingDocMeta,
  WARNING_SUPPORTING_PDF_BYTES,
} from '../utils/supportingDocsStorage';
import {
  compressPdfFile,
  PDF_COMPRESSION_MAX_INPUT_BYTES,
  renderPdfPageThumbnail,
  type PdfCompressionProgress,
} from '../utils/pdfCompression';

interface GalleryThumbEntry {
  status: 'loading' | 'ready' | 'error';
  dataUrl?: string;
  fileSize: number;
}

interface PendingOversizedFile {
  id: string;
  file: File;
  category: SupportingDocCategory;
}

interface SupportingDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  docId: string;
  docTitle: string;
  cvPageCount: number;
  attachments: SupportingDocumentMeta[];
  onAttachmentsChange: (next: SupportingDocumentMeta[]) => void;
  onDownloadPackage: (includeAttachments: boolean) => Promise<void>;
  isExportingPDF: boolean;
}

export const SupportingDocsModal: React.FC<SupportingDocsModalProps> = ({
  isOpen,
  onClose,
  docId,
  docTitle,
  cvPageCount,
  attachments,
  onAttachmentsChange,
  onDownloadPackage,
  isExportingPDF,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<SupportingDocCategory>('portfolio');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState<string>('');
  const [pendingOversizedFiles, setPendingOversizedFiles] = useState<
    PendingOversizedFile[]
  >([]);
  const [compressingId, setCompressingId] = useState<string | null>(null);
  const [compressionProgress, setCompressionProgress] =
    useState<PdfCompressionProgress | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);
  const [galleryThumbs, setGalleryThumbs] = useState<
    Record<string, GalleryThumbEntry>
  >({});
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    fileName: string;
    url: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);
  const galleryThumbsRef = useRef<Record<string, GalleryThumbEntry>>({});

  useEffect(() => {
    galleryThumbsRef.current = galleryThumbs;
  }, [galleryThumbs]);

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg(null);
      setInfoMsg(null);
      setRenamingId(null);
      setRenameDraft('');
      setPendingOversizedFiles([]);
      setCompressingId(null);
      setCompressionProgress(null);
      setIsGalleryOpen(false);
      if (previewDoc) {
        URL.revokeObjectURL(previewDoc.url);
        setPreviewDoc(null);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (attachments.length === 0 && isGalleryOpen) {
      setIsGalleryOpen(false);
    }
    // Prune thumbnail cache entries for deleted attachments
    const activeIds = new Set(attachments.map((a) => a.id));
    setGalleryThumbs((prev) => {
      const keys = Object.keys(prev);
      if (keys.every((k) => activeIds.has(k))) return prev;
      const next: Record<string, GalleryThumbEntry> = {};
      for (const k of keys) {
        if (activeIds.has(k)) next[k] = prev[k];
      }
      return next;
    });
  }, [attachments, isGalleryOpen]);

  // Lazily render first-page PDF thumbnails when the 'Preview All Attachments' gallery is open
  useEffect(() => {
    if (!isOpen || !isGalleryOpen || attachments.length === 0) return;
    let cancelled = false;

    const loadThumbnails = async () => {
      for (const item of attachments) {
        if (cancelled) break;
        const existing = galleryThumbsRef.current[item.id];
        if (
          existing &&
          existing.status === 'ready' &&
          existing.fileSize === item.fileSize
        ) {
          continue;
        }

        setGalleryThumbs((prev) => ({
          ...prev,
          [item.id]: { status: 'loading', fileSize: item.fileSize },
        }));

        try {
          const blob = await getSupportingDocBlob(item.id);
          if (!blob) throw new Error('Belge bulunamadı');
          const dataUrl = await renderPdfPageThumbnail(blob, {
            pageNumber: 1,
            maxWidth: 420,
            quality: 0.82,
          });
          if (cancelled) break;
          setGalleryThumbs((prev) => ({
            ...prev,
            [item.id]: { status: 'ready', dataUrl, fileSize: item.fileSize },
          }));
        } catch {
          if (cancelled) break;
          setGalleryThumbs((prev) => ({
            ...prev,
            [item.id]: { status: 'error', fileSize: item.fileSize },
          }));
        }
      }
    };

    void loadThumbnails();

    return () => {
      cancelled = true;
    };
  }, [isOpen, isGalleryOpen, attachments]);

  useEffect(() => {
    if (renamingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingId]);

  useEffect(() => {
    return () => {
      if (previewDoc) {
        URL.revokeObjectURL(previewDoc.url);
      }
    };
  }, [previewDoc]);

  if (!isOpen) return null;

  const includedDocs = attachments.filter((a) => a.includedInExport);
  const oversizedDocs = attachments.filter(
    (a) => a.fileSize > WARNING_SUPPORTING_PDF_BYTES
  );
  const includedOversizedDocs = includedDocs.filter(
    (a) => a.fileSize > WARNING_SUPPORTING_PDF_BYTES
  );
  const includedAttachmentPages = includedDocs.reduce(
    (sum, item) => sum + (item.pageCount || 1),
    0
  );
  const totalPackagePages = cvPageCount + includedAttachmentPages;
  const totalIncludedBytes = includedDocs.reduce(
    (sum, item) => sum + item.fileSize,
    0
  );

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setErrorMsg(null);
    setInfoMsg(null);
    setIsUploading(true);

    const added: SupportingDocumentMeta[] = [];
    const oversizedQueued: PendingOversizedFile[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
      const isPdfMime = file.type === 'application/pdf' || file.type === '';
      if (!isPdfExt && !isPdfMime) {
        errors.push(`"${file.name}" geçerli bir PDF dosyası değil.`);
        continue;
      }
      if (file.size <= 0) {
        errors.push(`"${file.name}" dosyası boş.`);
        continue;
      }
      if (file.size > PDF_COMPRESSION_MAX_INPUT_BYTES) {
        errors.push(
          `"${file.name}" maksimum 50 MB sınırını aşıyor (${formatFileSize(file.size)}).`
        );
        continue;
      }

      // Intercept PDFs exceeding 5 MB so the user can choose 'Compress and Attach'
      if (file.size > WARNING_SUPPORTING_PDF_BYTES) {
        oversizedQueued.push({
          id: `pending_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          file,
          category: selectedCategory,
        });
        continue;
      }

      try {
        const meta = await addSupportingPdf(docId, file, selectedCategory);
        added.push(meta);
      } catch (err) {
        errors.push(
          err instanceof Error ? err.message : `"${file.name}" eklenemedi.`
        );
      }
    }

    if (added.length > 0) {
      onAttachmentsChange([...attachments, ...added]);
      const baseMsg =
        added.length === 1
          ? `"${added[0].title}" (${added[0].pageCount} sayfa) taslağa eklendi.`
          : `${added.length} adet destekleyici PDF belgesi taslağa eklendi.`;
      setInfoMsg(
        oversizedQueued.length > 0
          ? `${baseMsg} ${oversizedQueued.length} dosya 5 MB üzerinde olduğu için sıkıştırma onayına alındı.`
          : baseMsg
      );
    }

    if (oversizedQueued.length > 0) {
      setPendingOversizedFiles((prev) => [...prev, ...oversizedQueued]);
    }

    if (errors.length > 0) {
      setErrorMsg(errors.join(' '));
    }

    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCompressAndAttachPending = async (
    pending: PendingOversizedFile
  ) => {
    if (compressingId) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setCompressingId(pending.id);
    setCompressionProgress({
      phase: 'analyzing',
      currentPage: 0,
      totalPages: 0,
      passIndex: 0,
      totalPasses: 1,
      percent: 5,
      message: `"${pending.file.name}" sıkıştırma için hazırlanıyor...`,
    });

    try {
      const result = await compressPdfFile(pending.file, {
        onProgress: (p) => setCompressionProgress(p),
      });

      const meta = await addSupportingPdf(
        docId,
        result.file,
        pending.category
      );
      onAttachmentsChange([...attachments, meta]);
      setPendingOversizedFiles((prev) =>
        prev.filter((item) => item.id !== pending.id)
      );

      const sizeSummary = `${formatFileSize(result.originalBytes)} → ${formatFileSize(result.compressedBytes)}`;
      if (result.savedPercent > 0) {
        setInfoMsg(
          `"${meta.title}" sıkıştırıldı ve eklendi (${sizeSummary}, %${result.savedPercent} küçültüldü).`
        );
      } else {
        setInfoMsg(
          `"${meta.title}" optimize edildi ve eklendi (${formatFileSize(result.compressedBytes)}).`
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : `"${pending.file.name}" sıkıştırılırken bir hata oluştu.`
      );
    } finally {
      setCompressingId(null);
      setCompressionProgress(null);
    }
  };

  const handleCompressAllPending = async () => {
    if (compressingId || pendingOversizedFiles.length === 0) return;
    setErrorMsg(null);
    setInfoMsg(null);

    const queue = [...pendingOversizedFiles];
    const newlyAdded: SupportingDocumentMeta[] = [];
    const errors: string[] = [];
    let totalSavedBytes = 0;

    for (const pending of queue) {
      setCompressingId(pending.id);
      setCompressionProgress({
        phase: 'analyzing',
        currentPage: 0,
        totalPages: 0,
        passIndex: 0,
        totalPasses: 1,
        percent: 5,
        message: `"${pending.file.name}" sıkıştırılıyor...`,
      });
      try {
        const result = await compressPdfFile(pending.file, {
          onProgress: (p) => setCompressionProgress(p),
        });
        const meta = await addSupportingPdf(
          docId,
          result.file,
          pending.category
        );
        newlyAdded.push(meta);
        totalSavedBytes += Math.max(
          0,
          result.originalBytes - result.compressedBytes
        );
        setPendingOversizedFiles((prev) =>
          prev.filter((item) => item.id !== pending.id)
        );
      } catch (err) {
        errors.push(
          err instanceof Error
            ? err.message
            : `"${pending.file.name}" sıkıştırılamadı.`
        );
      }
    }

    if (newlyAdded.length > 0) {
      onAttachmentsChange([...attachments, ...newlyAdded]);
      setInfoMsg(
        `${newlyAdded.length} adet PDF sıkıştırıldı ve eklendi (toplam ${formatFileSize(totalSavedBytes)} tasarruf sağlandı).`
      );
    }
    if (errors.length > 0) {
      setErrorMsg(errors.join(' '));
    }

    setCompressingId(null);
    setCompressionProgress(null);
  };

  const handleAttachPendingAsIs = async (pending: PendingOversizedFile) => {
    if (compressingId) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setIsUploading(true);
    try {
      const meta = await addSupportingPdf(
        docId,
        pending.file,
        pending.category
      );
      onAttachmentsChange([...attachments, meta]);
      setPendingOversizedFiles((prev) =>
        prev.filter((item) => item.id !== pending.id)
      );
      setInfoMsg(
        `"${meta.title}" (${formatFileSize(meta.fileSize)}) orijinal boyutuyla eklendi. Uyarı: Dosya 5 MB sınırını aşıyor.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : `"${pending.file.name}" eklenemedi.`
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDismissPending = (pendingId: string) => {
    if (compressingId === pendingId) return;
    setPendingOversizedFiles((prev) =>
      prev.filter((item) => item.id !== pendingId)
    );
  };

  const handleCompressExistingAttachment = async (
    item: SupportingDocumentMeta
  ) => {
    if (compressingId) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setCompressingId(item.id);
    setCompressionProgress({
      phase: 'analyzing',
      currentPage: 0,
      totalPages: 0,
      passIndex: 0,
      totalPasses: 1,
      percent: 5,
      message: `"${item.title}" sıkıştırma için yükleniyor...`,
    });

    try {
      const existingBlob = await getSupportingDocBlob(item.id);
      if (!existingBlob) {
        throw new Error('Belge sıkıştırma için okunamadı.');
      }
      const sourceFile = new File([existingBlob], item.fileName, {
        type: 'application/pdf',
      });
      const result = await compressPdfFile(sourceFile, {
        onProgress: (p) => setCompressionProgress(p),
      });
      const newBytes = await result.file.arrayBuffer();
      const updated = await replaceSupportingDocBytes(
        item.id,
        newBytes,
        result.pageCount
      );
      if (updated) {
        onAttachmentsChange(
          attachments.map((a) => (a.id === item.id ? updated : a))
        );
        const sizeSummary = `${formatFileSize(result.originalBytes)} → ${formatFileSize(result.compressedBytes)}`;
        setInfoMsg(
          result.savedPercent > 0
            ? `"${item.title}" başarıyla sıkıştırıldı (${sizeSummary}, %${result.savedPercent} küçültüldü).`
            : `"${item.title}" zaten mümkün olan en küçük boyutta (${formatFileSize(result.compressedBytes)}).`
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : `"${item.title}" sıkıştırılırken bir hata oluştu.`
      );
    } finally {
      setCompressingId(null);
      setCompressionProgress(null);
    }
  };

  const handleToggleInclude = async (item: SupportingDocumentMeta) => {
    const nextVal = !item.includedInExport;
    const updated = await updateSupportingDocMeta(item.id, {
      includedInExport: nextVal,
    });
    if (updated) {
      onAttachmentsChange(
        attachments.map((a) => (a.id === item.id ? updated : a))
      );
    }
  };

  const startRename = (item: SupportingDocumentMeta) => {
    setRenamingId(item.id);
    setRenameDraft(item.title || item.fileName.replace(/\.pdf$/i, ''));
    setErrorMsg(null);
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameDraft('');
  };

  const commitRename = async (item: SupportingDocumentMeta) => {
    const trimmed = renameDraft
      .trim()
      .replace(/\.pdf$/i, '')
      .replace(/[\\/:*?"<>|]+/g, '')
      .trim();
    if (!trimmed) {
      setErrorMsg('Belge adı boş bırakılamaz.');
      return;
    }
    const nextFileName = normalizePdfFileName(trimmed);
    const updated = await updateSupportingDocMeta(item.id, {
      title: trimmed,
      fileName: nextFileName,
    });
    if (updated) {
      onAttachmentsChange(
        attachments.map((a) => (a.id === item.id ? updated : a))
      );
      if (previewDoc && previewDoc.fileName === item.fileName) {
        setPreviewDoc((prev) =>
          prev ? { ...prev, title: trimmed, fileName: nextFileName } : null
        );
      }
      setInfoMsg(`Belge adı "${nextFileName}" olarak güncellendi.`);
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  const handleUpdateCategory = async (
    item: SupportingDocumentMeta,
    nextCat: SupportingDocCategory
  ) => {
    const updated = await updateSupportingDocMeta(item.id, {
      category: nextCat,
    });
    if (updated) {
      onAttachmentsChange(
        attachments.map((a) => (a.id === item.id ? updated : a))
      );
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= attachments.length) return;
    const next = [...attachments];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((item, idx) => ({ ...item, order: idx }));
    onAttachmentsChange(reindexed);
    await reorderSupportingDocs(
      docId,
      reindexed.map((i) => i.id)
    );
  };

  const handleDelete = async (item: SupportingDocumentMeta) => {
    if (renamingId === item.id) {
      cancelRename();
    }
    await deleteSupportingDoc(item.id);
    onAttachmentsChange(attachments.filter((a) => a.id !== item.id));
    setInfoMsg(`"${item.title}" taslaktan kaldırıldı.`);
  };

  const handlePreview = async (item: SupportingDocumentMeta) => {
    const blob = await getSupportingDocBlob(item.id);
    if (!blob) {
      setErrorMsg('PDF dosyası önizleme için yüklenemedi.');
      return;
    }
    if (previewDoc) {
      URL.revokeObjectURL(previewDoc.url);
    }
    const url = URL.createObjectURL(blob);
    setPreviewDoc({
      title: item.title,
      fileName: item.fileName,
      url,
    });
  };

  const handleDownloadSingle = async (item: SupportingDocumentMeta) => {
    const blob = await getSupportingDocBlob(item.id);
    if (!blob) {
      setErrorMsg('PDF dosyası indirilemedi.');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = normalizePdfFileName(item.fileName || item.title);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl max-h-[92vh] rounded-2xl bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-blue-500/25 shadow-2xl flex flex-col overflow-hidden">
        {/* Obsidian Black & Cobalt Blue Header */}
        <div className="px-5 py-4 bg-[#070A12] text-white border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/35 flex items-center justify-center shrink-0">
              <Paperclip className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-tight text-white truncate">
                Destekleyici Belgeler &amp; PDF Başvuru Paketi
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Aktif Taslak:{' '}
                <span className="text-blue-400 font-medium">{docTitle}</span> — Eklediğiniz PDF&apos;ler tek dosya halinde CV&apos;nin arkasına birleştirilir.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Category Picker + PDF Upload Dropzone */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-[#0E1526] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                1. Yüklenecek Belge Türünü Seçin
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Yalnızca PDF • &gt; 5 MB dosyalarda otomatik sıkıştırma sunulur (Maks. 50 MB)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
              {SUPPORTING_DOC_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-white dark:bg-[#070A12] border-slate-200 dark:border-white/10 text-neutral-700 dark:text-slate-300 hover:border-blue-500/50'
                    }`}
                  >
                    <div className="truncate">{cat.label}</div>
                  </button>
                );
              })}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  handleFilesSelected(e.dataTransfer.files);
                }
              }}
              className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-600/10'
                  : 'border-slate-300 dark:border-white/15 bg-white dark:bg-[#070A12]/80 hover:border-blue-500/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                onChange={(e) => {
                  if (e.target.files) {
                    handleFilesSelected(e.target.files);
                  }
                }}
                className="hidden"
              />
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-600/20 border border-blue-500/25 flex items-center justify-center">
                  {isUploading ? (
                    <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {isUploading
                      ? 'PDF belgeleri doğrulanıyor ve taslağa ekleniyor...'
                      : 'Portfolyo, transkript veya sertifika PDF dosyalarını sürükleyin'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Belgeler tarayıcınızda güvenle bu CV taslağına bağlı olarak saklanır.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-1 px-4 py-2 rounded-lg bg-neutral-950 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>PDF Dosyası Seç</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div className="rounded-lg border border-blue-500/30 bg-blue-600/10 px-3.5 py-2.5 text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            {/* Pending >5MB Files: 'Compress and Attach' Prompt Panel */}
            {pendingOversizedFiles.length > 0 && (
              <div className="rounded-xl border border-amber-500/45 bg-amber-50/90 dark:bg-amber-950/25 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/35 flex items-center justify-center shrink-0 mt-0.5">
                      <Minimize2 className="w-4 h-4 text-amber-700 dark:text-amber-300" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200">
                        5 MB Sınırını Aşan PDF Algılandı — Sıkıştır ve Ekle
                      </h4>
                      <p className="text-[11px] text-amber-900/85 dark:text-amber-200/85 leading-relaxed">
                        Aşağıdaki {pendingOversizedFiles.length === 1 ? 'dosya' : `${pendingOversizedFiles.length} dosya`} 5 MB üzerinde. Tarayıcıda sayfaları otomatik yeniden örnekleyip 5 MB altına sıkıştırarak ekleyebilirsiniz.
                      </p>
                    </div>
                  </div>

                  {pendingOversizedFiles.length > 1 && (
                    <button
                      type="button"
                      disabled={Boolean(compressingId)}
                      onClick={() => void handleCompressAllPending()}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      {compressingId ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Minimize2 className="w-3.5 h-3.5" />
                      )}
                      <span>Tümünü Sıkıştır ve Ekle</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {pendingOversizedFiles.map((pending) => {
                    const isThisCompressing = compressingId === pending.id;
                    const canAttachAsIs =
                      pending.file.size <= MAX_SUPPORTING_PDF_BYTES;
                    return (
                      <div
                        key={pending.id}
                        className="rounded-lg border border-amber-500/30 bg-white dark:bg-[#070A12] p-3 space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                              {pending.file.name}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400">
                                {formatFileSize(pending.file.size)}
                              </span>
                              <span>·</span>
                              <span>
                                {getSupportingCategoryLabel(pending.category)}
                              </span>
                              {!canAttachAsIs && (
                                <>
                                  <span>·</span>
                                  <span className="text-amber-700 dark:text-amber-300 font-medium">
                                    20 MB üzeri — eklemek için sıkıştırma gerekli
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={Boolean(compressingId) || isUploading}
                              onClick={() =>
                                void handleCompressAndAttachPending(pending)
                              }
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              {isThisCompressing ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Minimize2 className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {isThisCompressing
                                  ? 'Sıkıştırılıyor...'
                                  : 'Sıkıştır ve Ekle'}
                              </span>
                            </button>

                            {canAttachAsIs && (
                              <button
                                type="button"
                                disabled={Boolean(compressingId) || isUploading}
                                onClick={() =>
                                  void handleAttachPendingAsIs(pending)
                                }
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0E1526] hover:border-amber-500 disabled:opacity-50 text-neutral-700 dark:text-slate-200 text-[11px] font-semibold transition-colors cursor-pointer"
                              >
                                Olduğu Gibi Ekle
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={isThisCompressing}
                              onClick={() => handleDismissPending(pending.id)}
                              title="Vazgeç"
                              aria-label="Vazgeç"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-neutral-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isThisCompressing && compressionProgress && (
                          <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-white/10">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-blue-700 dark:text-blue-300 font-medium">
                                {compressionProgress.message}
                              </span>
                              <span className="font-mono tabular-nums font-bold text-blue-700 dark:text-blue-300 shrink-0">
                                %{compressionProgress.percent}
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-blue-600 transition-all duration-200 rounded-full"
                                style={{
                                  width: `${Math.max(6, compressionProgress.percent)}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Aggregate >5MB File-Size Warning Banner */}
            {oversizedDocs.length > 0 && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-semibold">
                    Büyük Dosya Boyutu Uyarısı ({oversizedDocs.length} ek belge 5 MB üzerinde)
                  </div>
                  <p className="text-[11px] opacity-90">
                    5 MB&apos;tan büyük ekler birleştirilmiş PDF başvuru paketinin boyutunu artırabilir ve bazı e-posta veya İK başvuru portallarının yükleme sınırını aşabilir.
                    {includedOversizedDocs.length > 0
                      ? ' Aşağıdaki belge satırından tek tıkla sıkıştırabilir veya geçici olarak paket dışı bırakabilirsiniz.'
                      : ''}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Package Sequence Preview */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-blue-400 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>PDF İndirme Paketi Sıralaması</span>
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                {attachments.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsGalleryOpen((prev) => !prev)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isGalleryOpen
                        ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                        : 'bg-white dark:bg-[#070A12] border-slate-300 dark:border-blue-500/35 text-neutral-800 dark:text-blue-300 hover:border-blue-500'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isGalleryOpen
                        ? 'Önizleme Galerisini Gizle'
                        : `Tüm Ekleri Önizle (${attachments.length})`}
                    </span>
                  </button>
                )}
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {includedDocs.length}/{attachments.length} ek belge dahil • Toplam{' '}
                  <strong className="text-neutral-900 dark:text-white">
                    {totalPackagePages} sayfa
                  </strong>
                </span>
              </div>
            </div>

            {/* Compact Visual Gallery View for Verifying All Uploaded PDFs Before Merging */}
            {isGalleryOpen && attachments.length > 0 && (
              <div className="rounded-xl border border-blue-500/30 bg-slate-100/80 dark:bg-[#070A12] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                        Tüm Ek Belgeler — Görsel Doğrulama Galerisi
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Birleştirmeden önce her belgenin ilk sayfasını, sırasını ve paket durumunu hızlıca kontrol edin.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsGalleryOpen(false)}
                    className="px-2 py-1 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Kapat
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {attachments.map((item, idx) => {
                    const thumb = galleryThumbs[item.id];
                    const packagePosition = item.includedInExport
                      ? 2 +
                        attachments
                          .slice(0, idx)
                          .filter((a) => a.includedInExport).length
                      : null;
                    const isOversized =
                      item.fileSize > WARNING_SUPPORTING_PDF_BYTES;

                    return (
                      <div
                        key={`gallery-${item.id}`}
                        className={`rounded-xl border overflow-hidden flex flex-col transition-all ${
                          item.includedInExport
                            ? isOversized
                              ? 'bg-white dark:bg-[#0E1526] border-amber-400/70 dark:border-amber-500/45'
                              : 'bg-white dark:bg-[#0E1526] border-slate-200 dark:border-blue-500/30'
                            : 'bg-slate-50 dark:bg-[#0B101D] border-slate-200/70 dark:border-white/10 opacity-70'
                        }`}
                      >
                        {/* Thumbnail Canvas Stage */}
                        <div className="relative h-48 bg-slate-200/70 dark:bg-[#050810] flex items-center justify-center p-2.5 overflow-hidden border-b border-slate-200/80 dark:border-white/10">
                          {thumb?.status === 'ready' && thumb.dataUrl ? (
                            <img
                              src={thumb.dataUrl}
                              alt={`${item.title} — Sayfa 1 önizlemesi`}
                              className="max-h-full max-w-full w-auto h-auto object-contain rounded-xs shadow-sm border border-slate-300/60 bg-white"
                            />
                          ) : thumb?.status === 'error' ? (
                            <div className="flex flex-col items-center gap-1.5 text-slate-400 text-center px-3">
                              <FileText className="w-7 h-7 opacity-60" />
                              <span className="text-[11px]">
                                Önizleme oluşturulamadı
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-1.5 text-blue-600 dark:text-blue-400">
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span className="text-[11px] font-medium">
                                Sayfa 1 yükleniyor...
                              </span>
                            </div>
                          )}

                          {/* Top-left Package Order Badge */}
                          <span
                            className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold shadow-xs ${
                              packagePosition
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-800/85 text-slate-200'
                            }`}
                          >
                            {packagePosition
                              ? `Sıra #${packagePosition}`
                              : 'Paket Dışı'}
                          </span>

                          {/* Top-right Page Count Badge */}
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-mono tabular-nums">
                            {item.pageCount} syf
                          </span>
                        </div>

                        {/* Card Meta & Quick Verify Actions */}
                        <div className="p-2.5 flex flex-col gap-2 flex-1 justify-between">
                          <div className="min-w-0 space-y-0.5">
                            <div
                              className="text-xs font-bold text-neutral-900 dark:text-white truncate"
                              title={item.title}
                            >
                              {item.title}
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">
                                {getSupportingCategoryLabel(item.category)}
                              </span>
                              <span
                                className={`font-mono tabular-nums shrink-0 ${
                                  isOversized
                                    ? 'text-amber-600 dark:text-amber-400 font-bold'
                                    : ''
                                }`}
                              >
                                {formatFileSize(item.fileSize)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-slate-100 dark:border-white/10">
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-700 dark:text-slate-300 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={item.includedInExport}
                                onChange={() => void handleToggleInclude(item)}
                                className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer"
                              />
                              <span>
                                {item.includedInExport ? 'Dahil' : 'Hariç'}
                              </span>
                            </label>

                            <button
                              type="button"
                              onClick={() => void handlePreview(item)}
                              className="px-2 py-1 rounded-md bg-slate-100 dark:bg-white/10 hover:bg-blue-600 hover:text-white text-neutral-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Tam Önizle</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Position #1: Primary CV Document (Always First) */}
            <div className="rounded-xl border border-blue-600/35 bg-[#070A12] text-white px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 h-6 rounded-md bg-blue-600 text-white text-xs font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
                  1
                </span>
                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    {docTitle}{' '}
                    <span className="text-blue-400 font-normal">(Ana CV)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Her zaman PDF başvuru paketinin ilk bölümü olarak yer alır
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-white/10 text-blue-300 text-[11px] font-mono font-semibold tabular-nums shrink-0">
                {cvPageCount} sayfa
              </span>
            </div>

            {/* Supporting PDF Attachments */}
            {attachments.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0E1526]/60 px-5 py-8 text-center">
                <p className="text-sm font-semibold text-neutral-800 dark:text-slate-200">
                  Bu CV taslağına henüz destekleyici PDF eklenmedi.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  Portfolyo, transkript, dil/kurs sertifikası veya referans mektubu PDF&apos;lerini yükleyerek tek tıkla birleştirilmiş başvuru paketi oluşturabilirsiniz.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {attachments.map((item, idx) => {
                  const packagePosition = item.includedInExport
                    ? 2 +
                      attachments
                        .slice(0, idx)
                        .filter((a) => a.includedInExport).length
                    : null;
                  const isOversized =
                    item.fileSize > WARNING_SUPPORTING_PDF_BYTES;
                  const isRenaming = renamingId === item.id;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3.5 transition-colors ${
                        item.includedInExport
                          ? isOversized
                            ? 'bg-white dark:bg-[#0E1526] border-amber-400/70 dark:border-amber-500/45'
                            : 'bg-white dark:bg-[#0E1526] border-slate-200 dark:border-blue-500/25'
                          : 'bg-slate-50/70 dark:bg-[#070A12]/50 border-slate-200/70 dark:border-white/10 opacity-70'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Left: Position / Checkbox / Title + Rename + Category */}
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <label className="mt-1 flex items-center cursor-pointer shrink-0">
                            <input
                              type="checkbox"
                              checked={item.includedInExport}
                              onChange={() => handleToggleInclude(item)}
                              aria-label={`${item.title} belgesini PDF paketine dahil et`}
                              className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                            />
                          </label>

                          <span
                            className={`mt-0.5 w-6 h-6 rounded-md text-xs font-mono font-bold flex items-center justify-center shrink-0 tabular-nums ${
                              packagePosition
                                ? 'bg-blue-600/15 text-blue-700 dark:text-blue-400 border border-blue-500/30'
                                : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {packagePosition ?? '—'}
                          </span>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            {isRenaming ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <div className="flex-1 min-w-[180px] flex items-center rounded-lg border border-blue-500 bg-white dark:bg-[#070A12] overflow-hidden">
                                  <input
                                    ref={renameInputRef}
                                    type="text"
                                    value={renameDraft}
                                    onChange={(e) =>
                                      setRenameDraft(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        void commitRename(item);
                                      } else if (e.key === 'Escape') {
                                        e.preventDefault();
                                        cancelRename();
                                      }
                                    }}
                                    aria-label="Yeni dosya adı"
                                    placeholder="Belge adını girin..."
                                    className="flex-1 px-2.5 py-1 text-xs font-semibold bg-transparent text-neutral-900 dark:text-white focus:outline-none"
                                  />
                                  <span className="px-2 py-1 text-[11px] font-mono text-slate-400 border-l border-slate-200 dark:border-white/10 select-none">
                                    .pdf
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void commitRename(item)}
                                  className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Kaydet</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelRename}
                                  className="px-2 py-1 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#070A12] text-slate-600 dark:text-slate-300 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                                >
                                  İptal
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => startRename(item)}
                                  title="Yeniden adlandırmak için tıklayın"
                                  className="text-left text-xs font-bold text-neutral-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate max-w-[260px] cursor-pointer"
                                >
                                  {item.title}
                                </button>
                                <select
                                  value={item.category}
                                  onChange={(e) =>
                                    handleUpdateCategory(
                                      item,
                                      e.target.value as SupportingDocCategory
                                    )
                                  }
                                  aria-label="Belge kategorisi"
                                  className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-[#070A12] border border-slate-200 dark:border-white/10 text-neutral-800 dark:text-blue-300 focus:outline-none focus:border-blue-500 cursor-pointer"
                                >
                                  {SUPPORTING_DOC_CATEGORIES.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.label}
                                    </option>
                                  ))}
                                </select>
                                {isOversized && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/35 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                    <AlertTriangle className="w-3 h-3 shrink-0" />
                                    &gt; 5 MB Büyük Dosya
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                              <span
                                className="truncate max-w-[220px] font-mono"
                                title={item.fileName}
                              >
                                {item.fileName}
                              </span>
                              <span className="font-mono tabular-nums text-neutral-700 dark:text-slate-300">
                                {item.pageCount} sayfa
                              </span>
                              <span
                                className={`font-mono tabular-nums ${
                                  isOversized
                                    ? 'text-amber-600 dark:text-amber-400 font-bold'
                                    : ''
                                }`}
                              >
                                {formatFileSize(item.fileSize)}
                              </span>
                              <span className="text-blue-600 dark:text-blue-400 font-medium">
                                {item.includedInExport
                                  ? `Pakete dahil (${getSupportingCategoryLabel(item.category)})`
                                  : 'Paket dışı bırakıldı'}
                              </span>
                            </div>

                            {isOversized && (
                              <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 px-2.5 py-2 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-800 dark:text-amber-300">
                                  <div className="flex items-start gap-1.5 min-w-0 flex-1">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                    <span>
                                      Bu dosya 5 MB sınırını aşıyor (
                                      <strong className="font-mono tabular-nums">
                                        {formatFileSize(item.fileSize)}
                                      </strong>
                                      ). 5 MB altına otomatik küçültebilirsiniz.
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={Boolean(compressingId)}
                                    onClick={() =>
                                      void handleCompressExistingAttachment(item)
                                    }
                                    className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                                  >
                                    {compressingId === item.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Minimize2 className="w-3 h-3" />
                                    )}
                                    <span>
                                      {compressingId === item.id
                                        ? 'Sıkıştırılıyor...'
                                        : 'Sıkıştır (< 5 MB)'}
                                    </span>
                                  </button>
                                </div>
                                {compressingId === item.id &&
                                  compressionProgress && (
                                    <div className="space-y-1">
                                      <div className="flex items-center justify-between gap-2 text-[10px] text-blue-700 dark:text-blue-300 font-medium">
                                        <span>{compressionProgress.message}</span>
                                        <span className="font-mono tabular-nums font-bold">
                                          %{compressionProgress.percent}
                                        </span>
                                      </div>
                                      <div className="w-full h-1.5 rounded-full bg-amber-500/20 overflow-hidden">
                                        <div
                                          className="h-full bg-blue-600 transition-all duration-200 rounded-full"
                                          style={{
                                            width: `${Math.max(6, compressionProgress.percent)}%`,
                                          }}
                                        />
                                      </div>
                                    </div>
                                  )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right: Rename, Order, Preview, Download, Delete */}
                        <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() =>
                              isRenaming ? cancelRename() : startRename(item)
                            }
                            title="Dosyayı yeniden adlandır"
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isRenaming
                                ? 'border-blue-500 bg-blue-600 text-white'
                                : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#070A12] hover:border-blue-500 text-neutral-700 dark:text-slate-300'
                            }`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMove(idx, -1)}
                            title="Yukarı taşı"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070A12] hover:border-blue-500 disabled:opacity-30 text-neutral-700 dark:text-slate-300 transition-colors cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === attachments.length - 1}
                            onClick={() => handleMove(idx, 1)}
                            title="Aşağı taşı"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070A12] hover:border-blue-500 disabled:opacity-30 text-neutral-700 dark:text-slate-300 transition-colors cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePreview(item)}
                            title="Belgeyi önizle"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070A12] hover:border-blue-500 text-blue-600 dark:text-blue-400 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadSingle(item)}
                            title="Orijinal PDF'i indir"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070A12] hover:border-blue-500 text-neutral-700 dark:text-slate-300 transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            title="Taslaktan kaldır"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070A12] hover:border-red-500 hover:text-red-600 text-neutral-600 dark:text-slate-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Inline PDF Preview Drawer if active */}
          {previewDoc && (
            <div className="rounded-xl border border-blue-500/35 bg-[#070A12] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 text-white">
                <div className="flex items-center gap-2 min-w-0">
                  <Eye className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    Önizleme: {previewDoc.title} ({previewDoc.fileName})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(previewDoc.url);
                    setPreviewDoc(null);
                  }}
                  className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold cursor-pointer"
                >
                  Önizlemeyi Kapat
                </button>
              </div>
              <iframe
                src={previewDoc.url}
                title={previewDoc.title}
                className="w-full h-[380px] bg-white"
              />
            </div>
          )}
        </div>

        {/* Footer: Package Summary & Export Buttons */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#070A12] border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-neutral-900 dark:text-white">
              Paket Özeti:
            </span>{' '}
            <span className="font-mono tabular-nums">
              {cvPageCount} sayfa CV
              {includedDocs.length > 0
                ? ` + ${includedDocs.length} ek belge (${includedAttachmentPages} sayfa, ${formatFileSize(totalIncludedBytes)})`
                : ' (ek belge seçilmedi)'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {includedDocs.length > 0 && (
              <button
                type="button"
                disabled={isExportingPDF}
                onClick={() => onDownloadPackage(false)}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0E1526] hover:border-blue-500 text-neutral-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                Sadece CV İndir
              </button>
            )}
            <button
              type="button"
              disabled={isExportingPDF}
              onClick={() => onDownloadPackage(true)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {isExportingPDF ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {isExportingPDF
                  ? 'PDF Paketi Hazırlanıyor...'
                  : includedDocs.length > 0
                  ? `CV + ${includedDocs.length} Belgeyi PDF İndir (${totalPackagePages} syf)`
                  : 'CV PDF İndir'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
