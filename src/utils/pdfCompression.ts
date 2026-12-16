import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Configure PDF.js worker using Vite-bundled asset URL (zero external CDN dependency)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export const PDF_COMPRESSION_TARGET_BYTES = Math.floor(4.8 * 1024 * 1024); // Target comfortably under 5 MB
export const PDF_COMPRESSION_MAX_INPUT_BYTES = 50 * 1024 * 1024; // Allow compressing PDFs up to 50 MB

export interface PdfCompressionProgress {
  phase: 'analyzing' | 'structural' | 'rendering' | 'saving';
  currentPage: number;
  totalPages: number;
  passIndex: number;
  totalPasses: number;
  percent: number;
  message: string;
}

export interface PdfCompressionResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  savedPercent: number;
  pageCount: number;
  method: 'structural' | 'downsampled' | 'original';
  reachedTarget: boolean;
}

export interface CompressPdfOptions {
  targetBytes?: number;
  onProgress?: (progress: PdfCompressionProgress) => void;
}

interface DownsamplePassConfig {
  label: string;
  scale: number;
  jpegQuality: number;
  maxCanvasDimension: number;
}

function buildPassSchedule(pageCount: number): DownsamplePassConfig[] {
  if (pageCount <= 12) {
    return [
      {
        label: 'Dengeli kalite',
        scale: 1.45,
        jpegQuality: 0.78,
        maxCanvasDimension: 1800,
      },
      {
        label: 'Kompakt kalite',
        scale: 1.08,
        jpegQuality: 0.62,
        maxCanvasDimension: 1360,
      },
      {
        label: 'Yüksek sıkıştırma',
        scale: 0.84,
        jpegQuality: 0.48,
        maxCanvasDimension: 1080,
      },
    ];
  }

  if (pageCount <= 30) {
    return [
      {
        label: 'Dengeli kalite',
        scale: 1.2,
        jpegQuality: 0.7,
        maxCanvasDimension: 1480,
      },
      {
        label: 'Kompakt kalite',
        scale: 0.94,
        jpegQuality: 0.56,
        maxCanvasDimension: 1180,
      },
      {
        label: 'Yüksek sıkıştırma',
        scale: 0.75,
        jpegQuality: 0.44,
        maxCanvasDimension: 960,
      },
    ];
  }

  return [
    {
      label: 'Kompakt çoklu sayfa',
      scale: 1.0,
      jpegQuality: 0.62,
      maxCanvasDimension: 1240,
    },
    {
      label: 'Yüksek sıkıştırma',
      scale: 0.8,
      jpegQuality: 0.48,
      maxCanvasDimension: 1020,
    },
    {
      label: 'Maksimum sıkıştırma',
      scale: 0.68,
      jpegQuality: 0.38,
      maxCanvasDimension: 860,
    },
  ];
}

function canvasToJpegBytes(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Sayfa görüntüsü sıkıştırılamadı.'));
          return;
        }
        try {
          const buf = await blob.arrayBuffer();
          resolve(new Uint8Array(buf));
        } catch (err) {
          reject(err);
        }
      },
      'image/jpeg',
      quality
    );
  });
}

async function tryStructuralOptimize(
  originalBytes: ArrayBuffer
): Promise<{ bytes: Uint8Array; pageCount: number } | null> {
  try {
    const sourceDoc = await PDFDocument.load(originalBytes, {
      ignoreEncryption: true,
    });
    const pageCount = sourceDoc.getPageCount();
    if (pageCount <= 0) return null;

    const rebuilt = await PDFDocument.create();
    const indices = sourceDoc.getPageIndices();
    const copiedPages = await rebuilt.copyPages(sourceDoc, indices);
    copiedPages.forEach((p) => rebuilt.addPage(p));

    const optimizedBytes = await rebuilt.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50,
    });

    return { bytes: optimizedBytes, pageCount };
  } catch {
    return null;
  }
}

/**
 * Client-side PDF compression & downsampling helper.
 * 1) First tries lossless structural cleanup via pdf-lib (removes dead revisions/orphan objects).
 * 2) If the file still exceeds targetBytes (default ~4.8 MB), renders each page through PDF.js
 *    onto an offscreen canvas with adaptive DPI & JPEG quality and rebuilds a compact PDF
 *    preserving original page dimensions.
 */
