import { PDFDocument } from 'pdf-lib';
import QRCode from 'qrcode';
import { CVData, CVLanguage, CVTheme, SectionKey } from '../types/cv';
import { FONT_PAIRINGS, SECTION_LABELS } from '../data/templates';
import { getActiveOrderedCertificates } from '../components/CVPreviewSheet';
import { normalizeQRUrl } from '../components/CVQRCodeBlock';
import { paginateCVData } from './paginateCV';
import {
  mergeCVWithSupportingPDFs,
  type SupportingDocumentRecord,
} from './supportingDocsStorage';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MM_PER_INCH = 25.4;
const A4_WIDTH_PX = 794; // 210mm at 96 DPI CSS reference space
const A4_HEIGHT_PX = 1122; // 297mm at 96 DPI CSS reference space
const A4_WIDTH_PT = 595.28; // 210mm in PDF points (72 pt/in)
const A4_HEIGHT_PT = 841.89; // 297mm in PDF points (72 pt/in)
const MM_TO_PX = 3.7795275591;

export const DEFAULT_PDF_EXPORT_DPI = 300; // Print-grade 300 DPI -> 2480 x 3508 px A4

function clampExportDpi(dpi?: number): number {
  if (typeof dpi !== 'number' || !Number.isFinite(dpi)) {
    return DEFAULT_PDF_EXPORT_DPI;
  }
  return Math.min(600, Math.max(150, Math.round(dpi)));
}

function createHighResCanvasForDpi(targetDpi: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scaleX: number;
  scaleY: number;
  effectiveDpi: number;
} {
  const safeTarget = clampExportDpi(targetDpi);
  const candidates = Array.from(
    new Set([safeTarget, Math.min(safeTarget, 300), 240, 200, 150])
  );

  for (const dpi of candidates) {
    const pixelW = Math.round((A4_WIDTH_MM / MM_PER_INCH) * dpi);
    const pixelH = Math.round((A4_HEIGHT_MM / MM_PER_INCH) * dpi);
    const canvas = document.createElement('canvas');
    canvas.width = pixelW;
    canvas.height = pixelH;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (ctx && canvas.width === pixelW && canvas.height === pixelH) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      return {
        canvas,
        ctx,
        scaleX: pixelW / A4_WIDTH_PX,
        scaleY: pixelH / A4_HEIGHT_PX,
        effectiveDpi: dpi,
      };
    }
  }

  const fallbackW = Math.round((A4_WIDTH_MM / MM_PER_INCH) * 200);
  const fallbackH = Math.round((A4_HEIGHT_MM / MM_PER_INCH) * 200);
  const fallbackCanvas = document.createElement('canvas');
  fallbackCanvas.width = fallbackW;
  fallbackCanvas.height = fallbackH;
  const fallbackCtx = fallbackCanvas.getContext('2d');
  if (!fallbackCtx) {
    throw new Error(
      'Tarayıcı PDF çizim alanı oluşturamadı. Lütfen açık sekmeleri azaltıp tekrar deneyin.'
    );
  }
  fallbackCtx.imageSmoothingEnabled = true;
  fallbackCtx.imageSmoothingQuality = 'high';
  return {
    canvas: fallbackCanvas,
    ctx: fallbackCtx,
    scaleX: fallbackW / A4_WIDTH_PX,
    scaleY: fallbackH / A4_HEIGHT_PX,
    effectiveDpi: 200,
  };
}

async function canvasToLosslessPngBytes(
  canvas: HTMLCanvasElement
): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Yüksek çözünürlüklü PNG oluşturulamadı.'));
      },
      'image/png',
      1.0
    );
  });
  const buffer = await blob.arrayBuffer();
  return new Uint8Array(buffer);
}

export function sanitizeFilename(
  raw: string,
  fallback = 'KariyerPusulasi_CV'
): string {
  const cleaned = (raw || fallback)
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_');
  return cleaned || fallback;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
    URL.revokeObjectURL(url);
  }, 2500);
}

function hexWithAlpha(hex: string, alphaHex: string): string {
  const clean = (hex || '#1e3a8a').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) {
    return `${clean}${alphaHex}`;
  }
  return clean;
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text || !text.trim()) return [];
  const safeMax = Math.max(36, maxWidth);
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const rawPara of paragraphs) {
    const para = rawPara.trim();
    if (!para) continue;
    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      if (ctx.measureText(word).width > safeMax) {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = '';
        }
        let chunk = '';
        for (const ch of word) {
          const testChunk = chunk + ch;
          if (ctx.measureText(testChunk).width > safeMax && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk = testChunk;
          }
        }
        currentLine = chunk;
        continue;
      }

      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > safeMax && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