export async function compressPdfFile(
  file: File,
  options: CompressPdfOptions = {}
): Promise<PdfCompressionResult> {
  const targetBytes = options.targetBytes ?? PDF_COMPRESSION_TARGET_BYTES;
  const emitProgress = options.onProgress;

  const originalBuffer = await file.arrayBuffer();
  const originalBytes = originalBuffer.byteLength;

  if (originalBytes <= 0) {
    throw new Error(`"${file.name}" dosyası boş.`);
  }
  if (originalBytes > PDF_COMPRESSION_MAX_INPUT_BYTES) {
    throw new Error(
      `"${file.name}" tarayıcıda sıkıştırma için çok büyük (maks. 50 MB).`
    );
  }

  emitProgress?.({
    phase: 'analyzing',
    currentPage: 0,
    totalPages: 0,
    passIndex: 0,
    totalPasses: 1,
    percent: 4,
    message: 'PDF yapısı analiz ediliyor...',
  });

  // Track best (smallest) candidate so we never return a file larger than the input
  let bestBytes: Uint8Array = new Uint8Array(originalBuffer);
  let bestMethod: 'structural' | 'downsampled' | 'original' = 'original';
  let detectedPageCount = 1;

  // Step 1: Fast lossless structural optimization
  emitProgress?.({
    phase: 'structural',
    currentPage: 0,
    totalPages: 0,
    passIndex: 0,
    totalPasses: 1,
    percent: 10,
    message: 'Kayıpsız yapısal sıkıştırma deneniyor...',
  });

  const structural = await tryStructuralOptimize(originalBuffer);
  if (structural) {
    detectedPageCount = structural.pageCount;
    if (structural.bytes.byteLength < bestBytes.byteLength) {
      bestBytes = structural.bytes;
      bestMethod = 'structural';
    }
    if (bestBytes.byteLength <= targetBytes) {
      const savedPercent = Math.max(
        0,
        Math.round((1 - bestBytes.byteLength / originalBytes) * 100)
      );
      emitProgress?.({
        phase: 'saving',
        currentPage: detectedPageCount,
        totalPages: detectedPageCount,
        passIndex: 1,
        totalPasses: 1,
        percent: 100,
        message: 'Kayıpsız sıkıştırma tamamlandı.',
      });
      const outFile = new File([new Uint8Array(bestBytes)], file.name, {
        type: 'application/pdf',
        lastModified: Date.now(),
      });
      return {
        file: outFile,
        originalBytes,
        compressedBytes: bestBytes.byteLength,
        savedPercent,
        pageCount: detectedPageCount,
        method: bestMethod,
        reachedTarget: true,
      };
    }
  }

  // Step 2: Adaptive page raster downsampling via PDF.js + Canvas + pdf-lib
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(originalBuffer.slice(0)),
    useSystemFonts: true,
  });

  let pdfJsDoc: Awaited<typeof loadingTask.promise> | null = null;
  try {
    pdfJsDoc = await loadingTask.promise;
    const totalPages = Math.max(1, pdfJsDoc.numPages);
    detectedPageCount = totalPages;

    const passes = buildPassSchedule(totalPages);

    for (let passIdx = 0; passIdx < passes.length; passIdx++) {
      const preset = passes[passIdx];
      const outDoc = await PDFDocument.create();

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const page = await pdfJsDoc.getPage(pageNum);
        const baseViewport = page.getViewport({ scale: 1 });

        // Clamp render scale so huge poster/CAD pages do not exhaust canvas memory
        const maxSideAtScale1 = Math.max(
          baseViewport.width,
          baseViewport.height,
          1
        );
        const clampedScale = Math.min(
          preset.scale,
          preset.maxCanvasDimension / maxSideAtScale1
        );
        const renderViewport = page.getViewport({
          scale: Math.max(0.45, clampedScale),
        });

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(renderViewport.width));
        canvas.height = Math.max(1, Math.round(renderViewport.height));

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
          page.cleanup();
          throw new Error('Tarayıcı canvas bağlamı başlatılamadı.');
        }

        // Paint crisp white background so transparent PDFs don't get dark artifacts in JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvas,
          canvasContext: ctx,
          viewport: renderViewport,
        }).promise;

        const jpegBytes = await canvasToJpegBytes(canvas, preset.jpegQuality);

        // Immediately free canvas backing store & page resources
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();

        const embeddedJpg = await outDoc.embedJpg(jpegBytes);
        const pdfPage = outDoc.addPage([
          baseViewport.width,
          baseViewport.height,
        ]);
        pdfPage.drawImage(embeddedJpg, {
          x: 0,
          y: 0,
          width: baseViewport.width,
          height: baseViewport.height,
        });

        const basePercent = 12 + Math.round((pageNum / totalPages) * 80);
        emitProgress?.({
          phase: 'rendering',
          currentPage: pageNum,
          totalPages,
          passIndex: passIdx + 1,
          totalPasses: passes.length,
          percent: Math.min(94, basePercent),
          message:
            passIdx === 0
              ? `Sayfa ${pageNum}/${totalPages} yeniden örnekleniyor (${preset.label})...`
              : `5 MB altına indirmek için ek sıkıştırma (Aşama ${passIdx + 1}/${passes.length}) — Sayfa ${pageNum}/${totalPages}...`,
        });
      }

      emitProgress?.({
        phase: 'saving',
        currentPage: totalPages,
        totalPages,
        passIndex: passIdx + 1,
        totalPasses: passes.length,
        percent: 96,
        message: 'Sıkıştırılmış PDF paketi oluşturuluyor...',
      });

      const candidateBytes = await outDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });

      if (candidateBytes.byteLength < bestBytes.byteLength) {
        bestBytes = candidateBytes;
        bestMethod = 'downsampled';
      }

      if (bestBytes.byteLength <= targetBytes) {
        break;
      }
    }
  } finally {
    if (pdfJsDoc) {
      try {
        await pdfJsDoc.cleanup();
      } catch {
        // ignore cleanup errors
      }
    }
    try {
      await loadingTask.destroy();
    } catch {
      // ignore destroy errors
    }
  }

  emitProgress?.({
    phase: 'saving',
    currentPage: detectedPageCount,
    totalPages: detectedPageCount,
    passIndex: 1,
    totalPasses: 1,
    percent: 100,
    message: 'Sıkıştırma tamamlandı.',
  });

  const savedPercent = Math.max(
    0,
    Math.round((1 - bestBytes.byteLength / originalBytes) * 100)
  );
  const outFile = new File([new Uint8Array(bestBytes)], file.name, {
    type: 'application/pdf',
    lastModified: Date.now(),
  });

  return {
    file: outFile,
    originalBytes,
    compressedBytes: bestBytes.byteLength,
    savedPercent,
    pageCount: detectedPageCount,
    method: bestMethod,
    reachedTarget: bestBytes.byteLength <= targetBytes,
  };
}

/**
 * Renders a crisp first-page (or specified page) JPEG thumbnail data URL from a PDF Blob
 * for fast client-side visual verification in the attachments gallery.
 */
export async function renderPdfPageThumbnail(
  source: Blob | ArrayBuffer,
  options: { pageNumber?: number; maxWidth?: number; quality?: number } = {}
): Promise<string> {
  const pageNumber = Math.max(1, options.pageNumber ?? 1);
  const maxWidth = options.maxWidth ?? 420;
  const quality = options.quality ?? 0.82;

  const buffer =
    source instanceof Blob ? await source.arrayBuffer() : source.slice(0);

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
  });

  let pdfJsDoc: Awaited<typeof loadingTask.promise> | null = null;
  try {
    pdfJsDoc = await loadingTask.promise;
    const clampedPage = Math.min(pageNumber, Math.max(1, pdfJsDoc.numPages));
    const page = await pdfJsDoc.getPage(clampedPage);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = Math.min(
      1.6,
      Math.max(0.35, maxWidth / Math.max(1, baseViewport.width))
    );
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      page.cleanup();
      throw new Error('Önizleme tuvali oluşturulamadı.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      canvasContext: ctx,
      viewport,
    }).promise;

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    canvas.width = 0;
    canvas.height = 0;
    page.cleanup();
    return dataUrl;
  } finally {
    if (pdfJsDoc) {
      try {
        await pdfJsDoc.cleanup();
      } catch {
        // ignore cleanup errors
      }
    }
    try {
      await loadingTask.destroy();
    } catch {
      // ignore destroy errors
    }
  }
}