export async function renderCVToHighResCanvas(
  data: CVData,
  theme: CVTheme,
  cvLanguage: CVLanguage,
  pageNumber = 1,
  totalPages = 1,
  dpi = DEFAULT_PDF_EXPORT_DPI
): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font wait errors
    }
  }

  const isContinuationPage = pageNumber > 1;
  const photoImg =
    !isContinuationPage && data.personal.showPhoto && data.personal.photoUrl
      ? await loadImageElement(data.personal.photoUrl)
      : null;

  let qrImg: HTMLImageElement | null = null;
  const qrCfg = !isContinuationPage ? theme.qrCode : undefined;
  const qrUrl = qrCfg?.enabled ? normalizeQRUrl(qrCfg.url) : '';
  if (qrCfg?.enabled && qrUrl) {
    try {
      const qrDataUrl = await QRCode.toDataURL(qrUrl, {
        width: 720,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark:
            theme.primaryColor && /^#[0-9a-fA-F]{6}$/.test(theme.primaryColor)
              ? theme.primaryColor
              : '#0f172a',
          light: '#ffffff',
        },
      });
      qrImg = await loadImageElement(qrDataUrl);
    } catch {
      qrImg = null;
    }
  }

  const { canvas, ctx, scaleX, scaleY } = createHighResCanvasForDpi(dpi);

  const fontPair =
    FONT_PAIRINGS.find((f) => f.id === theme.fontPairing) || FONT_PAIRINGS[0];
  const labels = SECTION_LABELS[cvLanguage];
  const { personal } = data;
  const activeCertificates = getActiveOrderedCertificates(data.certificates);
  const certPlacement = theme.certificatePlacement || 'main-grid';

  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.github,
    personal.website,
  ].filter((item): item is string => Boolean(item && item.trim().length > 0));

  const sidebarSectionSet = new Set<SectionKey>(
    certPlacement === 'sidebar'
      ? ['skills', 'languages', 'certificates']
      : ['skills', 'languages']
  );
  const sidebarSections = data.sectionOrder.filter((k) =>
    sidebarSectionSet.has(k)
  );
  const mainSections = data.sectionOrder.filter(
    (k) => !sidebarSectionSet.has(k)
  );

  // Execute pass with a given fitFactor (dryRun = true measures required height; dryRun = false draws onto canvas)
  const executePass = (fitFactor: number, dryRun: boolean): number => {
    if (!dryRun) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    ctx.save();
    ctx.scale(scaleX, scaleY);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.textBaseline = 'top';

    const scale = theme.fontSizeScale * fitFactor;
    const baseFontPx = 10.3 * scale;
    const smallFontPx = 9.4 * scale;
    const tinyFontPx = 8.8 * scale;
    const headingFontPx = 12.1 * scale;
    const nameFontPx = 22.5 * scale;
    const titleFontPx = 11.4 * scale;
    const lineHeight = Math.max(1.22, theme.lineHeightScale);
    const padPx = Math.max(20, theme.pagePaddingMm * MM_TO_PX * fitFactor);
    const sectionGap = Math.max(8, theme.sectionGapPx * fitFactor);
    const itemGap = Math.max(5.5, 8.5 * fitFactor);

    const setFont = (
      weight: number | string,
      sizePx: number,
      family: string,
      italic = false
    ) => {
      ctx.font = `${italic ? 'italic ' : ''}${weight} ${sizePx.toFixed(
        2
      )}px ${family}`;
    };

    if (!dryRun) {
      ctx.fillStyle = theme.paperBgColor || '#FFFFFF';
      ctx.fillRect(0, 0, A4_WIDTH_PX, A4_HEIGHT_PX);
    }

    const drawProfilePhoto = (
      x: number,
      y: number,
      size: number,
      borderColor: string
    ) => {
      if (!photoImg || dryRun) return;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const radius =
        theme.photoShape === 'circle'
          ? size / 2
          : theme.photoShape === 'rounded'
          ? 12 * fitFactor
          : 0;
      drawRoundedRect(ctx, x, y, size, size, radius);
      ctx.clip();
      const natW = photoImg.naturalWidth || photoImg.width || size;
      const natH = photoImg.naturalHeight || photoImg.height || size;
      const side = Math.min(natW, natH);
      const sx = (natW - side) / 2;
      const sy = (natH - side) / 2;
      ctx.drawImage(photoImg, sx, sy, side, side, x, y, size, size);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x, y, size, size, radius);
      ctx.stroke();
      ctx.restore();
    };

    const drawSectionHeading = (
      title: string,
      x: number,
      y: number,
      w: number,
      darkSurface = false,
      styleOverride?: 'bauhaus-bar' | 'bauhaus-framed' | 'chevron-rule'
    ): number => {
      let curY = y;
      setFont(700, headingFontPx, fontPair.headingFont);
      const textH = headingFontPx * 1.22;

      if (styleOverride === 'bauhaus-bar') {
        const boxH = textH + 7 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.accentColor;
          ctx.fillRect(x, curY, w, boxH);
          ctx.save();
          ctx.fillStyle = theme.primaryColor;
          ctx.textAlign = 'right';
          ctx.fillText(title.toUpperCase(), x + w - 9 * fitFactor, curY + 3.5 * fitFactor);
          ctx.restore();
        }
        return curY + boxH + 7 * fitFactor;
      }

      if (styleOverride === 'bauhaus-framed') {
        const boxH = textH + 8 * fitFactor;
        if (!dryRun) {
          ctx.save();
          ctx.strokeStyle = theme.accentColor;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, curY, w, boxH);
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.fillText(title.toUpperCase(), x + w / 2, curY + 4 * fitFactor);
          ctx.restore();
        }
        return curY + boxH + 7 * fitFactor;
      }

      if (theme.dividerStyle === 'boxed' && !darkSurface && styleOverride !== 'chevron-rule') {
        const boxH = textH + 7 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = hexWithAlpha(theme.primaryColor, '16');
          drawRoundedRect(ctx, x, curY, w, boxH, 4);
          ctx.fill();
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(title, x + 7 * fitFactor, curY + 3.5 * fitFactor);
        }
        curY += boxH + 6 * fitFactor;
        return curY;
      }

      if (!dryRun) {
        ctx.fillStyle = darkSurface ? '#FFFFFF' : theme.primaryColor;
        ctx.fillText(title, x, curY);
      }
      curY += textH + 2.5 * fitFactor;

      if (theme.dividerStyle !== 'subtle' || styleOverride === 'chevron-rule') {
        if (!dryRun) {
          ctx.save();
          if (darkSurface) {
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.lineWidth = 1.1;
          } else if (styleOverride === 'chevron-rule') {
            ctx.strokeStyle = theme.primaryColor;
            ctx.lineWidth = 1.6;
          } else if (theme.dividerStyle === 'line') {
            ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '38');
            ctx.lineWidth = 1.2;
          } else if (theme.dividerStyle === 'thick') {
            ctx.strokeStyle = theme.primaryColor;
            ctx.lineWidth = 2.2;
          } else if (theme.dividerStyle === 'dotted') {
            ctx.strokeStyle = theme.accentColor;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 3]);
          }
          ctx.beginPath();
          ctx.moveTo(x, curY);
          ctx.lineTo(x + w, curY);
          ctx.stroke();
          ctx.restore();
        }
        curY += 6 * fitFactor;
      } else {
        curY += 3.5 * fitFactor;
      }

      return curY;
    };

    const drawTitleWithRightMeta = (
      leftText: string,
      rightText: string,
      x: number,
      y: number,
      w: number,
      leftColor: string,
      leftSize = baseFontPx,
      rightColor?: string
    ): number => {
      const cleanRight = (rightText || '').trim();
      let rightWidth = 0;

      if (cleanRight) {
        setFont(500, smallFontPx * 0.96, fontPair.bodyFont);
        rightWidth = ctx.measureText(cleanRight).width + 10 * fitFactor;
        if (!dryRun) {
          ctx.save();
          ctx.fillStyle = rightColor || hexWithAlpha(theme.textColor, 'CC');
          ctx.textAlign = 'right';
          ctx.fillText(
            cleanRight,
            x + w,
            y + (leftSize - smallFontPx * 0.96) * 0.35
          );
          ctx.restore();
        }
      }

      setFont(700, leftSize, fontPair.bodyFont);
      const leftLines = wrapTextLines(ctx, leftText, w - rightWidth);
      const lh = leftSize * lineHeight;
      let curY = y;

      for (const line of leftLines) {
        if (!dryRun) {
          ctx.fillStyle = leftColor;
          ctx.fillText(line, x, curY);
        }
        curY += lh;
      }

      if (leftLines.length === 0 && cleanRight) {
        curY += lh;
      }

      return curY;
    };

    const drawWrappedParagraph = (
      text: string,
      x: number,
      y: number,
      w: number,
      options: {
        weight?: number;
        size?: number;
        color?: string;
        italic?: boolean;
      } = {}
    ): number => {
      if (!text || !text.trim()) return y;
      const fSize = options.size ?? baseFontPx;
      setFont(
        options.weight ?? 400,
        fSize,
        fontPair.bodyFont,
        Boolean(options.italic)
      );
      const lines = wrapTextLines(ctx, text, w);
      const lh = fSize * lineHeight;
      let curY = y;

      for (const line of lines) {
        if (!dryRun) {
          ctx.fillStyle = options.color ?? theme.textColor;
          ctx.fillText(line, x, curY);
        }
        curY += lh;
      }
      return curY;
    };

    const renderSectionAt = (
      key: SectionKey,
      x: number,
      y: number,
      w: number,
      isInMainColumn = true,
      darkSurface = false,
      headingStyleOverride?: 'bauhaus-bar' | 'bauhaus-framed' | 'chevron-rule'
    ): number => {
      if (!data.visibleSections[key]) return y;
      let curY = y;
      const primaryInk = darkSurface ? '#FFFFFF' : theme.primaryColor;
      const accentInk = darkSurface
        ? theme.accentColor === theme.primaryColor
          ? 'rgba(255,255,255,0.78)'
          : theme.accentColor
        : theme.accentColor;
      const bodyInk = darkSurface ? 'rgba(255,255,255,0.88)' : theme.textColor;
      const rightMetaInk = darkSurface ? 'rgba(255,255,255,0.7)' : undefined;

      switch (key) {
        case 'summary': {
          if (!data.summary?.trim()) return y;
          curY = drawSectionHeading(labels.summary, x, curY, w, darkSurface, headingStyleOverride);
          curY = drawWrappedParagraph(data.summary, x, curY, w, { color: bodyInk });
          return curY + sectionGap;
        }

        case 'education': {
          if (!data.education || data.education.length === 0) return y;
          curY = drawSectionHeading(labels.education, x, curY, w, darkSurface, headingStyleOverride);
          data.education.forEach((edu, idx) => {
            const dateStr = [edu.startDate, edu.endDate]
              .filter(Boolean)
              .join(' – ');
            curY = drawTitleWithRightMeta(
              edu.school,
              dateStr,
              x,
              curY,
              w,
              primaryInk,
              baseFontPx * 1.02,
              rightMetaInk
            );

            const subLeft = [edu.degree, edu.department]
              .filter(Boolean)
              .join(' · ');
            const subRight = [
              edu.gpa ? `GPA: ${edu.gpa}` : '',
              edu.location || '',
            ]
              .filter(Boolean)
              .join(' · ');

            if (subLeft || subRight) {
              curY = drawTitleWithRightMeta(
                subLeft,
                subRight,
                x,
                curY + 1,
                w,
                accentInk,
                smallFontPx,
                rightMetaInk
              );
            }

            if (edu.coursework?.trim() && !darkSurface) {
              const prefix =
                cvLanguage === 'en'
                  ? 'Relevant Coursework: '
                  : 'İlgili Dersler: ';
              curY = drawWrappedParagraph(
                `${prefix}${edu.coursework}`,
                x,
                curY + 1.5,
                w,
                { size: smallFontPx, color: bodyInk }
              );
            }

            if (edu.achievements?.trim()) {
              const prefix =
                cvLanguage === 'en' ? 'Achievements: ' : 'Başarılar: ';
              curY = drawWrappedParagraph(
                `${prefix}${edu.achievements}`,
                x,
                curY + 1.5,
                w,
                { size: smallFontPx, weight: 500, color: bodyInk }
              );
            }

            if (idx < data.education.length - 1) {
              curY += itemGap;
            }
          });
          return curY + sectionGap;
        }

        case 'experience': {
          if (!data.experience || data.experience.length === 0) return y;
          curY = drawSectionHeading(labels.experience, x, curY, w, darkSurface, headingStyleOverride);
          data.experience.forEach((exp, idx) => {
            const dateStr = [exp.startDate, exp.endDate]
              .filter(Boolean)
              .join(' – ');
            curY = drawTitleWithRightMeta(
              exp.role,
              dateStr,
              x,
              curY,
              w,
              primaryInk,
              baseFontPx * 1.02,
              rightMetaInk
            );

            const subLeft = [exp.company, exp.type].filter(Boolean).join(' · ');
            if (subLeft || exp.location) {
              curY = drawTitleWithRightMeta(
                subLeft,
                exp.location || '',
                x,
                curY + 1,
                w,
                accentInk,
                smallFontPx,
                rightMetaInk
              );
            }

            if (exp.description?.trim()) {
              curY = drawWrappedParagraph(
                exp.description,
                x,
                curY + 2,
                w,
                { size: baseFontPx, color: bodyInk }
              );
            }

            if (idx < data.experience.length - 1) {
              curY += itemGap;
            }
          });
          return curY + sectionGap;
        }

        case 'projects': {
          if (!data.projects || data.projects.length === 0) return y;
          curY = drawSectionHeading(labels.projects, x, curY, w, darkSurface, headingStyleOverride);
          data.projects.forEach((proj, idx) => {
            const leftHeader = [proj.name, proj.role]
              .filter(Boolean)
              .join(' · ');
            curY = drawTitleWithRightMeta(
              leftHeader,
              proj.date || '',
              x,
              curY,
              w,
              primaryInk,
              baseFontPx * 1.02,
              rightMetaInk
            );

            const techAndLink = [proj.technologies, proj.link]
              .filter(Boolean)
              .join(' | ');
            if (techAndLink) {
              curY = drawWrappedParagraph(techAndLink, x, curY + 1, w, {
                size: smallFontPx,
                weight: 500,
                color: accentInk,
              });
            }

            if (proj.description?.trim()) {
              curY = drawWrappedParagraph(
                proj.description,
                x,
                curY + 2,
                w,
                { size: baseFontPx, color: bodyInk }
              );
            }

            if (idx < data.projects.length - 1) {
              curY += itemGap;
            }
          });
          return curY + sectionGap;
        }

        case 'skills': {
          if (!data.skills || data.skills.length === 0) return y;
          curY = drawSectionHeading(labels.skills, x, curY, w, darkSurface, headingStyleOverride);

          data.skills.forEach((group, gIdx) => {
            const validItems = group.items.filter((i) => i && i.trim());
            if (validItems.length === 0) return;

            if (group.category?.trim()) {
              curY = drawWrappedParagraph(group.category, x, curY, w, {
                weight: 700,
                size: smallFontPx,
                color: primaryInk,
              });
              curY += 2.5 * fitFactor;
            }

            if (theme.skillDisplayStyle === 'inline-dots') {
              curY = drawWrappedParagraph(
                validItems.join(' · '),
                x,
                curY,
                w,
                { size: smallFontPx, color: bodyInk }
              );
            } else if (theme.skillDisplayStyle === 'clean-list') {
              validItems.forEach((item) => {
                curY = drawWrappedParagraph(`– ${item}`, x, curY, w, {
                  size: smallFontPx,
                  color: bodyInk,
                });
              });
            } else if (theme.skillDisplayStyle === 'grid-bars') {
              validItems.forEach((item, iIdx) => {
                curY = drawWrappedParagraph(item, x, curY, w, {
                  size: tinyFontPx,
                  weight: 500,
                  color: bodyInk,
                });
                const barH = 3.8 * fitFactor;
                if (!dryRun) {
                  ctx.fillStyle = darkSurface ? 'rgba(255,255,255,0.2)' : '#e2e8f0';
                  drawRoundedRect(ctx, x, curY + 1, w, barH, 2);
                  ctx.fill();
                  const pct = (88 - (iIdx % 3) * 8) / 100;
                  ctx.fillStyle = accentInk;
                  drawRoundedRect(ctx, x, curY + 1, w * pct, barH, 2);
                  ctx.fill();
                }
                curY += barH + 4.5 * fitFactor;
              });
            } else {
              // structured-tags
              setFont(500, tinyFontPx, fontPair.bodyFont);
              const tagPadX = 5.5 * fitFactor;
              const tagPadY = 2.5 * fitFactor;
              const tagH = tinyFontPx * 1.22 + tagPadY * 2;
              const gapX = 4.5 * fitFactor;
              const gapY = 4.5 * fitFactor;
              let cursorX = x;

              validItems.forEach((item) => {
                const textW = ctx.measureText(item).width;
                const pillW = Math.min(w, textW + tagPadX * 2);

                if (cursorX + pillW > x + w && cursorX > x) {
                  cursorX = x;
                  curY += tagH + gapY;
                }

                if (!dryRun) {
                  ctx.fillStyle = darkSurface
                    ? 'rgba(255,255,255,0.14)'
                    : hexWithAlpha(theme.accentColor, '18');
                  drawRoundedRect(ctx, cursorX, curY, pillW, tagH, 4);
                  ctx.fill();
                  ctx.fillStyle = primaryInk;
                  ctx.fillText(item, cursorX + tagPadX, curY + tagPadY);
                }
                cursorX += pillW + gapX;
              });
              curY += tagH + 2 * fitFactor;
            }

            if (gIdx < data.skills.length - 1) {
              curY += 6 * fitFactor;
            }
          });

          return curY + sectionGap;
        }

        case 'languages': {
          if (!data.languages || data.languages.length === 0) return y;
          curY = drawSectionHeading(labels.languages, x, curY, w, darkSurface, headingStyleOverride);
          const langStyle = theme.languageDisplayStyle || 'bar';

          data.languages.forEach((lang, idx) => {
            const score = lang.levelScore ?? 3;
            curY = drawTitleWithRightMeta(
              lang.language,
              lang.proficiency || '',
              x,
              curY,
              w,
              primaryInk,
              smallFontPx,
              rightMetaInk
            );

            if (langStyle === 'bar') {
              const barH = 4 * fitFactor;
              if (!dryRun) {
                ctx.fillStyle = darkSurface ? 'rgba(255,255,255,0.2)' : '#e2e8f0';
                drawRoundedRect(ctx, x, curY + 2, w, barH, 2);
                ctx.fill();
                ctx.fillStyle = darkSurface ? '#FFFFFF' : theme.accentColor;
                drawRoundedRect(
                  ctx,
                  x,
                  curY + 2,
                  w * Math.min(1, Math.max(0.2, score / 5)),
                  barH,
                  2
                );
                ctx.fill();
              }
              curY += barH + 5 * fitFactor;
            } else if (langStyle === 'dots') {
              const dotR = 2.8 * fitFactor;
              if (!dryRun) {
                for (let step = 1; step <= 5; step++) {
                  ctx.beginPath();
                  ctx.arc(
                    x + (step - 1) * (dotR * 3.2) + dotR,
                    curY + dotR + 2,
                    dotR,
                    0,
                    Math.PI * 2
                  );
                  ctx.fillStyle =
                    step <= score
                      ? darkSurface
                        ? '#FFFFFF'
                        : theme.accentColor
                      : darkSurface
                      ? 'rgba(255,255,255,0.22)'
                      : '#cbd5e1';
                  ctx.fill();
                }
              }
              curY += dotR * 2 + 5 * fitFactor;
            }

            if (idx < data.languages.length - 1) {
              curY += 3.5 * fitFactor;
            }
          });

          return curY + sectionGap;
        }

        case 'certificates': {
          if (activeCertificates.length === 0) return y;
          curY = drawSectionHeading(labels.certificates, x, curY, w);

          const useTwoColGrid =
            isInMainColumn &&
            (certPlacement === 'main-grid' || activeCertificates.length >= 5);

          if (useTwoColGrid) {
            const colGap = 12 * fitFactor;
            const colW = (w - colGap) / 2;

            for (let i = 0; i < activeCertificates.length; i += 2) {
              const leftCert = activeCertificates[i];
              const rightCert = activeCertificates[i + 1];

              const drawCertCell = (
                cert: (typeof activeCertificates)[0],
                cellX: number,
                cellY: number,
                cellW: number
              ): number => {
                const padLeft = cert.featured ? 6 * fitFactor : 0;
                const innerX = cellX + padLeft;
                const innerW = cellW - padLeft;

                let endY = drawTitleWithRightMeta(
                  cert.name,
                  cert.date || '',
                  innerX,
                  cellY,
                  innerW,
                  theme.primaryColor,
                  smallFontPx
                );
                if (cert.issuer?.trim()) {
                  endY = drawWrappedParagraph(
                    cert.issuer,
                    innerX,
                    endY + 0.5,
                    innerW,
                    {
                      size: tinyFontPx,
                      weight: 500,
                      color: theme.accentColor,
                    }
                  );
                }

                if (cert.featured && !dryRun) {
                  ctx.save();
                  ctx.strokeStyle = theme.accentColor;
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  ctx.moveTo(cellX + 1, cellY + 1);
                  ctx.lineTo(cellX + 1, endY - 1);
                  ctx.stroke();
                  ctx.restore();
                }
                return endY;
              };

              const leftEndY = drawCertCell(leftCert, x, curY, colW);
              const rightEndY = rightCert
                ? drawCertCell(rightCert, x + colW + colGap, curY, colW)
                : curY;

              curY = Math.max(leftEndY, rightEndY) + 4.5 * fitFactor;
            }
          } else {
            activeCertificates.forEach((cert, idx) => {
              const padLeft = cert.featured ? 6 * fitFactor : 0;
              const startCellY = curY;
              curY = drawTitleWithRightMeta(
                cert.name,
                cert.date || '',
                x + padLeft,
                curY,
                w - padLeft,
                theme.primaryColor,
                smallFontPx
              );
              if (cert.issuer?.trim()) {
                curY = drawWrappedParagraph(
                  cert.issuer,
                  x + padLeft,
                  curY + 0.5,
                  w - padLeft,
                  {
                    size: tinyFontPx,
                    weight: 500,
                    color: theme.accentColor,
                  }
                );
              }
              if (cert.featured && !dryRun) {
                ctx.save();
                ctx.strokeStyle = theme.accentColor;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(x + 1, startCellY + 1);
                ctx.lineTo(x + 1, curY - 1);
                ctx.stroke();
                ctx.restore();
              }
              if (idx < activeCertificates.length - 1) {
                curY += 4.5 * fitFactor;
              }
            });
          }

          return curY + sectionGap;
        }

        case 'activities': {
          if (!data.activities || data.activities.length === 0) return y;
          curY = drawSectionHeading(labels.activities, x, curY, w);

          data.activities.forEach((act, idx) => {
            const leftHeader = [act.role, act.organization]
              .filter(Boolean)
              .join(' · ');
            curY = drawTitleWithRightMeta(
              leftHeader,
              act.date || '',
              x,
              curY,
              w,
              theme.primaryColor,
              baseFontPx * 1.02
            );
            if (act.description?.trim()) {
              curY = drawWrappedParagraph(
                act.description,
                x,
                curY + 2,
                w,
                { size: baseFontPx, color: theme.textColor }
              );
            }
            if (idx < data.activities.length - 1) {
              curY += itemGap;
            }
          });

          return curY + sectionGap;
        }

        case 'awards': {
          const awardsList = data.awards || [];
          if (awardsList.length === 0) return y;
          curY = drawSectionHeading(labels.awards, x, curY, w);

          awardsList.forEach((aw, idx) => {
            const leftHeader = [aw.title, aw.issuer]
              .filter(Boolean)
              .join(' · ');
            curY = drawTitleWithRightMeta(
              leftHeader,
              aw.date || '',
              x,
              curY,
              w,
              theme.primaryColor,
              baseFontPx * 1.02
            );
            if (aw.description?.trim()) {
              curY = drawWrappedParagraph(
                aw.description,
                x,
                curY + 2,
                w,
                { size: baseFontPx, color: theme.textColor }
              );
            }
            if (idx < awardsList.length - 1) {
              curY += itemGap;
            }
          });

          return curY + sectionGap;
        }

        case 'publications': {
          const pubList = data.publications || [];
          if (pubList.length === 0) return y;
          curY = drawSectionHeading(labels.publications, x, curY, w);

          pubList.forEach((pub, idx) => {
            const leftHeader = [pub.title, pub.publisher]
              .filter(Boolean)
              .join(' · ');
            curY = drawTitleWithRightMeta(
              leftHeader,
              pub.date || '',
              x,
              curY,
              w,
              theme.primaryColor,
              baseFontPx * 1.02
            );
            if (pub.link?.trim()) {
              curY = drawWrappedParagraph(
                pub.link,
                x,
                curY + 1.5,
                w,
                { size: baseFontPx * 0.88, color: theme.accentColor }
              );
            }
            if (pub.description?.trim()) {
              curY = drawWrappedParagraph(
                pub.description,
                x,
                curY + 2,
                w,
                { size: baseFontPx, color: theme.textColor }
              );
            }
            if (idx < pubList.length - 1) {
              curY += itemGap;
            }
          });

          return curY + sectionGap;
        }

        case 'customSections': {
          const customList = data.customSections || [];
          if (customList.length === 0) return y;
          curY = drawSectionHeading(labels.customSections, x, curY, w);

          customList.forEach((cs, idx) => {
            const leftHeader = [cs.heading, cs.subtitle]
              .filter(Boolean)
              .join(' · ');
            curY = drawTitleWithRightMeta(
              leftHeader,
              cs.date || '',
              x,
              curY,
              w,
              theme.primaryColor,
              baseFontPx * 1.02
            );
            if (cs.description?.trim()) {
              curY = drawWrappedParagraph(
                cs.description,
                x,
                curY + 2,
                w,
                { size: baseFontPx, color: theme.textColor }
              );
            }
            if (idx < customList.length - 1) {
              curY += itemGap;
            }
          });

          return curY + sectionGap;
        }

        case 'references': {
          const refList = data.references || [];
          if (refList.length === 0) return y;
          curY = drawSectionHeading(labels.references, x, curY, w);

          refList.forEach((refItem, idx) => {
            const subLine = [refItem.title, refItem.organization]
              .filter(Boolean)
              .join(' · ');
            const metaLine = [refItem.contact, refItem.relation]
              .filter(Boolean)
              .join(' · ');
            curY = drawTitleWithRightMeta(
              refItem.name || '',
              refItem.relation || '',
              x,
              curY,
              w,
              theme.primaryColor,
              baseFontPx * 1.02
            );
            if (subLine) {
              curY = drawWrappedParagraph(
                subLine,
                x,
                curY + 1.5,
                w,
                { size: baseFontPx * 0.94, color: theme.accentColor }
              );
            }
            if (metaLine) {
              curY = drawWrappedParagraph(
                metaLine,
                x,
                curY + 1.5,
                w,
                { size: baseFontPx * 0.9, color: theme.textColor }
              );
            }
            if (idx < refList.length - 1) {
              curY += itemGap;
            }
          });

          return curY + sectionGap;
        }

        default:
          return y;
      }
    };

    let maxUsedY = 0;

    // CONTINUATION PAGE (Sayfa 2+ / CV Devam Sayfası)
    if (isContinuationPage) {
      let curY = padPx;
      const totalInnerW = A4_WIDTH_PX - padPx * 2;
      const contLeft = `${personal.fullName || 'Ad Soyad'} · ${
        cvLanguage === 'en' ? 'CV Continuation Page' : 'CV Devam Sayfası'
      }`;
      const contRight = `${
        cvLanguage === 'en' ? 'Page' : 'Sayfa'
      } ${pageNumber} / ${totalPages}`;

      curY = drawTitleWithRightMeta(
        contLeft,
        contRight,
        padPx,
        curY,
        totalInnerW,
        theme.primaryColor,
        titleFontPx
      );
      curY += 6 * fitFactor;

      if (!dryRun) {
        ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '33');
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padPx, curY);
        ctx.lineTo(A4_WIDTH_PX - padPx, curY);
        ctx.stroke();
      }
      curY += 12 * fitFactor;

      data.sectionOrder.forEach((sec) => {
        curY = renderSectionAt(sec, padPx, curY, totalInnerW, true);
      });

      maxUsedY = curY + padPx * 0.4;
      ctx.restore();
      return maxUsedY;
    }

    // ARTISTIC ARCHITECTURAL LAYOUTS (8 BESPOKE HIGH-RES DESIGNS)
    if (theme.layout === 'art-arch-capsule') {
      const colX = 24;
      const colW = 264;
      const mainX = colX + colW + 28;
      const mainW = A4_WIDTH_PX - mainX - padPx;
      const topDomeH = 244 * fitFactor;

      if (!dryRun) {
        ctx.save();
        ctx.fillStyle = theme.primaryColor;
        ctx.beginPath();
        ctx.moveTo(colX, 0);
        ctx.lineTo(colX + colW, 0);
        ctx.lineTo(colX + colW, topDomeH - colW / 2);
        ctx.arc(colX + colW / 2, topDomeH - colW / 2, colW / 2, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Name + Title inside top dark capsule
      setFont(800, Math.min(19, nameFontPx * 0.88), fontPair.headingFont);
      if (!dryRun) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(
          (personal.fullName || 'Ad Soyad').toUpperCase(),
          colX + colW / 2,
          24 * fitFactor,
          colW - 24
        );
        if (personal.title?.trim()) {
          setFont(500, Math.max(8, titleFontPx * 0.72), fontPair.bodyFont);
          ctx.fillStyle = 'rgba(255,255,255,0.78)';
          ctx.fillText(
            personal.title.toUpperCase(),
            colX + colW / 2,
            48 * fitFactor,
            colW - 24
          );
        }
        ctx.restore();
      }

      if (photoImg) {
        const pSize = 122 * fitFactor;
        drawProfilePhoto(
          colX + (colW - pSize) / 2,
          topDomeH - pSize - 24 * fitFactor,
          pSize,
          '#FFFFFF'
        );
      }

      // Middle white contact block
      let sideY = topDomeH + 18 * fitFactor;
      sideY = drawSectionHeading(
        (cvLanguage === 'en' ? 'CONTACT ME' : 'İLETİŞİM'),
        colX + 12,
        sideY,
        colW - 24
      );
      contactItems.slice(0, 4).forEach((c) => {
        sideY = drawWrappedParagraph(c, colX + 12, sideY, colW - 24, {
          size: smallFontPx,
          color: theme.textColor,
        });
        sideY += 2 * fitFactor;
      });
      sideY += 16 * fitFactor;

      // Bottom dark arched dome capsule
      const domeTopY = Math.max(sideY, 430 * fitFactor);
      if (!dryRun) {
        ctx.save();
        ctx.fillStyle = theme.primaryColor;
        ctx.beginPath();
        ctx.arc(colX + colW / 2, domeTopY + colW / 2, colW / 2, Math.PI, 0, false);
        ctx.lineTo(colX + colW, A4_HEIGHT_PX);
        ctx.lineTo(colX, A4_HEIGHT_PX);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      let domeY = domeTopY + 58 * fitFactor;
      const leftDomeSecs = data.sectionOrder.filter(
        (k) => k === 'education' || k === 'languages'
      );
      leftDomeSecs.forEach((sec) => {
        domeY = renderSectionAt(sec, colX + 20, domeY, colW - 40, false, true);
      });

      let mainY = padPx * 0.9;
      const rightMainSecs = data.sectionOrder.filter(
        (k) => k !== 'education' && k !== 'languages'
      );
      rightMainSecs.forEach((sec) => {
        mainY = renderSectionAt(sec, mainX, mainY, mainW, true, false);
      });

      maxUsedY = Math.max(domeY, mainY) + padPx * 0.4;
    } else if (theme.layout === 'art-medallion-band') {
      const bandH = 92 * fitFactor;
      if (!dryRun) {
        ctx.fillStyle = theme.sidebarBgColor;
        ctx.fillRect(0, 0, A4_WIDTH_PX, bandH);
        ctx.fillStyle = theme.accentColor;
        ctx.fillRect(0, 0, A4_WIDTH_PX, 3);
      }

      const pSize = 108 * fitFactor;
      if (photoImg) {
        drawProfilePhoto(
          (A4_WIDTH_PX - pSize) / 2,
          bandH - pSize / 2,
          pSize,
          '#FFFFFF'
        );
      }

      let curY = bandH + pSize / 2 + 12 * fitFactor;
      if (!dryRun) {
        ctx.save();
        ctx.textAlign = 'center';
        setFont(700, nameFontPx * 1.06, fontPair.headingFont);
        ctx.fillStyle = theme.primaryColor;
        ctx.fillText(personal.fullName || 'Ad Soyad', A4_WIDTH_PX / 2, curY);
        ctx.restore();
      }
      curY += nameFontPx * 1.2;

      if (personal.title?.trim()) {
        if (!dryRun) {
          ctx.save();
          ctx.textAlign = 'center';
          setFont(600, Math.max(8.5, titleFontPx * 0.8), fontPair.bodyFont);
          ctx.fillStyle = theme.accentColor;
          ctx.fillText(personal.title.toUpperCase(), A4_WIDTH_PX / 2, curY);
          ctx.restore();
        }
        curY += titleFontPx * 1.25;
      }

      if (contactItems.length > 0) {
        if (!dryRun) {
          ctx.save();
          ctx.textAlign = 'center';
          setFont(400, smallFontPx * 0.94, fontPair.bodyFont);
          ctx.fillStyle = hexWithAlpha(theme.textColor, 'CC');
          ctx.fillText(contactItems.slice(0, 4).join('  ·  '), A4_WIDTH_PX / 2, curY);
          ctx.restore();
        }
        curY += smallFontPx * 1.4;
      }

      curY += 6 * fitFactor;
      if (!dryRun) {
        ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '28');
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padPx, curY);
        ctx.lineTo(A4_WIDTH_PX - padPx, curY);
        ctx.stroke();
      }
      curY += 16 * fitFactor;

      const totalW = A4_WIDTH_PX - padPx * 2;
      const gap = 24 * fitFactor;
      const leftW = Math.round((totalW - gap) * 0.58);
      const rightW = totalW - gap - leftW;
      let leftY = curY;
      let rightY = curY;

      data.sectionOrder
        .filter((k) => !['education', 'skills', 'languages'].includes(k))
        .forEach((sec) => {
          leftY = renderSectionAt(sec, padPx, leftY, leftW, true);
        });
      data.sectionOrder
        .filter((k) => ['education', 'skills', 'languages'].includes(k))
        .forEach((sec) => {
          rightY = renderSectionAt(sec, padPx + leftW + gap, rightY, rightW, false);
        });

      maxUsedY = Math.max(leftY, rightY) + padPx * 0.4;
    } else if (theme.layout === 'art-chevron-banner') {
      const sideW = Math.round(A4_WIDTH_PX * 0.33);
      const bannerH = 132 * fitFactor;
      const chevronDrop = 34 * fitFactor;

      if (!dryRun) {
        ctx.fillStyle = theme.sidebarBgColor;
        ctx.fillRect(0, 0, sideW, A4_HEIGHT_PX);

        ctx.fillStyle = theme.primaryColor;
        ctx.fillRect(0, 0, A4_WIDTH_PX, bannerH);

        ctx.beginPath();
        ctx.moveTo(0, bannerH);
        ctx.lineTo(sideW, bannerH);
        ctx.lineTo(sideW / 2, bannerH + chevronDrop);
        ctx.closePath();
        ctx.fill();
      }

      if (photoImg) {
        const pSize = 98 * fitFactor;
        drawProfilePhoto(
          (sideW - pSize) / 2,
          (bannerH - pSize) / 2 + 6,
          pSize,
          'rgba(255,255,255,0.28)'
        );
      }

      const mainX = sideW + padPx;
      const mainW = A4_WIDTH_PX - sideW - padPx * 2;
      setFont(600, nameFontPx * 1.15, fontPair.headingFont);
      if (!dryRun) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(personal.fullName || 'Ad Soyad', mainX, 34 * fitFactor, mainW);
      }
      if (personal.title?.trim()) {
        drawWrappedParagraph(personal.title, mainX, 34 * fitFactor + nameFontPx * 1.35, mainW, {
          size: titleFontPx,
          color: 'rgba(255,255,255,0.82)',
        });
      }

      let sideY = bannerH + chevronDrop + 18 * fitFactor;
      const sidePad = 20 * fitFactor;
      sideY = drawSectionHeading(
        cvLanguage === 'en' ? 'Contact Info' : 'İrtibat Bilgileri',
        sidePad,
        sideY,
        sideW - sidePad * 2
      );
      contactItems.forEach((c) => {
        sideY = drawWrappedParagraph(c, sidePad, sideY, sideW - sidePad * 2, {
          size: smallFontPx,
          color: theme.textColor,
        });
        sideY += 2.5 * fitFactor;
      });
      sideY += sectionGap;

      data.sectionOrder
        .filter((k) => ['education', 'skills', 'languages'].includes(k))
        .forEach((sec) => {
          sideY = renderSectionAt(sec, sidePad, sideY, sideW - sidePad * 2, false);
        });

      let mainY = bannerH + 22 * fitFactor;
      data.sectionOrder
        .filter((k) => !['education', 'skills', 'languages'].includes(k))
        .forEach((sec) => {
          mainY = renderSectionAt(sec, mainX, mainY, mainW, true, false, 'chevron-rule');
        });

      maxUsedY = Math.max(sideY, mainY) + padPx * 0.4;
    } else if (theme.layout === 'art-bauhaus-ribbon') {
      const leftW = Math.round(A4_WIDTH_PX * 0.65);
      const rightW = A4_WIDTH_PX - leftW;
      const ribbonTop = 42 * fitFactor;
      const ribbonH = 76 * fitFactor;
      const headerZoneH = 154 * fitFactor;

      if (!dryRun) {
        ctx.fillStyle = theme.primaryColor;
        ctx.fillRect(leftW, 0, rightW, A4_HEIGHT_PX);

        ctx.fillStyle = theme.accentColor;
        ctx.fillRect(0, ribbonTop, A4_WIDTH_PX, ribbonH);
        ctx.fillRect(0, A4_HEIGHT_PX - 14 * fitFactor, leftW, 14 * fitFactor);
      }

      const pSize = 124 * fitFactor;
      if (photoImg) {
        if (!dryRun) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(28 + pSize / 2, 16 + pSize / 2, pSize / 2 + 5, 0, Math.PI * 2);
          ctx.fillStyle = theme.primaryColor;
          ctx.fill();
          ctx.restore();
        }
        drawProfilePhoto(28, 16, pSize, '#FFFFFF');
      }

      setFont(800, nameFontPx * 1.02, fontPair.headingFont);
      if (!dryRun) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(
          (personal.fullName || 'Ad Soyad').toUpperCase(),
          184 * fitFactor,
          ribbonTop + 16 * fitFactor,
          A4_WIDTH_PX - 210 * fitFactor
        );
        if (personal.title?.trim()) {
          setFont(600, Math.max(8.5, titleFontPx * 0.8), fontPair.bodyFont);
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fillText(
            personal.title.toUpperCase(),
            184 * fitFactor,
            ribbonTop + 16 * fitFactor + nameFontPx * 1.18,
            A4_WIDTH_PX - 210 * fitFactor
          );
        }
      }

      let leftY = headerZoneH;
      const leftPad = 24 * fitFactor;
      data.sectionOrder
        .filter((k) => !sidebarSectionSet.has(k))
        .forEach((sec) => {
          leftY = renderSectionAt(
            sec,
            leftPad,
            leftY,
            leftW - leftPad * 2,
            true,
            false,
            'bauhaus-bar'
          );
        });

      let rightY = headerZoneH;
      const rightPad = 22 * fitFactor;
      rightY = drawSectionHeading(
        cvLanguage === 'en' ? 'CONTACT ME' : 'İLETİŞİM',
        leftW + rightPad,
        rightY,
        rightW - rightPad * 2,
        true,
        'bauhaus-framed'
      );
      contactItems.forEach((c) => {
        rightY = drawWrappedParagraph(c, leftW + rightPad, rightY, rightW - rightPad * 2, {
          size: smallFontPx,
          color: '#E5E7EB',
        });
        rightY += 2.5 * fitFactor;
      });
      rightY += sectionGap;

      sidebarSections.forEach((sec) => {
        rightY = renderSectionAt(
          sec,
          leftW + rightPad,
          rightY,
          rightW - rightPad * 2,
          false,
          true,
          'bauhaus-framed'
        );
      });

      maxUsedY = Math.max(leftY, rightY) + padPx * 0.4;
    } else if (theme.layout === 'art-wave-dome') {
      const sideW = Math.round(A4_WIDTH_PX * 0.34);
      const waveH = 166 * fitFactor;

      if (!dryRun) {
        ctx.fillStyle = theme.sidebarBgColor;
        ctx.fillRect(0, 0, sideW, A4_HEIGHT_PX);

        ctx.fillStyle = theme.primaryColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sideW, 0);
        ctx.lineTo(sideW, waveH - 26 * fitFactor);
        ctx.quadraticCurveTo(sideW / 2, waveH + 22 * fitFactor, 0, waveH - 26 * fitFactor);
        ctx.closePath();
        ctx.fill();
      }

      setFont(700, Math.min(20, nameFontPx * 0.9), fontPair.headingFont);
      if (!dryRun) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(personal.fullName || 'Ad Soyad', sideW / 2, 24 * fitFactor, sideW - 24);
        ctx.restore();
      }

      const pSize = 110 * fitFactor;
      if (photoImg) {
        drawProfilePhoto((sideW - pSize) / 2, 72 * fitFactor, pSize, '#FFFFFF');
      }

      let sideY = waveH + 34 * fitFactor;
      const sidePad = 20 * fitFactor;
      sideY = drawSectionHeading(
        cvLanguage === 'en' ? 'Personal details' : 'Kişisel Bilgiler',
        sidePad,
        sideY,
        sideW - sidePad * 2
      );
      contactItems.forEach((c) => {
        sideY = drawWrappedParagraph(c, sidePad, sideY, sideW - sidePad * 2, {
          size: smallFontPx,
          color: theme.textColor,
        });
        sideY += 2.5 * fitFactor;
      });
      sideY += sectionGap;
      sidebarSections.forEach((sec) => {
        sideY = renderSectionAt(sec, sidePad, sideY, sideW - sidePad * 2, false);
      });

      const mainX = sideW + padPx;
      const mainW = A4_WIDTH_PX - sideW - padPx * 2;
      let mainY = padPx * 0.9;
      mainSections.forEach((sec) => {
        mainY = renderSectionAt(sec, mainX, mainY, mainW, true);
      });

      maxUsedY = Math.max(sideY, mainY) + padPx * 0.4;
    } else if (
      theme.layout === 'art-diagonal-slash' ||
      theme.layout === 'art-atelier-frame' ||
      theme.layout === 'art-split-duotone'
    ) {
      // Creative Artistic Derivatives Export
      if (theme.layout === 'art-diagonal-slash') {
        const headerH = 152 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(A4_WIDTH_PX, 0);
          ctx.lineTo(A4_WIDTH_PX, 94 * fitFactor);
          ctx.lineTo(0, headerH);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = theme.accentColor;
          ctx.beginPath();
          ctx.moveTo(0, headerH - 6 * fitFactor);
          ctx.lineTo(A4_WIDTH_PX, 88 * fitFactor);
          ctx.lineTo(A4_WIDTH_PX, 98 * fitFactor);
          ctx.lineTo(0, headerH + 4 * fitFactor);
          ctx.closePath();
          ctx.fill();
        }
        if (photoImg) {
          drawProfilePhoto(A4_WIDTH_PX - padPx - 92 * fitFactor, 26 * fitFactor, 92 * fitFactor, '#FFFFFF');
        }
        setFont(800, nameFontPx * 1.12, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(personal.fullName || 'Ad Soyad', padPx, 28 * fitFactor, A4_WIDTH_PX - padPx * 2 - 110);
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(personal.title, padPx, 28 * fitFactor + nameFontPx * 1.25, A4_WIDTH_PX - padPx * 2 - 110, {
            size: titleFontPx * 0.95,
            color: 'rgba(255,255,255,0.88)',
          });
        }
        if (contactItems.length > 0) {
          drawWrappedParagraph(contactItems.slice(0, 4).join('  ·  '), padPx, 28 * fitFactor + nameFontPx * 2.2, A4_WIDTH_PX - padPx * 2 - 110, {
            size: smallFontPx * 0.92,
            color: 'rgba(255,255,255,0.75)',
          });
        }

        const bodyY = headerH + 18 * fitFactor;
        const totalW = A4_WIDTH_PX - padPx * 2;
        const gap = 22 * fitFactor;
        const leftW = Math.round((totalW - gap) * 0.66);
        const rightW = totalW - gap - leftW;
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          drawRoundedRect(ctx, padPx + leftW + gap, bodyY, rightW, A4_HEIGHT_PX - bodyY - padPx, 10);
          ctx.fill();
        }
        let y1 = bodyY;
        let y2 = bodyY + 14 * fitFactor;
        mainSections.forEach((sec) => {
          y1 = renderSectionAt(sec, padPx, y1, leftW, true);
        });
        sidebarSections.forEach((sec) => {
          y2 = renderSectionAt(sec, padPx + leftW + gap + 12 * fitFactor, y2, rightW - 24 * fitFactor, false);
        });
        maxUsedY = Math.max(y1, y2) + padPx * 0.4;
      } else if (theme.layout === 'art-atelier-frame') {
        if (!dryRun) {
          ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '40');
          ctx.lineWidth = 1;
          ctx.strokeRect(14, 14, A4_WIDTH_PX - 28, A4_HEIGHT_PX - 28);
          ctx.strokeStyle = hexWithAlpha(theme.accentColor, '55');
          ctx.strokeRect(19, 19, A4_WIDTH_PX - 38, A4_HEIGHT_PX - 38);
        }
        const innerX = 38;
        const innerW = A4_WIDTH_PX - 76;
        let topY = 34 * fitFactor;
        const pW = 84 * fitFactor;
        if (photoImg) {
          drawProfilePhoto(innerX + innerW - pW, topY, pW, theme.accentColor);
        }
        setFont(700, nameFontPx * 1.18, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(personal.fullName || 'Ad Soyad', innerX, topY, innerW - pW - 18);
        }
        topY += nameFontPx * 1.3;
        if (personal.title?.trim()) {
          topY = drawWrappedParagraph(personal.title, innerX, topY, innerW - pW - 18, {
            size: titleFontPx,
            italic: true,
            color: theme.accentColor,
          });
        }
        if (contactItems.length > 0) {
          topY = drawWrappedParagraph(contactItems.join('  ·  '), innerX, topY + 6 * fitFactor, innerW - pW - 18, {
            size: smallFontPx,
            color: theme.textColor,
          });
        }
        topY = Math.max(topY + 12 * fitFactor, 34 * fitFactor + pW + 14 * fitFactor);
        if (!dryRun) {
          ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '30');
          ctx.beginPath();
          ctx.moveTo(innerX, topY);
          ctx.lineTo(innerX + innerW, topY);
          ctx.stroke();
        }
        topY += 16 * fitFactor;
        const gap = 28 * fitFactor;
        const leftW = Math.round((innerW - gap) * 0.58);
        const rightW = innerW - gap - leftW;
        let y1 = topY;
        let y2 = topY;
        data.sectionOrder
          .filter((k) => !['education', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            y1 = renderSectionAt(sec, innerX, y1, leftW, true);
          });
        data.sectionOrder
          .filter((k) => ['education', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            y2 = renderSectionAt(sec, innerX + leftW + gap, y2, rightW, false);
          });
        maxUsedY = Math.max(y1, y2) + 36;
      } else {
        // art-split-duotone
        const leftW = Math.round(A4_WIDTH_PX * 0.64);
        const rightW = A4_WIDTH_PX - leftW;
        const heroH = 136 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.fillRect(leftW, 0, rightW, A4_HEIGHT_PX);

          ctx.save();
          ctx.fillStyle = theme.primaryColor;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(leftW, 0);
          ctx.lineTo(leftW, heroH - 48);
          ctx.quadraticCurveTo(leftW, heroH, leftW - 48, heroH);
          ctx.lineTo(0, heroH);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        const pSize = 76 * fitFactor;
        const textX = photoImg ? 28 + pSize + 16 : 28;
        if (photoImg) {
          drawProfilePhoto(28, (heroH - pSize) / 2, pSize, theme.accentColor);
        }
        setFont(800, nameFontPx * 1.08, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(personal.fullName || 'Ad Soyad', textX, 28 * fitFactor, leftW - textX - 24);
          ctx.fillStyle = theme.accentColor;
          ctx.fillRect(textX, 28 * fitFactor + nameFontPx * 1.28, 38, 3);
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(personal.title, textX, 28 * fitFactor + nameFontPx * 1.5, leftW - textX - 24, {
            size: titleFontPx * 0.94,
            color: 'rgba(255,255,255,0.85)',
          });
        }

        let leftY = heroH + 20 * fitFactor;
        const leftPad = 26 * fitFactor;
        data.sectionOrder
          .filter((k) => !['education', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            leftY = renderSectionAt(sec, leftPad, leftY, leftW - leftPad * 2, true);
          });

        let rightY = 24 * fitFactor;
        const rightPad = 22 * fitFactor;
        rightY = drawSectionHeading(
          cvLanguage === 'en' ? 'Contact' : 'İletişim',
          leftW + rightPad,
          rightY,
          rightW - rightPad * 2
        );
        contactItems.forEach((c) => {
          rightY = drawWrappedParagraph(c, leftW + rightPad, rightY, rightW - rightPad * 2, {
            size: smallFontPx,
            color: theme.textColor,
          });
          rightY += 2.5 * fitFactor;
        });
        rightY += sectionGap;
        data.sectionOrder
          .filter((k) => ['education', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            rightY = renderSectionAt(sec, leftW + rightPad, rightY, rightW - rightPad * 2, false);
          });

        maxUsedY = Math.max(leftY, rightY) + padPx * 0.4;
      }
    } else if (
      theme.layout === 'art-blush-curve' ||
      theme.layout === 'art-diagonal-hex' ||
      theme.layout === 'art-ribbon-arrow' ||
      theme.layout === 'art-pill-timeline' ||
      theme.layout === 'art-crescent-ribbon' ||
      theme.layout === 'art-pill-outline' ||
      theme.layout === 'art-olive-wedge' ||
      theme.layout === 'art-teal-arches' ||
      theme.layout === 'art-editorial-masthead' ||
      theme.layout === 'art-organic-blobs' ||
      theme.layout === 'art-corner-wave' ||
      theme.layout === 'art-dual-timeline' ||
      theme.layout === 'art-executive-strip' ||
      theme.layout === 'art-floating-banner'
    ) {
      // 14 SIGNATURE ARTISTIC LAYOUTS HIGH-RES PDF/PNG EXPORT
      const drawContactList = (
        cx: number,
        cy: number,
        cw: number,
        darkSurf = false,
        maxCount = 5
      ): number => {
        let cur = cy;
        contactItems.slice(0, maxCount).forEach((c) => {
          cur = drawWrappedParagraph(c, cx, cur, cw, {
            size: smallFontPx,
            color: darkSurf ? 'rgba(255,255,255,0.9)' : theme.textColor,
          });
          cur += 2.5 * fitFactor;
        });
        return cur + sectionGap * 0.6;
      };

      const drawClippedCoverPhoto = (
        px: number,
        py: number,
        pw: number,
        ph: number
      ) => {
        if (!photoImg || dryRun) return;
        const imgAspect = photoImg.width / photoImg.height;
        const boxAspect = pw / ph;
        let sx = 0;
        let sy = 0;
        let sw = photoImg.width;
        let sh = photoImg.height;
        if (imgAspect > boxAspect) {
          sw = photoImg.height * boxAspect;
          sx = (photoImg.width - sw) / 2;
        } else {
          sh = photoImg.width / boxAspect;
          sy = 0; // object-top framing
        }
        ctx.drawImage(photoImg, sx, sy, sw, sh, px, py, pw, ph);
      };

      if (theme.layout === 'art-blush-curve') {
        const bg =
          theme.paperBgColor && theme.paperBgColor !== '#FFFFFF'
            ? theme.paperBgColor
            : '#FFF5F5';
        const photoW = 280 * fitFactor;
        const photoH = 230 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, A4_WIDTH_PX, A4_HEIGHT_PX);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(photoW, 0);
          ctx.quadraticCurveTo(photoW, photoH, 0, photoH);
          ctx.closePath();
          ctx.fillStyle = hexWithAlpha(theme.accentColor, '25');
          ctx.fill();
          ctx.clip();
          drawClippedCoverPhoto(0, 0, photoW, photoH);
          ctx.restore();
        }
        const rightX = photoW + 24;
        const rightW = A4_WIDTH_PX - rightX - padPx;
        let hY = 30 * fitFactor;
        setFont(800, nameFontPx * 1.12, fontPair.headingFont);
        if (!dryRun) {
          ctx.save();
          ctx.fillStyle = theme.primaryColor;
          ctx.textAlign = 'right';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            A4_WIDTH_PX - padPx,
            hY,
            rightW
          );
          ctx.restore();
        }
        hY += nameFontPx * 1.3;
        if (personal.title?.trim()) {
          setFont(500, titleFontPx * 0.92, fontPair.bodyFont);
          if (!dryRun) {
            ctx.save();
            ctx.fillStyle = theme.textColor;
            ctx.textAlign = 'right';
            ctx.fillText(
              personal.title.toUpperCase(),
              A4_WIDTH_PX - padPx,
              hY,
              rightW
            );
            ctx.fillStyle = theme.primaryColor;
            ctx.fillRect(A4_WIDTH_PX - padPx - 104, hY + titleFontPx + 6, 104, 4);
            ctx.restore();
          }
          hY += titleFontPx + 20 * fitFactor;
        }
        if (data.visibleSections.summary && data.summary?.trim()) {
          hY = drawWrappedParagraph(data.summary, rightX, hY, rightW, {
            size: smallFontPx,
            color: theme.textColor,
          });
        }

        const bodyY = Math.max(photoH + 22 * fitFactor, hY + 18 * fitFactor);
        const colGap = 24 * fitFactor;
        const leftW = Math.round((A4_WIDTH_PX - padPx * 2 - colGap) * 0.4);
        const mainW = A4_WIDTH_PX - padPx * 2 - colGap - leftW;
        let yL = bodyY;
        let yR = bodyY;
        yL = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM',
          padPx,
          yL,
          leftW
        );
        yL = drawContactList(padPx, yL, leftW, false);
        data.sectionOrder
          .filter((k) => ['languages', 'certificates', 'activities'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, padPx, yL, leftW, false);
          });
        data.sectionOrder
          .filter(
            (k) =>
              !['summary', 'languages', 'certificates', 'activities'].includes(k)
          )
          .forEach((sec) => {
            yR = renderSectionAt(sec, padPx + leftW + colGap, yR, mainW, true);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-diagonal-hex') {
        const leftW = Math.round(A4_WIDTH_PX * 0.46);
        const rightW = A4_WIDTH_PX - leftW;
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillRect(leftW, 0, rightW, A4_HEIGHT_PX);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(A4_WIDTH_PX, 0);
          ctx.lineTo(0, 245 * fitFactor);
          ctx.closePath();
          ctx.fill();

          // Double crisp white diagonal slash
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(0, 232 * fitFactor);
          ctx.lineTo(685, 0);
          ctx.lineTo(708, 0);
          ctx.lineTo(0, 250 * fitFactor);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(0, 256 * fitFactor);
          ctx.lineTo(735, 0);
          ctx.lineTo(752, 0);
          ctx.lineTo(0, 270 * fitFactor);
          ctx.closePath();
          ctx.fill();
        }
        setFont(800, nameFontPx * 1.02, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            24,
            28 * fitFactor,
            leftW - 32
          );
        }
        let topInfoY = 28 * fitFactor + nameFontPx * 1.24;
        if (personal.title?.trim()) {
          topInfoY = drawWrappedParagraph(personal.title, 24, topInfoY, leftW - 36, {
            size: titleFontPx * 0.9,
            color: 'rgba(255,255,255,0.9)',
          });
        }
        drawContactList(24, topInfoY + 6 * fitFactor, leftW - 44, true, 3);

        // Hexagon photo on left white column
        const hexCx = leftW / 2;
        const hexCy = 280 * fitFactor;
        const hexR = 80 * fitFactor;
        if (photoImg && !dryRun) {
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (Math.PI / 3) * i - Math.PI / 2;
            const vx = hexCx + hexR * Math.cos(ang);
            const vy = hexCy + hexR * Math.sin(ang);
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.clip();
          drawClippedCoverPhoto(hexCx - hexR, hexCy - hexR, hexR * 2, hexR * 2);
          ctx.restore();
        }

        let yL = hexCy + hexR + 18 * fitFactor;
        data.sectionOrder
          .filter((k) => ['skills', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, 24, yL, leftW - 48, false, false);
          });

        let yR = 136 * fitFactor;
        data.sectionOrder
          .filter((k) => !['skills', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            yR = renderSectionAt(sec, leftW + 24, yR, rightW - 48, true, true);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-ribbon-arrow') {
        const sideW = Math.round(A4_WIDTH_PX * 0.37);
        const mainX = sideW + 22;
        const mainW = A4_WIDTH_PX - mainX - padPx;
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(sideW, 0);
          ctx.lineTo(sideW * 0.92, A4_HEIGHT_PX);
          ctx.lineTo(0, A4_HEIGHT_PX);
          ctx.closePath();
          ctx.fill();
        }
        const pSize = 108 * fitFactor;
        if (photoImg) {
          drawProfilePhoto(
            (sideW - pSize) / 2 - 6,
            26 * fitFactor,
            pSize,
            theme.accentColor
          );
        }
        // Folded accent ribbon banner arrow
        const ribY = 158 * fitFactor;
        const ribH = 72 * fitFactor;
        const ribW = 440 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.accentColor;
          ctx.beginPath();
          ctx.moveTo(0, ribY);
          ctx.lineTo(ribW, ribY + 6);
          ctx.lineTo(ribW - 26, ribY + ribH / 2);
          ctx.lineTo(ribW, ribY + ribH - 6);
          ctx.lineTo(0, ribY + ribH);
          ctx.closePath();
          ctx.fill();
        }
        setFont(800, nameFontPx * 0.96, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            personal.fullName || 'Ad Soyad',
            22,
            ribY + 14 * fitFactor,
            ribW - 60
          );
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(
            personal.title.toUpperCase(),
            22,
            ribY + 14 * fitFactor + nameFontPx * 1.15,
            ribW - 60,
            { size: titleFontPx * 0.78, weight: 600, color: '#FFFFFF' }
          );
        }

        let sideY = ribY + ribH + 20 * fitFactor;
        data.sectionOrder
          .filter((k) => ['summary', 'languages'].includes(k))
          .forEach((sec) => {
            sideY = renderSectionAt(sec, 20, sideY, sideW - 48, false, true);
          });
        sideY = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM',
          20,
          sideY,
          sideW - 48,
          true
        );
        sideY = drawContactList(20, sideY, sideW - 48, true);

        let mainY = ribY + ribH + 18 * fitFactor;
        data.sectionOrder
          .filter((k) => !['summary', 'languages'].includes(k))
          .forEach((sec) => {
            mainY = renderSectionAt(sec, mainX, mainY, mainW, true, false);
          });
        maxUsedY = Math.max(sideY, mainY) + padPx * 0.4;
      } else if (theme.layout === 'art-pill-timeline') {
        const leftW = Math.round(A4_WIDTH_PX * 0.38);
        const rightX = leftW + 18;
        const rightW = A4_WIDTH_PX - rightX - 20;
        let yL = 28 * fitFactor;
        if (photoImg) {
          const pSize = 136 * fitFactor;
          drawProfilePhoto(22, yL, pSize, '#E5E7EB');
          yL += pSize + 14 * fitFactor;
        }
        setFont(800, nameFontPx * 1.1, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            22,
            yL,
            leftW - 36
          );
        }
        yL += nameFontPx * 1.3;
        if (personal.title?.trim()) {
          yL = drawWrappedParagraph(personal.title.toUpperCase(), 22, yL, leftW - 36, {
            size: titleFontPx * 0.85,
            italic: true,
            color: theme.accentColor,
          });
        }
        yL += 14 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          drawRoundedRect(ctx, 0, yL, leftW - 18, 22 * fitFactor, 11);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          setFont(700, headingFontPx * 0.9, fontPair.headingFont);
          ctx.fillText(
            cvLanguage === 'en' ? 'Contact' : 'İletişim',
            22,
            yL + 5 * fitFactor
          );
        }
        yL += 30 * fitFactor;
        yL = drawContactList(22, yL, leftW - 38, false);
        data.sectionOrder
          .filter((k) => ['skills', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, 22, yL, leftW - 38, false);
          });

        let yR = 28 * fitFactor;
        if (!dryRun) {
          ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '40');
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(rightX - 6, yR);
          ctx.lineTo(rightX - 6, A4_HEIGHT_PX - 30);
          ctx.stroke();
        }
        data.sectionOrder
          .filter((k) => !['skills', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            yR = renderSectionAt(sec, rightX + 6, yR, rightW - 10, true);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-crescent-ribbon') {
        const leftW = Math.round(A4_WIDTH_PX * 0.38);
        const rightW = A4_WIDTH_PX - leftW;
        const bannerH = 122 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.fillRect(0, 0, leftW, A4_HEIGHT_PX);
          ctx.fillStyle = theme.primaryColor;
          ctx.beginPath();
          ctx.moveTo(leftW, 0);
          ctx.lineTo(A4_WIDTH_PX, 0);
          ctx.lineTo(A4_WIDTH_PX, bannerH - 36);
          ctx.quadraticCurveTo(
            A4_WIDTH_PX,
            bannerH,
            A4_WIDTH_PX - 36,
            bannerH
          );
          ctx.lineTo(leftW, bannerH);
          ctx.closePath();
          ctx.fill();
        }
        let yL = 26 * fitFactor;
        if (photoImg) {
          const pSize = 114 * fitFactor;
          drawProfilePhoto((leftW - pSize) / 2, yL, pSize, '#FFFFFF');
          yL += pSize + 20 * fitFactor;
        }
        data.sectionOrder
          .filter((k) => ['languages', 'skills', 'activities'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, 20, yL, leftW - 40, false, true);
          });
        yL = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM',
          20,
          yL,
          leftW - 40,
          true
        );
        yL = drawContactList(20, yL, leftW - 40, true);

        setFont(800, nameFontPx * 1.1, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            leftW + 26,
            32 * fitFactor,
            rightW - 52
          );
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(
            personal.title,
            leftW + 26,
            32 * fitFactor + nameFontPx * 1.3,
            rightW - 52,
            { size: titleFontPx * 0.95, color: 'rgba(255,255,255,0.92)' }
          );
        }

        let yR = bannerH + 22 * fitFactor;
        data.sectionOrder
          .filter((k) => !['languages', 'skills', 'activities'].includes(k))
          .forEach((sec) => {
            yR = renderSectionAt(sec, leftW + 24, yR, rightW - 48, true, false);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-pill-outline') {
        const leftW = Math.round(A4_WIDTH_PX * 0.36);
        const rightW = A4_WIDTH_PX - leftW;
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.fillRect(0, 0, leftW, A4_HEIGHT_PX);
          // Top vertical accent arch behind portrait
          const archW = 142 * fitFactor;
          const archH = 160 * fitFactor;
          const archX = (leftW - archW) / 2;
          ctx.fillStyle = theme.accentColor;
          ctx.beginPath();
          ctx.moveTo(archX, 0);
          ctx.lineTo(archX + archW, 0);
          ctx.lineTo(archX + archW, archH - archW / 2);
          ctx.arc(
            archX + archW / 2,
            archH - archW / 2,
            archW / 2,
            0,
            Math.PI,
            false
          );
          ctx.closePath();
          ctx.fill();
        }
        if (photoImg) {
          const pSize = 114 * fitFactor;
          drawProfilePhoto(
            (leftW - pSize) / 2,
            32 * fitFactor,
            pSize,
            '#FFFFFF'
          );
        }
        let yL = 178 * fitFactor;
        yL = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT ME' : 'İLETİŞİM',
          20,
          yL,
          leftW - 40
        );
        yL = drawContactList(20, yL, leftW - 40, false);
        data.sectionOrder
          .filter((k) => ['education', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, 20, yL, leftW - 40, false);
          });

        let yR = 30 * fitFactor;
        setFont(800, nameFontPx * 1.15, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            leftW + 26,
            yR,
            rightW - 52
          );
        }
        yR += nameFontPx * 1.25;
        if (personal.title?.trim()) {
          yR = drawWrappedParagraph(
            personal.title.toUpperCase(),
            leftW + 26,
            yR,
            rightW - 52,
            { size: titleFontPx * 0.92, color: theme.textColor }
          );
        }
        if (!dryRun) {
          ctx.fillStyle = theme.accentColor;
          ctx.fillRect(leftW + 26, yR + 6 * fitFactor, rightW - 52, 4);
        }
        yR += 24 * fitFactor;
        data.sectionOrder
          .filter((k) => !['education', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            yR = renderSectionAt(sec, leftW + 26, yR, rightW - 52, true);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-olive-wedge') {
        const headerH = 158 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(440, 0);
          ctx.lineTo(A4_WIDTH_PX, headerH);
          ctx.lineTo(595, headerH - 36 * fitFactor);
          ctx.lineTo(0, headerH - 36 * fitFactor);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = theme.sidebarBgColor;
          ctx.beginPath();
          ctx.moveTo(454, 0);
          ctx.lineTo(A4_WIDTH_PX, 0);
          ctx.lineTo(A4_WIDTH_PX, headerH - 12 * fitFactor);
          ctx.closePath();
          ctx.fill();
        }
        setFont(800, nameFontPx * 1.12, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            28,
            28 * fitFactor,
            430
          );
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(
            personal.title.toUpperCase(),
            28,
            28 * fitFactor + nameFontPx * 1.25,
            430,
            { size: titleFontPx * 0.88, color: 'rgba(255,255,255,0.92)' }
          );
        }
        if (photoImg) {
          const pSize = 128 * fitFactor;
          drawProfilePhoto(
            A4_WIDTH_PX - 46 - pSize,
            22 * fitFactor,
            pSize,
            '#FFFFFF'
          );
        }

        const bodyY = headerH + 14 * fitFactor;
        const gap = 24 * fitFactor;
        const leftW = Math.round((A4_WIDTH_PX - padPx * 2 - gap) * 0.57);
        const rightW = A4_WIDTH_PX - padPx * 2 - gap - leftW;
        let yL = bodyY;
        let yR = bodyY + 14 * fitFactor;
        data.sectionOrder
          .filter((k) => !['languages', 'certificates', 'activities'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, padPx, yL, leftW, true);
          });
        yR = drawSectionHeading(
          cvLanguage === 'en' ? 'Contact Me' : 'İletişim',
          padPx + leftW + gap,
          yR,
          rightW
        );
        yR = drawContactList(padPx + leftW + gap, yR, rightW, false);
        data.sectionOrder
          .filter((k) => ['languages', 'certificates', 'activities'].includes(k))
          .forEach((sec) => {
            yR = renderSectionAt(sec, padPx + leftW + gap, yR, rightW, false);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-teal-arches') {
        const leftW = Math.round(A4_WIDTH_PX * 0.62);
        const rightW = A4_WIDTH_PX - leftW;
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillRect(0, 0, leftW, A4_HEIGHT_PX);
        }
        let yL = 24 * fitFactor;
        const pSize = 96 * fitFactor;
        const textX = photoImg ? 26 + pSize + 16 : 26;
        if (photoImg) {
          drawProfilePhoto(26, yL, pSize, 'rgba(255,255,255,0.5)');
        }
        setFont(800, nameFontPx * 1.04, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = theme.accentColor;
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            textX,
            yL + 8 * fitFactor,
            leftW - textX - 24
          );
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(
            personal.title,
            textX,
            yL + 8 * fitFactor + nameFontPx * 1.22,
            leftW - textX - 24,
            { size: titleFontPx * 0.9, color: 'rgba(255,255,255,0.9)' }
          );
        }
        yL += pSize + 22 * fitFactor;
        data.sectionOrder
          .filter((k) => !['summary', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, 26, yL, leftW - 52, true, true);
          });

        let yR = 26 * fitFactor;
        yR = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT ME' : 'İLETİŞİM',
          leftW + 20,
          yR,
          rightW - 40
        );
        yR = drawContactList(leftW + 20, yR, rightW - 40, false);
        data.sectionOrder
          .filter((k) => ['summary', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            if (!dryRun) {
              ctx.strokeStyle = theme.primaryColor;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(leftW, yR + 6);
              ctx.quadraticCurveTo(leftW + rightW / 2, yR - 14, A4_WIDTH_PX, yR + 6);
              ctx.stroke();
            }
            yR += 18 * fitFactor;
            yR = renderSectionAt(sec, leftW + 20, yR, rightW - 40, false, false);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-editorial-masthead') {
        const innerW = A4_WIDTH_PX - padPx * 2;
        let topY = padPx;
        if (!dryRun) {
          ctx.strokeStyle = hexWithAlpha(theme.textColor, '45');
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(padPx, topY);
          ctx.lineTo(A4_WIDTH_PX - padPx, topY);
          ctx.stroke();
        }
        topY += 12 * fitFactor;
        setFont(700, nameFontPx * 1.48, fontPair.headingFont);
        if (!dryRun) {
          ctx.save();
          ctx.fillStyle = theme.primaryColor;
          ctx.textAlign = 'center';
          ctx.fillText(
            personal.fullName || 'Ad Soyad',
            A4_WIDTH_PX / 2,
            topY,
            innerW
          );
          ctx.restore();
        }
        topY += nameFontPx * 1.62;
        if (!dryRun) {
          ctx.strokeStyle = hexWithAlpha(theme.textColor, '45');
          ctx.beginPath();
          ctx.moveTo(padPx, topY);
          ctx.lineTo(A4_WIDTH_PX - padPx, topY);
          ctx.stroke();
        }
        topY += 8 * fitFactor;
        if (contactItems.length > 0 && !dryRun) {
          setFont(400, smallFontPx, fontPair.bodyFont);
          ctx.save();
          ctx.fillStyle = theme.textColor;
          ctx.textAlign = 'center';
          ctx.fillText(
            contactItems.slice(0, 3).join('   |   '),
            A4_WIDTH_PX / 2,
            topY,
            innerW
          );
          ctx.restore();
        }
        topY += smallFontPx + 10 * fitFactor;
        if (!dryRun) {
          ctx.strokeStyle = hexWithAlpha(theme.textColor, '45');
          ctx.beginPath();
          ctx.moveTo(padPx, topY);
          ctx.lineTo(A4_WIDTH_PX - padPx, topY);
          ctx.stroke();
        }
        topY += 18 * fitFactor;

        const gap = 26 * fitFactor;
        const leftW = Math.round((innerW - gap) * 0.58);
        const rightW = innerW - gap - leftW;
        let yL = topY;
        let yR = topY;

        if (photoImg && !dryRun) {
          const pH = 210 * fitFactor;
          ctx.save();
          ctx.beginPath();
          ctx.rect(padPx + leftW + gap, yR, rightW, pH);
          ctx.clip();
          drawClippedCoverPhoto(padPx + leftW + gap, yR, rightW, pH);
          ctx.restore();
          yR += pH + 16 * fitFactor;
        }
        data.sectionOrder
          .filter(
            (k) =>
              !['education', 'languages', 'certificates', 'activities'].includes(k)
          )
          .forEach((sec) => {
            yL = renderSectionAt(sec, padPx, yL, leftW, true);
          });
        data.sectionOrder
          .filter((k) =>
            ['education', 'languages', 'certificates', 'activities'].includes(k)
          )
          .forEach((sec) => {
            yR = renderSectionAt(sec, padPx + leftW + gap, yR, rightW, false);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-organic-blobs') {
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(340, 0);
          ctx.bezierCurveTo(395, 70, 395, 165, 315, 225);
          ctx.bezierCurveTo(255, 270, 275, 355, 185, 385);
          ctx.lineTo(0, 375);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = hexWithAlpha(theme.primaryColor, '10');
          ctx.beginPath();
          ctx.moveTo(430, 0);
          ctx.lineTo(A4_WIDTH_PX, 0);
          ctx.lineTo(A4_WIDTH_PX, 240);
          ctx.quadraticCurveTo(545, 210, 430, 0);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = hexWithAlpha(theme.accentColor, '1E');
          ctx.beginPath();
          ctx.moveTo(0, A4_HEIGHT_PX - 360);
          ctx.quadraticCurveTo(250, A4_HEIGHT_PX - 320, 330, A4_HEIGHT_PX);
          ctx.lineTo(0, A4_HEIGHT_PX);
          ctx.closePath();
          ctx.fill();
        }

        const gap = 26 * fitFactor;
        const innerW = A4_WIDTH_PX - padPx * 2;
        const leftW = Math.round((innerW - gap) * 0.4);
        const rightW = innerW - gap - leftW;
        let yL = padPx;
        if (photoImg) {
          const pSize = 128 * fitFactor;
          drawProfilePhoto(padPx + (leftW - pSize) / 2, yL, pSize, '#FFFFFF');
          yL += pSize + 18 * fitFactor;
        }
        yL = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM',
          padPx,
          yL,
          leftW
        );
        yL = drawContactList(padPx, yL, leftW, false);
        data.sectionOrder
          .filter((k) => ['languages', 'skills', 'activities'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, padPx, yL, leftW, false);
          });

        let yR = padPx + 14 * fitFactor;
        setFont(800, nameFontPx * 1.2, fontPair.headingFont);
        if (!dryRun) {
          ctx.save();
          ctx.fillStyle = theme.primaryColor;
          ctx.textAlign = 'right';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            A4_WIDTH_PX - padPx,
            yR,
            rightW
          );
          ctx.restore();
        }
        yR += nameFontPx * 1.4;
        if (personal.title?.trim() && !dryRun) {
          setFont(600, titleFontPx * 0.88, fontPair.bodyFont);
          ctx.save();
          ctx.fillStyle = theme.accentColor;
          ctx.textAlign = 'right';
          ctx.fillText(
            personal.title.toUpperCase(),
            A4_WIDTH_PX - padPx,
            yR,
            rightW
          );
          ctx.restore();
        }
        yR += titleFontPx + 30 * fitFactor;
        data.sectionOrder
          .filter((k) => !['languages', 'skills', 'activities'].includes(k))
          .forEach((sec) => {
            yR = renderSectionAt(sec, padPx + leftW + gap, yR, rightW, true);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-corner-wave') {
        const waveH = 232 * fitFactor;
        if (!dryRun) {
          const grad = ctx.createLinearGradient(0, 0, 580, waveH);
          grad.addColorStop(0, theme.primaryColor);
          grad.addColorStop(1, theme.accentColor);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(620, 0);
          ctx.bezierCurveTo(545, 115, 420, 185, 240, 212);
          ctx.quadraticCurveTo(115, 228, 0, waveH);
          ctx.closePath();
          ctx.fill();
        }
        setFont(800, nameFontPx * 1.14, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            padPx,
            28 * fitFactor,
            440
          );
        }
        let hY = 28 * fitFactor + nameFontPx * 1.25;
        if (personal.title?.trim()) {
          hY = drawWrappedParagraph(personal.title.toUpperCase(), padPx, hY, 420, {
            size: titleFontPx * 0.9,
            weight: 600,
            color: 'rgba(255,255,255,0.92)',
          });
        }
        if (data.visibleSections.summary && data.summary?.trim()) {
          drawWrappedParagraph(data.summary, padPx, hY + 8 * fitFactor, 395, {
            size: smallFontPx,
            color: 'rgba(255,255,255,0.9)',
          });
        }
        if (photoImg) {
          const pSize = 124 * fitFactor;
          drawProfilePhoto(
            A4_WIDTH_PX - padPx - pSize,
            30 * fitFactor,
            pSize,
            '#FFFFFF'
          );
        }

        const bodyY = waveH + 16 * fitFactor;
        const gap = 24 * fitFactor;
        const innerW = A4_WIDTH_PX - padPx * 2;
        const leftW = Math.round((innerW - gap) * 0.4);
        const rightW = innerW - gap - leftW;
        let yL = bodyY;
        let yR = bodyY;
        yL = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM',
          padPx,
          yL,
          leftW
        );
        yL = drawContactList(padPx, yL, leftW, false);
        data.sectionOrder
          .filter((k) => ['education', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, padPx, yL, leftW, false);
          });
        data.sectionOrder
          .filter(
            (k) => !['summary', 'education', 'skills', 'languages'].includes(k)
          )
          .forEach((sec) => {
            yR = renderSectionAt(sec, padPx + leftW + gap, yR, rightW, true);
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-dual-timeline') {
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(240, 0);
          ctx.quadraticCurveTo(150, 95, 0, 195);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(A4_WIDTH_PX, A4_HEIGHT_PX);
          ctx.lineTo(A4_WIDTH_PX - 230, A4_HEIGHT_PX);
          ctx.quadraticCurveTo(
            A4_WIDTH_PX - 120,
            A4_HEIGHT_PX - 110,
            A4_WIDTH_PX,
            A4_HEIGHT_PX - 210
          );
          ctx.closePath();
          ctx.fill();
        }
        const pSize = 108 * fitFactor;
        if (photoImg) {
          drawProfilePhoto(padPx, 28 * fitFactor, pSize, '#FFFFFF');
        }
        const nameX = padPx + (photoImg ? pSize + 24 : 0);
        setFont(800, nameFontPx * 1.16, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            nameX,
            46 * fitFactor,
            A4_WIDTH_PX - nameX - padPx
          );
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(
            personal.title.toUpperCase(),
            nameX,
            46 * fitFactor + nameFontPx * 1.28,
            A4_WIDTH_PX - nameX - padPx,
            { size: titleFontPx * 0.88, color: theme.accentColor }
          );
        }

        const bodyY = 158 * fitFactor;
        const gap = 24 * fitFactor;
        const innerW = A4_WIDTH_PX - padPx * 2;
        const leftW = Math.round((innerW - gap) * 0.4);
        const rightW = innerW - gap - leftW;
        if (!dryRun) {
          ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '35');
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(padPx, bodyY);
          ctx.lineTo(padPx, A4_HEIGHT_PX - 28);
          ctx.moveTo(padPx + leftW + gap, bodyY);
          ctx.lineTo(padPx + leftW + gap, A4_HEIGHT_PX - 28);
          ctx.stroke();
        }
        let yL = bodyY;
        let yR = bodyY;
        yL = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM',
          padPx + 14,
          yL,
          leftW - 14
        );
        yL = drawContactList(padPx + 14, yL, leftW - 14, false);
        data.sectionOrder
          .filter((k) => ['education', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            yL = renderSectionAt(sec, padPx + 14, yL, leftW - 14, false);
          });
        data.sectionOrder
          .filter((k) => !['education', 'skills', 'languages'].includes(k))
          .forEach((sec) => {
            yR = renderSectionAt(
              sec,
              padPx + leftW + gap + 14,
              yR,
              rightW - 14,
              true
            );
          });
        maxUsedY = Math.max(yL, yR) + padPx * 0.4;
      } else if (theme.layout === 'art-executive-strip') {
        const headerH = 128 * fitFactor;
        const stripH = 34 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillRect(0, 0, A4_WIDTH_PX, headerH);
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.fillRect(0, headerH, A4_WIDTH_PX, stripH);
        }
        const pSize = 86 * fitFactor;
        const textX = padPx + (photoImg ? pSize + 20 : 0);
        if (photoImg) {
          drawProfilePhoto(padPx, (headerH - pSize) / 2, pSize, '#FFFFFF');
        }
        setFont(800, nameFontPx * 1.18, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            textX,
            32 * fitFactor,
            A4_WIDTH_PX - textX - padPx
          );
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(
            personal.title.toUpperCase(),
            textX,
            32 * fitFactor + nameFontPx * 1.28,
            A4_WIDTH_PX - textX - padPx,
            { size: titleFontPx * 0.92, color: 'rgba(255,255,255,0.9)' }
          );
        }
        if (contactItems.length > 0 && !dryRun) {
          setFont(400, smallFontPx * 0.95, fontPair.bodyFont);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            contactItems.slice(0, 4).join('    ·    '),
            padPx,
            headerH + 11 * fitFactor,
            A4_WIDTH_PX - padPx * 2
          );
        }
        let curY = headerH + stripH + 20 * fitFactor;
        data.sectionOrder.forEach((sec) => {
          curY = renderSectionAt(sec, padPx, curY, A4_WIDTH_PX - padPx * 2, true);
        });
        maxUsedY = curY + padPx * 0.4;
      } else {
        // art-floating-banner
        const sideW = Math.round(A4_WIDTH_PX * 0.35);
        const mainW = A4_WIDTH_PX - sideW;
        const cardX = 28 * fitFactor;
        const cardY = 26 * fitFactor;
        const cardW = A4_WIDTH_PX - cardX * 2;
        const cardH = 132 * fitFactor;
        if (!dryRun) {
          ctx.fillStyle = theme.sidebarBgColor;
          ctx.fillRect(0, 0, sideW, A4_HEIGHT_PX);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cardX - 5, cardY - 5, cardW + 10, cardH + 10);
          ctx.fillStyle = theme.primaryColor;
          ctx.fillRect(cardX, cardY, cardW, cardH);
        }
        const pSize = 92 * fitFactor;
        const textX = cardX + 20 + (photoImg ? pSize + 20 : 0);
        if (photoImg) {
          drawProfilePhoto(
            cardX + 20,
            cardY + (cardH - pSize) / 2,
            pSize,
            '#FFFFFF'
          );
        }
        setFont(800, nameFontPx * 1.14, fontPair.headingFont);
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(
            (personal.fullName || 'Ad Soyad').toUpperCase(),
            textX,
            cardY + 22 * fitFactor,
            cardX + cardW - textX - 20
          );
        }
        if (personal.title?.trim()) {
          drawWrappedParagraph(
            personal.title.toUpperCase(),
            textX,
            cardY + 22 * fitFactor + nameFontPx * 1.24,
            cardX + cardW - textX - 20,
            { size: titleFontPx * 0.88, color: 'rgba(255,255,255,0.92)' }
          );
        }
        if (contactItems.length > 0) {
          drawWrappedParagraph(
            contactItems.slice(0, 3).join('  ·  '),
            textX,
            cardY + 22 * fitFactor + nameFontPx * 2.15,
            cardX + cardW - textX - 20,
            { size: smallFontPx * 0.9, color: 'rgba(255,255,255,0.88)' }
          );
        }

        let sideY = cardY + cardH + 26 * fitFactor;
        sideY = drawSectionHeading(
          cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM',
          20,
          sideY,
          sideW - 40,
          true
        );
        sideY = drawContactList(20, sideY, sideW - 40, true);
        data.sectionOrder
          .filter((k) => ['skills', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            sideY = renderSectionAt(sec, 20, sideY, sideW - 40, false, true);
          });

        let mainY = cardY + cardH + 26 * fitFactor;
        data.sectionOrder
          .filter((k) => !['skills', 'languages', 'certificates'].includes(k))
          .forEach((sec) => {
            mainY = renderSectionAt(
              sec,
              sideW + 24,
              mainY,
              mainW - 48,
              true,
              false
            );
          });
        maxUsedY = Math.max(sideY, mainY) + padPx * 0.4;
      }
    } else if (theme.layout === 'sidebar-left' || theme.layout === 'sidebar-right') {
      const sideW = Math.round(A4_WIDTH_PX * 0.33);
      const mainW = A4_WIDTH_PX - sideW;
      const sideX = theme.layout === 'sidebar-left' ? 0 : mainW;
      const mainX = theme.layout === 'sidebar-left' ? sideW : 0;

      if (!dryRun) {
        ctx.fillStyle = theme.sidebarBgColor || '#F1F5F9';
        ctx.fillRect(sideX, 0, sideW, A4_HEIGHT_PX);
      }

      const sidePadX = padPx * 0.8;
      const sideInnerX = sideX + sidePadX;
      const sideInnerW = sideW - sidePadX * 2;
      let sideY = padPx;

      if (photoImg) {
        const pSize = 84 * fitFactor;
        drawProfilePhoto(
          sideX + (sideW - pSize) / 2,
          sideY,
          pSize,
          theme.accentColor
        );
        sideY += pSize + 12 * fitFactor;
      }

      // Contact section in sidebar
      sideY = drawSectionHeading(
        cvLanguage === 'en' ? 'Contact' : 'İletişim',
        sideInnerX,
        sideY,
        sideInnerW
      );
      contactItems.forEach((c) => {
        sideY = drawWrappedParagraph(c, sideInnerX, sideY, sideInnerW, {
          size: smallFontPx,
          color: theme.textColor,
        });
        sideY += 2.5 * fitFactor;
      });
      sideY += sectionGap;

      sidebarSections.forEach((sec) => {
        sideY = renderSectionAt(sec, sideInnerX, sideY, sideInnerW, false);
      });

      // Main Column
      const mainInnerX = mainX + padPx;
      const mainInnerW = mainW - padPx * 2;
      let mainY = padPx;

      setFont(700, nameFontPx, fontPair.headingFont);
      const nameLines = wrapTextLines(
        ctx,
        personal.fullName || 'Ad Soyad',
        mainInnerW
      );
      nameLines.forEach((line) => {
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(line, mainInnerX, mainY);
        }
        mainY += nameFontPx * 1.16;
      });

      if (personal.title?.trim()) {
        mainY += 2 * fitFactor;
        mainY = drawWrappedParagraph(
          personal.title,
          mainInnerX,
          mainY,
          mainInnerW,
          {
            weight: 600,
            size: titleFontPx,
            color: theme.accentColor,
          }
        );
      }

      mainY += 8 * fitFactor;
      if (!dryRun) {
        ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '28');
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mainInnerX, mainY);
        ctx.lineTo(mainInnerX + mainInnerW, mainY);
        ctx.stroke();
      }
      mainY += 12 * fitFactor;

      mainSections.forEach((sec) => {
        mainY = renderSectionAt(sec, mainInnerX, mainY, mainInnerW, true);
      });

      maxUsedY = Math.max(sideY, mainY) + padPx * 0.5;
    } else if (theme.layout === 'editorial-banner') {
      // LAYOUT 3: EDITORIAL BANNER
      const bannerPadY = padPx * 0.8;
      let bannerY = bannerPadY;
      const photoSize = photoImg ? 72 * fitFactor : 0;
      const headerTextW =
        A4_WIDTH_PX - padPx * 2 - (photoSize ? photoSize + 18 * fitFactor : 0);

      setFont(700, nameFontPx, fontPair.headingFont);
      const nameLines = wrapTextLines(
        ctx,
        personal.fullName || 'Ad Soyad',
        headerTextW
      );
      let tempY = bannerY + nameLines.length * (nameFontPx * 1.16);
      if (personal.title?.trim()) {
        setFont(500, titleFontPx, fontPair.bodyFont);
        const tLines = wrapTextLines(ctx, personal.title, headerTextW);
        tempY += 3 * fitFactor + tLines.length * (titleFontPx * lineHeight);
      }
      if (contactItems.length > 0) {
        setFont(400, smallFontPx, fontPair.bodyFont);
        const cLines = wrapTextLines(
          ctx,
          contactItems.join('  ·  '),
          headerTextW
        );
        tempY += 5 * fitFactor + cLines.length * (smallFontPx * lineHeight);
      }
      const bannerH = Math.max(
        tempY + bannerPadY,
        photoSize ? photoSize + bannerPadY * 2 : 0
      );

      if (!dryRun) {
        ctx.fillStyle = theme.primaryColor;
        ctx.fillRect(0, 0, A4_WIDTH_PX, bannerH);
      }

      setFont(700, nameFontPx, fontPair.headingFont);
      nameLines.forEach((line) => {
        if (!dryRun) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(line, padPx, bannerY);
        }
        bannerY += nameFontPx * 1.16;
      });

      if (personal.title?.trim()) {
        bannerY += 3 * fitFactor;
        bannerY = drawWrappedParagraph(
          personal.title,
          padPx,
          bannerY,
          headerTextW,
          { weight: 500, size: titleFontPx, color: '#F1F5F9' }
        );
      }

      if (contactItems.length > 0) {
        bannerY += 5 * fitFactor;
        bannerY = drawWrappedParagraph(
          contactItems.join('  ·  '),
          padPx,
          bannerY,
          headerTextW,
          { weight: 400, size: smallFontPx, color: '#E2E8F0' }
        );
      }

      if (photoImg) {
        drawProfilePhoto(
          A4_WIDTH_PX - padPx - photoSize,
          (bannerH - photoSize) / 2,
          photoSize,
          '#FFFFFF'
        );
      }

      const bodyTopY = bannerH + padPx * 0.8;
      const gapCols = 20 * fitFactor;
      const totalInnerW = A4_WIDTH_PX - padPx * 2;
      const leftColW = Math.round((totalInnerW - gapCols) * 0.67);
      const rightColW = totalInnerW - gapCols - leftColW;
      const leftColX = padPx;
      const rightColX = padPx + leftColW + gapCols;

      let leftY = bodyTopY;
      mainSections.forEach((sec) => {
        leftY = renderSectionAt(sec, leftColX, leftY, leftColW, true);
      });

      const boxPad = 11 * fitFactor;
      let rightY = bodyTopY + boxPad;
      if (!dryRun) {
        ctx.fillStyle = theme.sidebarBgColor || '#F1F5F9';
        drawRoundedRect(
          ctx,
          rightColX,
          bodyTopY,
          rightColW,
          Math.max(200, A4_HEIGHT_PX - bodyTopY - padPx),
          10
        );
        ctx.fill();
      }
      sidebarSections.forEach((sec) => {
        rightY = renderSectionAt(
          sec,
          rightColX + boxPad,
          rightY,
          rightColW - boxPad * 2,
          false
        );
      });

      maxUsedY = Math.max(leftY, rightY) + padPx * 0.5;
    } else if (theme.layout === 'two-column-grid') {
      // LAYOUT 4: TWO-COLUMN GRID
      let topY = padPx;
      const totalInnerW = A4_WIDTH_PX - padPx * 2;
      const photoSize = photoImg ? 62 * fitFactor : 0;
      const headerLeftW = totalInnerW * 0.6;
      const headerRightW =
        totalInnerW * 0.38 - (photoSize ? photoSize + 12 * fitFactor : 0);

      let leftHeaderY = topY;
      setFont(700, nameFontPx, fontPair.headingFont);
      const nameLines = wrapTextLines(
        ctx,
        personal.fullName || 'Ad Soyad',
        headerLeftW
      );
      nameLines.forEach((line) => {
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(line, padPx, leftHeaderY);
        }
        leftHeaderY += nameFontPx * 1.16;
      });

      if (personal.title?.trim()) {
        leftHeaderY += 2 * fitFactor;
        leftHeaderY = drawWrappedParagraph(
          personal.title,
          padPx,
          leftHeaderY,
          headerLeftW,
          { weight: 600, size: titleFontPx, color: theme.accentColor }
        );
      }

      let rightHeaderY = topY;
      const rightTextRightX =
        A4_WIDTH_PX - padPx - (photoSize ? photoSize + 12 * fitFactor : 0);
      contactItems.slice(0, 5).forEach((c) => {
        setFont(400, smallFontPx, fontPair.bodyFont);
        const lines = wrapTextLines(ctx, c, headerRightW);
        lines.forEach((l) => {
          if (!dryRun) {
            ctx.save();
            ctx.fillStyle = theme.textColor;
            ctx.textAlign = 'right';
            ctx.fillText(l, rightTextRightX, rightHeaderY);
            ctx.restore();
          }
          rightHeaderY += smallFontPx * lineHeight;
        });
      });

      if (photoImg) {
        drawProfilePhoto(
          A4_WIDTH_PX - padPx - photoSize,
          topY,
          photoSize,
          theme.accentColor
        );
      }

      topY =
        Math.max(leftHeaderY, rightHeaderY, topY + photoSize) + 10 * fitFactor;
      if (!dryRun) {
        ctx.strokeStyle = theme.primaryColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padPx, topY);
        ctx.lineTo(A4_WIDTH_PX - padPx, topY);
        ctx.stroke();
      }
      topY += 13 * fitFactor;

      const gapCols = 20 * fitFactor;
      const col1W = Math.round((totalInnerW - gapCols) * 0.65);
      const col2W = totalInnerW - gapCols - col1W;
      let y1 = topY;
      let y2 = topY;

      mainSections.forEach((sec) => {
        y1 = renderSectionAt(sec, padPx, y1, col1W, true);
      });
      sidebarSections.forEach((sec) => {
        y2 = renderSectionAt(sec, padPx + col1W + gapCols, y2, col2W, false);
      });

      maxUsedY = Math.max(y1, y2) + padPx * 0.5;
    } else {
      // LAYOUT 5 & 6: CLASSIC SINGLE & TIMELINE MODERN
      let curY = padPx;
      const totalInnerW = A4_WIDTH_PX - padPx * 2;
      const photoSize = photoImg ? 70 * fitFactor : 0;
      const headerTextW =
        totalInnerW - (photoSize ? photoSize + 16 * fitFactor : 0);

      if (photoImg) {
        drawProfilePhoto(
          A4_WIDTH_PX - padPx - photoSize,
          curY,
          photoSize,
          theme.accentColor
        );
      }

      setFont(700, nameFontPx, fontPair.headingFont);
      const nameLines = wrapTextLines(
        ctx,
        personal.fullName || 'Ad Soyad',
        headerTextW
      );
      nameLines.forEach((line) => {
        if (!dryRun) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillText(line, padPx, curY);
        }
        curY += nameFontPx * 1.16;
      });

      if (personal.title?.trim()) {
        curY += 2 * fitFactor;
        curY = drawWrappedParagraph(personal.title, padPx, curY, headerTextW, {
          weight: 600,
          size: titleFontPx,
          color: theme.accentColor,
        });
      }

      if (contactItems.length > 0) {
        curY += 4 * fitFactor;
        curY = drawWrappedParagraph(
          contactItems.join('  ·  '),
          padPx,
          curY,
          headerTextW,
          { size: smallFontPx, color: theme.textColor }
        );
      }

      curY = Math.max(curY, padPx + photoSize) + 10 * fitFactor;
      if (!dryRun) {
        ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '33');
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padPx, curY);
        ctx.lineTo(A4_WIDTH_PX - padPx, curY);
        ctx.stroke();
      }
      curY += 12 * fitFactor;

      data.sectionOrder.forEach((sec) => {
        curY = renderSectionAt(sec, padPx, curY, totalInnerW, true);
      });

      maxUsedY = curY + padPx * 0.4;
    }

    ctx.restore();
    return maxUsedY;
  };

  // Search for optimal fitFactor (since paginateCVData already split overflowing content, fitFactor stays close to 1.0)
  let fitFactor = 1.0;
  for (let candidate = 1.0; candidate >= 0.72; candidate -= 0.02) {
    const usedHeight = executePass(candidate, true);
    fitFactor = candidate;
    if (usedHeight <= A4_HEIGHT_PX - 12) {
      break;
    }
  }

  // Final high-resolution draw pass
  executePass(fitFactor, false);

  // Draw scannable QR code badge on Page 1 if enabled
  if (qrImg && qrCfg && !isContinuationPage) {
    ctx.save();
    ctx.scale(scaleX, scaleY);
    ctx.imageSmoothingEnabled = false;
    const size = Math.max(44, Math.min(100, qrCfg.sizePx || 64));
    const hasLabel = Boolean(qrCfg.label?.trim());
    const boxPad = 6;
    const labelH = hasLabel ? 13 : 0;
    const boxW = size + boxPad * 2;
    const boxH = size + boxPad * 2 + labelH;
    const pos = qrCfg.position || 'footer-corner';

    let x = A4_WIDTH_PX - boxW - 22;
    let y = A4_HEIGHT_PX - boxH - 22;
    if (pos === 'header-right') {
      x = A4_WIDTH_PX - boxW - 22;
      y = 20;
    } else if (
      pos === 'sidebar-bottom' &&
      (theme.layout === 'sidebar-left' || theme.layout === 'sidebar-right')
    ) {
      const sideW = Math.round(A4_WIDTH_PX * 0.33);
      const sideX = theme.layout === 'sidebar-left' ? 0 : A4_WIDTH_PX - sideW;
      x = sideX + (sideW - boxW) / 2;
      y = A4_HEIGHT_PX - boxH - 24;
    }

    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.strokeStyle = hexWithAlpha(theme.primaryColor, '40');
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x, y, boxW, boxH, 8);
    ctx.stroke();

    ctx.drawImage(qrImg, x + boxPad, y + boxPad, size, size);
    if (hasLabel) {
      ctx.fillStyle = theme.textColor || '#0f172a';
      ctx.font = `600 8px ${fontPair.bodyFont}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(
        qrCfg.label.trim().slice(0, 20),
        x + boxW / 2,
        y + boxPad + size + 3
      );
    }
    ctx.restore();
  }

  return canvas;
}

export interface ExportCVPdfOptions {
  dpi?: number;
}

export interface ExportCVPdfResult {
  cvPages: number;
  totalPages: number;
  mergedAttachmentsCount: number;
  skippedFiles: string[];
  dpi: number;
}

export async function exportCVToPDF(
  data: CVData,
  theme: CVTheme,
  cvLanguage: CVLanguage,
  fileNameBase: string,
  supportingDocs?: SupportingDocumentRecord[],
  options?: ExportCVPdfOptions
): Promise<ExportCVPdfResult> {
  const targetDpi = clampExportDpi(options?.dpi ?? DEFAULT_PDF_EXPORT_DPI);
  const { pages, totalPages } = paginateCVData(data, theme, cvLanguage);

  // Build exact A4 PDF at 300 DPI (2480 x 3508 px) with lossless PNG embedding
  // so text, hairline dividers, icons, and vector shapes stay razor-sharp.
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(fileNameBase || data.personal.fullName || 'CV');
  pdfDoc.setAuthor(data.personal.fullName || '');

  for (let i = 0; i < pages.length; i++) {
    const canvas = await renderCVToHighResCanvas(
      pages[i],
      theme,
      cvLanguage,
      i + 1,
      totalPages,
      targetDpi
    );
    const pngBytes = await canvasToLosslessPngBytes(canvas);
    // Release high-res canvas memory immediately after encoding
    canvas.width = 0;
    canvas.height = 0;

    const pngImage = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: A4_WIDTH_PT,
      height: A4_HEIGHT_PT,
    });
  }

  const cvPdfBytes = await pdfDoc.save();
  const safeName = sanitizeFilename(fileNameBase);

  if (supportingDocs && supportingDocs.length > 0) {
    const cvArrayBuffer = cvPdfBytes.buffer.slice(
      cvPdfBytes.byteOffset,
      cvPdfBytes.byteOffset + cvPdfBytes.byteLength
    ) as ArrayBuffer;
    const merged = await mergeCVWithSupportingPDFs(cvArrayBuffer, supportingDocs);
    const suffix = merged.mergedCount > 0 ? '_Basvuru_Paketi' : '';
    triggerBlobDownload(merged.blob, `${safeName}${suffix}.pdf`);
    return {
      cvPages: totalPages,
      totalPages: merged.totalPages,
      mergedAttachmentsCount: merged.mergedCount,
      skippedFiles: merged.skippedFiles,
      dpi: targetDpi,
    };
  }

  const pdfBlob = new Blob([new Uint8Array(cvPdfBytes)], {
    type: 'application/pdf',
  });
  triggerBlobDownload(pdfBlob, `${safeName}.pdf`);
  return {
    cvPages: totalPages,
    totalPages,
    mergedAttachmentsCount: 0,
    skippedFiles: [],
    dpi: targetDpi,
  };
}

export async function exportCVToPNG(
  data: CVData,
  theme: CVTheme,
  cvLanguage: CVLanguage,
  fileNameBase: string,
  pageIndex = 0,
  dpi = DEFAULT_PDF_EXPORT_DPI
): Promise<void> {
  const targetDpi = clampExportDpi(dpi);
  const { pages, totalPages } = paginateCVData(data, theme, cvLanguage);
  if (pages.length === 0) {
    throw new Error('İndirilecek CV sayfası bulunamadı.');
  }
  const safeIdx = Math.max(0, Math.min(pageIndex, pages.length - 1));
  const canvas = await renderCVToHighResCanvas(
    pages[safeIdx],
    theme,
    cvLanguage,
    safeIdx + 1,
    totalPages,
    targetDpi
  );
  const pngBytes = await canvasToLosslessPngBytes(canvas);
  canvas.width = 0;
  canvas.height = 0;

  const blob = new Blob([new Uint8Array(pngBytes)], { type: 'image/png' });
  const safeName = sanitizeFilename(fileNameBase);
  const suffix = totalPages > 1 ? `_Sayfa_${safeIdx + 1}` : '';
  triggerBlobDownload(blob, `${safeName}${suffix}.png`);
}

export function exportCVToJSON(doc: unknown, fileNameBase: string): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const safeName = sanitizeFilename(fileNameBase, 'cv_yedek');
  triggerBlobDownload(blob, `${safeName}.json`);
}
