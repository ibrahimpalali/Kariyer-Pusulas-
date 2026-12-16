import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  CertificateItem,
  CVData,
  CVLanguage,
  CVTheme,
  PageFitInfo,
  SectionKey,
} from '../types/cv';
import { FONT_PAIRINGS, SECTION_LABELS } from '../data/templates';
import { renderCanvasElementNode } from './CanvasShapeRenderer';
import { CVQRCodeBlock } from './CVQRCodeBlock';
import {
  ArtisticCVLayouts,
  ArtisticRenderOptions,
  getSectionIcon,
} from './ArtisticCVLayouts';

const CV_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface AnimatedSectionProps {
  enableMotion: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const AnimatedSection: React.FC<AnimatedSectionProps> = ({
  enableMotion,
  style,
  children,
}) => {
  if (!enableMotion) {
    return <section style={style}>{children}</section>;
  }
  return (
    <motion.section
      initial={{ opacity: 0.4 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.2,
        ease: CV_EASE,
      }}
      style={style}
    >
      {children}
    </motion.section>
  );
};

interface AnimatedItemProps {
  enableMotion: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const AnimatedItem: React.FC<AnimatedItemProps> = ({
  enableMotion,
  className,
  style,
  children,
}) => {
  if (!enableMotion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0.4 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: 0.18,
        ease: CV_EASE,
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
};

const AnimatedList: React.FC<{
  enableMotion: boolean;
  children: React.ReactNode;
}> = ({ enableMotion, children }) => {
  if (!enableMotion) return <>{children}</>;
  return <AnimatePresence initial={false}>{children}</AnimatePresence>;
};

export const A4_SHEET_WIDTH_PX = 794; // 210mm at 96 DPI
export const A4_SHEET_HEIGHT_PX = 1122; // Strictly <= 297mm (1122.5px) so it never triggers page 2

const MM_TO_PX = 3.7795275591;

export function getActiveOrderedCertificates(
  certificates: CertificateItem[] = []
): CertificateItem[] {
  const included = certificates.filter((c) => c.included !== false);
  const featured = included.filter((c) => c.featured);
  const regular = included.filter((c) => !c.featured);
  return [...featured, ...regular];
}

interface CVPreviewSheetProps {
  data: CVData;
  theme: CVTheme;
  cvLanguage: CVLanguage;
  isThumbnail?: boolean;
  pageNumber?: number;
  totalPages?: number;
  onMeasureFit?: (info: PageFitInfo) => void;
  interactiveCanvas?: boolean;
  canvasScale?: number;
  selectedCanvasElementId?: string | null;
  onSelectCanvasElement?: (id: string) => void;
  onMoveCanvasElement?: (id: string, x: number, y: number) => void;
}

export const CVPreviewSheet: React.FC<CVPreviewSheetProps> = ({
  data,
  theme,
  cvLanguage,
  isThumbnail = false,
  pageNumber = 1,
  totalPages = 1,
  onMeasureFit,
  interactiveCanvas = false,
  canvasScale = 1,
  selectedCanvasElementId = null,
  onSelectCanvasElement,
  onMoveCanvasElement,
}) => {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [fitFactor, setFitFactor] = useState<number>(1);
  const isContinuationPage = pageNumber > 1;
  const enableMotion = !isThumbnail;

  const activeCertificates = getActiveOrderedCertificates(data.certificates);
  const certPlacement = theme.certificatePlacement || 'main-grid';

  // Reset and recompute fitFactor whenever data, theme, or language changes so content stays strictly inside 1 A4 face
  useLayoutEffect(() => {
    setFitFactor(1);
  }, [data, theme, cvLanguage, pageNumber]);

  useLayoutEffect(() => {
    const el = contentRef.current;
    const sheetEl = sheetRef.current;
    if (!el) return;
    const naturalHeight = el.scrollHeight;

    // Measure actual visual bottom of rendered sections/headers/columns for accurate real-time A4 fit
    let measuredContentPx = naturalHeight;
    let maxVisualBottom = 0;
    if (sheetEl) {
      const sheetRect = sheetEl.getBoundingClientRect();
      const scaleRatio =
        sheetRect.width > 0 ? sheetRect.width / A4_SHEET_WIDTH_PX : 1;
      const blocks = el.querySelectorAll('section, header');
      blocks.forEach((b) => {
        const rect = b.getBoundingClientRect();
        if (rect.height <= 0) return;
        const relBottom = (rect.bottom - sheetRect.top) / scaleRatio;
        if (relBottom > maxVisualBottom) maxVisualBottom = relBottom;
      });
      if (maxVisualBottom > 0) {
        const paddedBottom = Math.round(maxVisualBottom + 18);
        measuredContentPx =
          naturalHeight > A4_SHEET_HEIGHT_PX + 1
            ? Math.max(naturalHeight, paddedBottom)
            : paddedBottom;
      }
    }

    const overflowHeight = Math.max(
      naturalHeight,
      maxVisualBottom > 0 ? Math.round(maxVisualBottom + 14) : 0
    );

    if (overflowHeight > A4_SHEET_HEIGHT_PX + 1) {
      const ratio = (A4_SHEET_HEIGHT_PX - 14) / overflowHeight;
      const nextFit = Math.max(
        0.7,
        Math.min(1, Number((fitFactor * ratio).toFixed(3)))
      );
      if (Math.abs(nextFit - fitFactor) > 0.012) {
        setFitFactor(nextFit);
      }
    }

    if (onMeasureFit) {
      const fillPct = Math.min(
        130,
        Math.max(
          12,
          Math.round((measuredContentPx / A4_SHEET_HEIGHT_PX) * 100)
        )
      );
      onMeasureFit({
        pageNumber,
        naturalHeightPx: Math.round(measuredContentPx),
        maxHeightPx: A4_SHEET_HEIGHT_PX,
        fillPercent: fillPct,
        fitFactor,
        isOverflowAdjusted:
          fitFactor < 0.99 || overflowHeight > A4_SHEET_HEIGHT_PX + 1,
      });
    }
  }, [fitFactor, data, theme, cvLanguage, pageNumber, onMeasureFit]);

  const fontPair =
    FONT_PAIRINGS.find((f) => f.id === theme.fontPairing) || FONT_PAIRINGS[0];
  const labels = SECTION_LABELS[cvLanguage];
  const { personal } = data;

  const effectiveScale = theme.fontSizeScale * fitFactor;
  const baseFontSizePx = 10.3 * effectiveScale;
  const headingFontSizePx = 12.1 * effectiveScale;
  const nameFontSizePx = 22.5 * effectiveScale;
  const titleFontSizePx = 11.4 * effectiveScale;
  const padPx = Math.max(20, theme.pagePaddingMm * MM_TO_PX * fitFactor);
  const sectionGapPx = Math.max(8, theme.sectionGapPx * fitFactor);

  const photoShapeClass =
    theme.photoShape === 'circle'
      ? 'rounded-full'
      : theme.photoShape === 'rounded'
      ? 'rounded-xl'
      : 'rounded-none';

  const getSectionHeadingStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      fontFamily: fontPair.headingFont,
      fontSize: `${headingFontSizePx}px`,
      color: theme.primaryColor,
      fontWeight: 700,
      letterSpacing: '0.02em',
      marginBottom: `${5.5 * fitFactor}px`,
      paddingBottom: `${2.5 * fitFactor}px`,
      lineHeight: 1.22,
    };

    if (theme.dividerStyle === 'line') {
      base.borderBottom = `1.5px solid ${theme.primaryColor}33`;
    } else if (theme.dividerStyle === 'thick') {
      base.borderBottom = `2.2px solid ${theme.primaryColor}`;
    } else if (theme.dividerStyle === 'dotted') {
      base.borderBottom = `1.5px dotted ${theme.accentColor}`;
    } else if (theme.dividerStyle === 'boxed') {
      base.backgroundColor = `${theme.primaryColor}14`;
      base.padding = `${3 * fitFactor}px ${7 * fitFactor}px`;
      base.borderRadius = '4px';
    }
    return base;
  };

  const renderLines = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n').filter((l) => l.trim().length > 0);
    return (
      <div className="space-y-0.5 break-words">
        {lines.map((line, idx) => (
          <p key={idx} className="leading-snug whitespace-pre-line break-words">
            {line}
          </p>
        ))}
      </div>
    );
  };

  const renderSectionHeadingNode = (
    key: SectionKey,
    title: string,
    artOptions?: ArtisticRenderOptions
  ) => {
    const dark = Boolean(artOptions?.darkSurface);
    const variant = artOptions?.headingVariant || 'default';

    if (variant === 'icon-badge') {
      return (
        <div
          className="flex items-center gap-2"
          style={{ marginBottom: `${7 * fitFactor}px` }}
        >
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: dark ? '#FFFFFF' : theme.primaryColor,
              color: dark ? theme.primaryColor : '#FFFFFF',
            }}
          >
            {getSectionIcon(key, 'w-2.5 h-2.5')}
          </span>
          <h3
            className="uppercase tracking-[0.08em] font-extrabold"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.96}px`,
              color: dark ? '#FFFFFF' : theme.primaryColor,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'bauhaus-bar') {
      return (
        <div
          className="w-full flex items-center justify-end px-3 py-1"
          style={{
            backgroundColor: theme.accentColor,
            marginBottom: `${8 * fitFactor}px`,
          }}
        >
          <h3
            className="uppercase tracking-[0.14em] font-extrabold"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.92}px`,
              color: theme.primaryColor,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'bauhaus-framed') {
      return (
        <div
          className="w-full text-center py-1.5 px-2"
          style={{
            border: `1.5px solid ${theme.accentColor}`,
            marginBottom: `${8 * fitFactor}px`,
          }}
        >
          <h3
            className="uppercase tracking-[0.14em] font-bold"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.9}px`,
              color: '#FFFFFF',
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'numbered') {
      const idxStr = String(artOptions?.sectionIndex ?? 1).padStart(2, '0');
      return (
        <div
          className="flex items-baseline gap-2.5 pb-1 border-b"
          style={{
            borderColor: `${theme.primaryColor}25`,
            marginBottom: `${7 * fitFactor}px`,
          }}
        >
          <span
            className="font-mono font-extrabold tracking-tight shrink-0"
            style={{
              fontSize: `${headingFontSizePx * 0.95}px`,
              color: theme.accentColor,
            }}
          >
            {idxStr}
          </span>
          <h3
            className="uppercase tracking-[0.09em] font-extrabold"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.98}px`,
              color: theme.primaryColor,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'wave-clean') {
      return (
        <h3
          style={{
            fontFamily: fontPair.headingFont,
            fontSize: `${headingFontSizePx * 1.02}px`,
            color: theme.primaryColor,
            fontWeight: 700,
            marginBottom: `${6.5 * fitFactor}px`,
            paddingBottom: `${3 * fitFactor}px`,
            borderBottom: `1px solid ${theme.primaryColor}26`,
            lineHeight: 1.22,
          }}
        >
          {title}
        </h3>
      );
    }

    if (variant === 'chevron-rule') {
      return (
        <h3
          style={{
            fontFamily: fontPair.headingFont,
            fontSize: `${headingFontSizePx * 1.06}px`,
            color: theme.primaryColor,
            fontWeight: 700,
            marginBottom: `${7 * fitFactor}px`,
            paddingBottom: `${3.5 * fitFactor}px`,
            borderBottom: `1.5px solid ${theme.primaryColor}`,
            lineHeight: 1.22,
          }}
        >
          {title}
        </h3>
      );
    }

    if (variant === 'atelier-serif') {
      return (
        <div
          className="flex items-center gap-2 pb-1 border-b"
          style={{
            borderColor: `${theme.primaryColor}25`,
            marginBottom: `${7 * fitFactor}px`,
          }}
        >
          <span
            className="w-3 h-[2px] shrink-0"
            style={{ backgroundColor: theme.accentColor }}
          />
          <h3
            className="uppercase tracking-[0.14em] font-bold"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.92}px`,
              color: theme.primaryColor,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'duotone-bar') {
      return (
        <div
          className="flex items-center gap-2"
          style={{ marginBottom: `${7 * fitFactor}px` }}
        >
          <span
            className="w-1 h-4 rounded-full shrink-0"
            style={{ backgroundColor: theme.accentColor }}
          />
          <h3
            className="uppercase tracking-[0.08em] font-extrabold"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.96}px`,
              color: theme.primaryColor,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'pill-flush-left') {
      return (
        <div
          className="flex items-center gap-2 py-1.5 pr-4 pl-5 -ml-5 rounded-r-full"
          style={{
            backgroundColor: theme.primaryColor,
            marginBottom: `${8 * fitFactor}px`,
          }}
        >
          <span className="text-white/90 shrink-0">
            {getSectionIcon(key, 'w-3 h-3')}
          </span>
          <h3
            className="tracking-[0.04em] font-bold text-white truncate"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.94}px`,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'pill-flush-right') {
      return (
        <div
          className="flex items-center gap-2 py-1.5 pl-4 pr-5 -mr-5 rounded-l-full"
          style={{
            backgroundColor: theme.primaryColor,
            marginBottom: `${8 * fitFactor}px`,
          }}
        >
          <span className="text-white/90 shrink-0">
            {getSectionIcon(key, 'w-3 h-3')}
          </span>
          <h3
            className="tracking-[0.04em] font-bold text-white truncate"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.94}px`,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'pill-outline') {
      return (
        <div
          className="flex justify-center"
          style={{ marginBottom: `${8 * fitFactor}px` }}
        >
          <div
            className="px-4 py-1 rounded-full text-center"
            style={{
              border: `2px solid ${theme.accentColor}`,
              backgroundColor: '#FFFFFF',
            }}
          >
            <h3
              className="uppercase tracking-[0.08em] font-extrabold"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${headingFontSizePx * 0.88}px`,
                color: theme.primaryColor,
                lineHeight: 1.2,
              }}
            >
              {title}
            </h3>
          </div>
        </div>
      );
    }

    if (variant === 'solid-block') {
      return (
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-[3px]"
          style={{
            backgroundColor: dark ? theme.accentColor : theme.primaryColor,
            marginBottom: `${8 * fitFactor}px`,
          }}
        >
          <span className="text-white/95 shrink-0">
            {getSectionIcon(key, 'w-3 h-3')}
          </span>
          <h3
            className="uppercase tracking-[0.08em] font-extrabold text-white truncate"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.9}px`,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'crescent-left' || variant === 'crescent-right') {
      const isLeft = variant === 'crescent-left';
      const fill = isLeft ? theme.accentColor : theme.primaryColor;
      return (
        <div
          className="relative flex items-center"
          style={{ marginBottom: `${8 * fitFactor}px` }}
        >
          <div
            className={`w-full px-3.5 py-1.5 font-extrabold uppercase tracking-[0.08em] text-white ${
              isLeft
                ? 'rounded-r-full rounded-tl-[18px] rounded-bl-[10px]'
                : 'rounded-l-full rounded-tr-[18px] rounded-br-[10px]'
            }`}
            style={{
              backgroundColor: fill,
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.88}px`,
              lineHeight: 1.2,
              boxShadow: isLeft
                ? `-4px -3px 0 0 ${fill}66`
                : `4px -3px 0 0 ${fill}66`,
            }}
          >
            {title}
          </div>
        </div>
      );
    }

    if (variant === 'editorial-serif') {
      return (
        <div
          className="pb-1.5 border-t pt-2.5"
          style={{
            borderColor: `${theme.textColor}30`,
            marginBottom: `${6 * fitFactor}px`,
          }}
        >
          <h3
            className="font-semibold tracking-[0.01em]"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 1.12}px`,
              color: theme.primaryColor,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'timeline-dot') {
      return (
        <div
          className="relative flex items-center gap-2.5"
          style={{ marginBottom: `${7 * fitFactor}px` }}
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: dark ? theme.accentColor : theme.primaryColor,
              boxShadow: `0 0 0 2px ${dark ? theme.sidebarBgColor : '#FFFFFF'}`,
            }}
          />
          <h3
            className="uppercase tracking-[0.09em] font-extrabold"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.94}px`,
              color: dark ? '#FFFFFF' : theme.primaryColor,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (variant === 'dot-divider') {
      return (
        <div style={{ marginBottom: `${8 * fitFactor}px` }}>
          <h3
            className="uppercase tracking-[0.1em] font-extrabold text-center"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${headingFontSizePx * 0.95}px`,
              color: dark ? theme.accentColor : theme.primaryColor,
              lineHeight: 1.2,
              marginBottom: `${4 * fitFactor}px`,
            }}
          >
            {title}
          </h3>
          <div className="flex items-center gap-0">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: theme.accentColor }}
            />
            <span
              className="h-[2px] flex-1"
              style={{ backgroundColor: theme.accentColor }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: theme.accentColor }}
            />
          </div>
        </div>
      );
    }

    if (variant === 'clean-underline') {
      return (
        <h3
          className="uppercase tracking-[0.09em] font-extrabold"
          style={{
            fontFamily: fontPair.headingFont,
            fontSize: `${headingFontSizePx * 0.96}px`,
            color: dark ? '#FFFFFF' : theme.primaryColor,
            marginBottom: `${7 * fitFactor}px`,
            paddingBottom: `${3 * fitFactor}px`,
            borderBottom: `1.5px solid ${
              dark ? 'rgba(255,255,255,0.28)' : `${theme.textColor}35`
            }`,
            lineHeight: 1.2,
          }}
        >
          {title}
        </h3>
      );
    }

    const headingStyle = getSectionHeadingStyle();
    if (dark) {
      headingStyle.color = '#FFFFFF';
      if (headingStyle.borderBottom) {
        headingStyle.borderBottom = '1px solid rgba(255,255,255,0.25)';
      }
    }
    return <h3 style={headingStyle}>{title}</h3>;
  };

  const renderSkillsContent = (artOptions?: ArtisticRenderOptions) => {
    if (!data.skills || data.skills.length === 0) return null;
    const dark = Boolean(artOptions?.darkSurface);
    const primaryInk = dark ? '#FFFFFF' : theme.primaryColor;
    const bodyInk = dark ? 'rgba(255,255,255,0.88)' : theme.textColor;
    const barFill = dark
      ? theme.accentColor === theme.primaryColor
        ? '#FFFFFF'
        : theme.accentColor
      : theme.accentColor;

    if (artOptions?.forceOutlinedChips) {
      const flatItems = data.skills.flatMap((g) => g.items.filter(Boolean));
      return (
        <div className="flex flex-wrap gap-1.5">
          {flatItems.map((item, idx) => (
            <span
              key={idx}
              className="px-2.5 py-0.5 rounded-full font-medium break-words"
              style={{
                border: `1px solid ${theme.primaryColor}35`,
                color: theme.textColor,
                fontSize: `${baseFontSizePx * 0.88}px`,
                lineHeight: 1.35,
              }}
            >
              {item}
            </span>
          ))}
        </div>
      );
    }

    if (artOptions?.forceDotSkills) {
      const flatItems = data.skills.flatMap((g) => g.items.filter(Boolean)).slice(0, 10);
      return (
        <div className="space-y-1.5">
          {flatItems.map((item, idx) => {
            const filledCount = idx % 3 === 0 ? 5 : idx % 3 === 1 ? 4 : 4;
            return (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 min-w-0"
              >
                <span
                  className="text-[0.9em] font-medium truncate"
                  style={{ color: bodyInk }}
                >
                  {item}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {[1, 2, 3, 4, 5].map((dot) => (
                    <span
                      key={dot}
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor:
                          dot <= filledCount
                            ? theme.primaryColor
                            : `${theme.primaryColor}28`,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <AnimatedList enableMotion={enableMotion}>
          {data.skills.map((group) => (
            <AnimatedItem
              key={group.id}
              enableMotion={enableMotion}
              className="min-w-0"
            >
              {group.category && (
                <div
                  className="font-semibold mb-1 break-words"
                  style={{
                    color: primaryInk,
                    fontSize: `${baseFontSizePx * 0.94}px`,
                  }}
                >
                  {group.category}
                </div>
              )}
            {theme.skillDisplayStyle === 'inline-dots' && (
              <p
                className="break-words leading-snug"
                style={{ color: bodyInk }}
              >
                {group.items.filter(Boolean).join(' · ')}
              </p>
            )}
            {theme.skillDisplayStyle === 'clean-list' && (
              <ul className="space-y-0.5" style={{ color: bodyInk }}>
                {group.items.filter(Boolean).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 min-w-0">
                    <span
                      className="shrink-0"
                      style={{ color: barFill }}
                    >
                      –
                    </span>
                    <span className="break-words min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            )}
            {theme.skillDisplayStyle === 'structured-tags' && (
              <div className="flex flex-wrap gap-1">
                {group.items.filter(Boolean).map((item, idx) => (
                  <span
                    key={idx}
                    className="px-1.5 py-0.5 rounded font-medium break-words"
                    style={{
                      backgroundColor: dark
                        ? 'rgba(255,255,255,0.12)'
                        : `${theme.accentColor}16`,
                      color: dark ? '#FFFFFF' : theme.primaryColor,
                      fontSize: `${baseFontSizePx * 0.88}px`,
                      lineHeight: 1.25,
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
            {theme.skillDisplayStyle === 'grid-bars' && (
              <div
                className={
                  theme.layout === 'art-arch-capsule' && !dark
                    ? 'grid grid-cols-2 gap-x-4 gap-y-1.5'
                    : 'grid grid-cols-1 gap-y-1.5'
                }
              >
                {group.items.filter(Boolean).map((item, idx) => (
                  <div key={idx} className="space-y-0.5 min-w-0">
                    <div
                      className="text-[0.88em] font-medium break-words"
                      style={{ color: bodyInk }}
                    >
                      {item}
                    </div>
                    <div
                      className="h-1.5 w-full rounded-full overflow-hidden"
                      style={{
                        backgroundColor: dark
                          ? 'rgba(255,255,255,0.16)'
                          : '#E2E8F0',
                        border:
                          artOptions?.headingVariant === 'bauhaus-framed'
                            ? `1px solid ${theme.accentColor}88`
                            : undefined,
                      }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${88 - (idx % 3) * 8}%`,
                          backgroundColor: barFill,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            </AnimatedItem>
          ))}
        </AnimatedList>
      </div>
    );
  };

  const renderSection = (
    key: SectionKey,
    isInMainColumn = true,
    artOptions?: ArtisticRenderOptions
  ) => {
    if (!data.visibleSections[key]) return null;
    const dark = Boolean(artOptions?.darkSurface);
    const primaryInk = dark ? '#FFFFFF' : theme.primaryColor;
    const accentInk = dark
      ? theme.accentColor === theme.primaryColor
        ? 'rgba(255,255,255,0.78)'
        : theme.accentColor
      : theme.accentColor;
    const bodyInk = dark ? 'rgba(255,255,255,0.88)' : theme.textColor;
    const mutedInk = dark ? 'rgba(255,255,255,0.68)' : undefined;

    switch (key) {
      case 'summary':
        if (!data.summary?.trim()) return null;
        return (
          <AnimatedSection
            key="summary"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('summary', labels.summary, artOptions)}
            <p
              className="leading-relaxed break-words"
              style={{ color: bodyInk }}
            >
              {data.summary}
            </p>
          </AnimatedSection>
        );

      case 'education':
        if (!data.education || data.education.length === 0) return null;
        return (
          <AnimatedSection
            key="education"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('education', labels.education, artOptions)}
            <div className="space-y-2">
              <AnimatedList enableMotion={enableMotion}>
                {data.education.map((edu) => (
                  <AnimatedItem
                    key={edu.id}
                    enableMotion={enableMotion}
                    className={
                      artOptions?.chevronTimeline
                        ? 'pl-3 border-l relative space-y-0.5 min-w-0'
                        : artOptions?.bauhausSquareMarker
                        ? 'flex items-start gap-2.5 min-w-0'
                        : 'space-y-0.5 min-w-0'
                    }
                    style={
                      artOptions?.chevronTimeline
                        ? { borderColor: `${theme.primaryColor}45` }
                        : undefined
                    }
                  >
                  {artOptions?.chevronTimeline && (
                    <span
                      className="w-2 h-2 rounded-full absolute -left-[4.5px] top-1"
                      style={{ backgroundColor: theme.primaryColor }}
                    />
                  )}
                  {artOptions?.bauhausSquareMarker && (
                    <span
                      className="w-2.5 h-2.5 shrink-0 mt-1"
                      style={{ backgroundColor: theme.accentColor }}
                    />
                  )}
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div
                        className="font-bold min-w-0 break-words"
                        style={{ color: primaryInk }}
                      >
                        {edu.school}
                      </div>
                      <div
                        className="text-[0.88em] opacity-75 shrink-0 tabular-nums"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                      </div>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div
                        className="font-medium min-w-0 break-words"
                        style={{ color: accentInk }}
                      >
                        {[edu.degree, edu.department].filter(Boolean).join(' · ')}
                      </div>
                      {edu.gpa && (
                        <div
                          className="text-[0.88em] font-semibold shrink-0 tabular-nums"
                          style={{ color: bodyInk }}
                        >
                          GPA: {edu.gpa}
                        </div>
                      )}
                    </div>
                    {edu.achievements && (
                      <div
                        className="text-[0.9em] font-medium opacity-90 break-words"
                        style={{ color: bodyInk }}
                      >
                        {cvLanguage === 'en' ? 'Honors: ' : 'Başarılar: '}
                        {edu.achievements}
                      </div>
                    )}
                    {edu.coursework && !dark && (
                      <div
                        className="text-[0.88em] opacity-80 break-words"
                        style={{ color: bodyInk }}
                      >
                        <span className="font-medium">
                          {cvLanguage === 'en'
                            ? 'Relevant Coursework: '
                            : 'İlgili Dersler: '}
                        </span>
                        {edu.coursework}
                      </div>
                    )}
                  </div>
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'experience':
        if (!data.experience || data.experience.length === 0) return null;
        return (
          <AnimatedSection
            key="experience"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('experience', labels.experience, artOptions)}
            <div className="space-y-2.5">
              <AnimatedList enableMotion={enableMotion}>
                {data.experience.map((exp) => (
                  <AnimatedItem
                    key={exp.id}
                    enableMotion={enableMotion}
                    className={
                      theme.layout === 'timeline-modern'
                        ? 'pl-3 border-l border-slate-300 relative space-y-0.5 min-w-0'
                        : artOptions?.bauhausSquareMarker
                        ? 'flex items-start gap-2.5 min-w-0'
                        : 'space-y-0.5 min-w-0'
                    }
                  >
                  {artOptions?.bauhausSquareMarker && (
                    <span
                      className="w-2.5 h-2.5 shrink-0 mt-1"
                      style={{ backgroundColor: theme.accentColor }}
                    />
                  )}
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div
                        className="font-bold min-w-0 break-words"
                        style={{ color: primaryInk }}
                      >
                        {exp.role}
                        {exp.type ? (
                          <span className="font-normal opacity-80">
                            {' '}
                            · {exp.type}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className="text-[0.88em] opacity-75 shrink-0 tabular-nums"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {[exp.startDate, exp.endDate].filter(Boolean).join(' – ')}
                      </div>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 text-[0.93em] min-w-0">
                      <span
                        className="font-semibold min-w-0 break-words"
                        style={{ color: accentInk }}
                      >
                        {exp.company}
                      </span>
                      {exp.location && (
                        <span
                          className="opacity-70 shrink-0"
                          style={mutedInk ? { color: mutedInk } : undefined}
                        >
                          {exp.location}
                        </span>
                      )}
                    </div>
                    <div style={{ color: bodyInk }}>
                      {renderLines(exp.description)}
                    </div>
                  </div>
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'projects':
        if (!data.projects || data.projects.length === 0) return null;
        return (
          <AnimatedSection
            key="projects"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('projects', labels.projects, artOptions)}
            <div className="space-y-2">
              <AnimatedList enableMotion={enableMotion}>
                {data.projects.map((proj) => (
                  <AnimatedItem
                    key={proj.id}
                    enableMotion={enableMotion}
                    className={
                      artOptions?.bauhausSquareMarker
                        ? 'flex items-start gap-2.5 min-w-0'
                        : 'space-y-0.5 min-w-0'
                    }
                  >
                  {artOptions?.bauhausSquareMarker && (
                    <span
                      className="w-2.5 h-2.5 shrink-0 mt-1"
                      style={{ backgroundColor: theme.accentColor }}
                    />
                  )}
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div className="min-w-0 break-words">
                        <span
                          className="font-bold"
                          style={{ color: primaryInk }}
                        >
                          {proj.name}
                        </span>
                        {proj.role && (
                          <span className="opacity-80" style={{ color: bodyInk }}>
                            {' '}
                            · {proj.role}
                          </span>
                        )}
                      </div>
                      <div
                        className="text-[0.88em] opacity-75 shrink-0 tabular-nums"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {proj.date}
                      </div>
                    </div>
                    {(proj.technologies || proj.link) && (
                      <div className="text-[0.9em] flex flex-wrap items-center gap-x-2 min-w-0 break-words">
                        {proj.technologies && (
                          <span
                            className="font-medium break-words"
                            style={{ color: accentInk }}
                          >
                            {proj.technologies}
                          </span>
                        )}
                        {proj.technologies && proj.link && <span>·</span>}
                        {proj.link && (
                          <span className="underline opacity-80 break-all">
                            {proj.link}
                          </span>
                        )}
                      </div>
                    )}
                    <div style={{ color: bodyInk }}>
                      {renderLines(proj.description)}
                    </div>
                  </div>
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'skills':
        if (!data.skills || data.skills.length === 0) return null;
        return (
          <AnimatedSection
            key="skills"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('skills', labels.skills, artOptions)}
            {renderSkillsContent(artOptions)}
          </AnimatedSection>
        );

      case 'languages':
        if (!data.languages || data.languages.length === 0) return null;
        return (
          <AnimatedSection
            key="languages"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('languages', labels.languages, artOptions)}
            <div className="space-y-1.5">
              <AnimatedList enableMotion={enableMotion}>
                {data.languages.map((lang) => {
                  const score = lang.levelScore ?? 3;
                  const displayMode = theme.languageDisplayStyle || 'bar';
                  return (
                    <AnimatedItem
                      key={lang.id}
                      enableMotion={enableMotion}
                      className="space-y-1 min-w-0"
                    >
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <span
                        className="font-semibold min-w-0 break-words"
                        style={{ color: primaryInk }}
                      >
                        {lang.language}
                      </span>
                      <span
                        className="opacity-80 text-[0.88em] shrink-0"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {lang.proficiency}
                      </span>
                    </div>
                    {displayMode === 'bar' && (
                      <div
                        className="h-1.5 w-full rounded-full overflow-hidden"
                        style={{
                          backgroundColor: dark
                            ? 'rgba(255,255,255,0.18)'
                            : '#E2E8F0',
                        }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(20, score * 20))}%`,
                            backgroundColor: dark ? '#FFFFFF' : theme.accentColor,
                          }}
                        />
                      </div>
                    )}
                    {displayMode === 'dots' && (
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <span
                            key={dot}
                            className="h-1.5 flex-1 rounded-full"
                            style={{
                              backgroundColor:
                                dot <= score
                                  ? dark
                                    ? '#FFFFFF'
                                    : theme.accentColor
                                  : dark
                                  ? 'rgba(255,255,255,0.22)'
                                  : '#cbd5e1',
                            }}
                          />
                        ))}
                      </div>
                    )}
                    </AnimatedItem>
                  );
                })}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'certificates': {
        if (activeCertificates.length === 0) return null;
        const useTwoColGrid =
          isInMainColumn &&
          (certPlacement === 'main-grid' || activeCertificates.length >= 5);

        return (
          <AnimatedSection
            key="certificates"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode(
              'certificates',
              labels.certificates,
              artOptions
            )}
            <div
              className={
                useTwoColGrid
                  ? 'grid grid-cols-2 gap-x-3.5 gap-y-1.5'
                  : 'space-y-1.5'
              }
            >
              <AnimatedList enableMotion={enableMotion}>
                {activeCertificates.map((cert) => (
                  <AnimatedItem
                    key={cert.id}
                    enableMotion={enableMotion}
                    className="min-w-0 rounded"
                    style={
                      cert.featured
                        ? {
                            borderLeft: `2.5px solid ${accentInk}`,
                            paddingLeft: `${5 * fitFactor}px`,
                            backgroundColor: dark
                              ? 'rgba(255,255,255,0.08)'
                              : `${theme.accentColor}0A`,
                          }
                        : undefined
                    }
                  >
                  <div className="flex items-baseline justify-between gap-1.5 min-w-0">
                    <div
                      className="font-semibold min-w-0 break-words leading-tight"
                      style={{ color: primaryInk }}
                    >
                      {cert.name}
                    </div>
                    {cert.date && (
                      <span
                        className="text-[0.86em] opacity-75 shrink-0 tabular-nums"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {cert.date}
                      </span>
                    )}
                  </div>

                  {cert.issuer && (
                    <div
                      className="text-[0.88em] font-medium break-words leading-tight"
                      style={{ color: accentInk }}
                    >
                      {cert.issuer}
                    </div>
                  )}
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );
      }

      case 'activities':
        if (!data.activities || data.activities.length === 0) return null;
        return (
          <AnimatedSection
            key="activities"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('activities', labels.activities, artOptions)}
            <div className="space-y-2">
              <AnimatedList enableMotion={enableMotion}>
                {data.activities.map((act) => (
                  <AnimatedItem
                    key={act.id}
                    enableMotion={enableMotion}
                    className="space-y-0.5 min-w-0"
                  >
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div className="min-w-0 break-words">
                        <span
                          className="font-bold"
                          style={{ color: primaryInk }}
                        >
                          {act.role}
                        </span>
                        {act.organization && (
                          <span
                            className="font-medium"
                            style={{ color: accentInk }}
                          >
                            {' '}
                            · {act.organization}
                          </span>
                        )}
                      </div>
                      <div
                        className="text-[0.88em] opacity-75 shrink-0 tabular-nums"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {act.date}
                      </div>
                    </div>
                    <div style={{ color: bodyInk }}>
                      {renderLines(act.description)}
                    </div>
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'awards':
        if (!data.awards || data.awards.length === 0) return null;
        return (
          <AnimatedSection
            key="awards"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('awards', labels.awards, artOptions)}
            <div className="space-y-2">
              <AnimatedList enableMotion={enableMotion}>
                {data.awards.map((aw) => (
                  <AnimatedItem
                    key={aw.id}
                    enableMotion={enableMotion}
                    className="space-y-0.5 min-w-0"
                  >
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div className="min-w-0 break-words">
                        <span
                          className="font-bold"
                          style={{ color: primaryInk }}
                        >
                          {aw.title}
                        </span>
                        {aw.issuer && (
                          <span
                            className="font-medium"
                            style={{ color: accentInk }}
                          >
                            {' '}
                            · {aw.issuer}
                          </span>
                        )}
                      </div>
                      <div
                        className="text-[0.88em] opacity-75 shrink-0 tabular-nums"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {aw.date}
                      </div>
                    </div>
                    {aw.description?.trim() && (
                      <div style={{ color: bodyInk }}>
                        {renderLines(aw.description)}
                      </div>
                    )}
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'publications':
        if (!data.publications || data.publications.length === 0) return null;
        return (
          <AnimatedSection
            key="publications"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('publications', labels.publications, artOptions)}
            <div className="space-y-2">
              <AnimatedList enableMotion={enableMotion}>
                {data.publications.map((pub) => (
                  <AnimatedItem
                    key={pub.id}
                    enableMotion={enableMotion}
                    className="space-y-0.5 min-w-0"
                  >
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div className="min-w-0 break-words">
                        <span
                          className="font-bold"
                          style={{ color: primaryInk }}
                        >
                          {pub.title}
                        </span>
                        {pub.publisher && (
                          <span
                            className="font-medium"
                            style={{ color: accentInk }}
                          >
                            {' '}
                            · {pub.publisher}
                          </span>
                        )}
                      </div>
                      <div
                        className="text-[0.88em] opacity-75 shrink-0 tabular-nums"
                        style={mutedInk ? { color: mutedInk } : undefined}
                      >
                        {pub.date}
                      </div>
                    </div>
                    {pub.link?.trim() && (
                      <div
                        className="text-[0.86em] opacity-80 break-all"
                        style={{ color: accentInk }}
                      >
                        {pub.link}
                      </div>
                    )}
                    {pub.description?.trim() && (
                      <div style={{ color: bodyInk }}>
                        {renderLines(pub.description)}
                      </div>
                    )}
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'customSections':
        if (!data.customSections || data.customSections.length === 0) return null;
        return (
          <AnimatedSection
            key="customSections"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('customSections', labels.customSections, artOptions)}
            <div className="space-y-2">
              <AnimatedList enableMotion={enableMotion}>
                {data.customSections.map((cs) => (
                  <AnimatedItem
                    key={cs.id}
                    enableMotion={enableMotion}
                    className="space-y-0.5 min-w-0"
                  >
                    <div className="flex items-baseline justify-between gap-2 min-w-0">
                      <div className="min-w-0 break-words">
                        <span
                          className="font-bold"
                          style={{ color: primaryInk }}
                        >
                          {cs.heading}
                        </span>
                        {cs.subtitle && (
                          <span
                            className="font-medium"
                            style={{ color: accentInk }}
                          >
                            {' '}
                            · {cs.subtitle}
                          </span>
                        )}
                      </div>
                      {cs.date && (
                        <div
                          className="text-[0.88em] opacity-75 shrink-0 tabular-nums"
                          style={mutedInk ? { color: mutedInk } : undefined}
                        >
                          {cs.date}
                        </div>
                      )}
                    </div>
                    {cs.description?.trim() && (
                      <div style={{ color: bodyInk }}>
                        {renderLines(cs.description)}
                      </div>
                    )}
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      case 'references':
        if (!data.references || data.references.length === 0) return null;
        return (
          <AnimatedSection
            key="references"
            enableMotion={enableMotion}
            style={{ marginBottom: `${sectionGapPx}px` }}
          >
            {renderSectionHeadingNode('references', labels.references, artOptions)}
            <div
              className={
                isInMainColumn && data.references.length > 1
                  ? 'grid grid-cols-2 gap-3'
                  : 'space-y-2'
              }
            >
              <AnimatedList enableMotion={enableMotion}>
                {data.references.map((refItem) => (
                  <AnimatedItem
                    key={refItem.id}
                    enableMotion={enableMotion}
                    className="space-y-0.5 min-w-0"
                  >
                    <div
                      className="font-bold break-words"
                      style={{ color: primaryInk }}
                    >
                      {refItem.name}
                    </div>
                    <div
                      className="text-[0.92em] font-medium break-words"
                      style={{ color: accentInk }}
                    >
                      {[refItem.title, refItem.organization].filter(Boolean).join(' · ')}
                    </div>
                    <div
                      className="text-[0.88em] opacity-80 break-words"
                      style={mutedInk ? { color: mutedInk } : { color: bodyInk }}
                    >
                      {[refItem.contact, refItem.relation].filter(Boolean).join(' · ')}
                    </div>
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </div>
          </AnimatedSection>
        );

      default:
        return null;
    }
  };

  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.github,
    personal.website,
  ].filter((item): item is string => Boolean(item && item.trim().length > 0));

  const renderPhoto = (sizePx = 76) => {
    if (!personal.showPhoto || !personal.photoUrl) return null;
    const scaledSize = Math.round(sizePx * fitFactor);
    return (
      <img
        src={personal.photoUrl}
        alt={personal.fullName}
        referrerPolicy="no-referrer"
        style={{
          width: `${scaledSize}px`,
          height: `${scaledSize}px`,
          borderColor: theme.accentColor,
        }}
        className={`object-cover shrink-0 border-2 ${photoShapeClass}`}
      />
    );
  };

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

  const canvasEls = !isContinuationPage ? theme.canvasElements || [] : [];
  const backCanvasEls = canvasEls.filter((el) => el.layer !== 'front');
  const frontCanvasEls = canvasEls.filter((el) => el.layer === 'front');

  const qrConfig = !isContinuationPage ? theme.qrCode : undefined;
  const hasActiveQR = Boolean(qrConfig?.enabled && qrConfig?.url?.trim());
  const qrPos = qrConfig?.position || 'footer-corner';

  const activeDragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      activeDragCleanupRef.current?.();
      activeDragCleanupRef.current = null;
    };
  }, []);

  const handleElementPointerDown = (
    e: React.PointerEvent,
    elId: string,
    startX: number,
    startY: number
  ) => {
    if (!interactiveCanvas) return;
    e.stopPropagation();
    e.preventDefault();
    onSelectCanvasElement?.(elId);

    activeDragCleanupRef.current?.();

    const originClientX = e.clientX;
    const originClientY = e.clientY;
    const scale = canvasScale > 0 ? canvasScale : 1;

    const onMove = (moveEvent: PointerEvent) => {
      const dx = (moveEvent.clientX - originClientX) / scale;
      const dy = (moveEvent.clientY - originClientY) / scale;
      onMoveCanvasElement?.(
        elId,
        Math.round(startX + dx),
        Math.round(startY + dy)
      );
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (activeDragCleanupRef.current === cleanup) {
        activeDragCleanupRef.current = null;
      }
    };

    const onUp = () => {
      cleanup();
    };

    activeDragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const templateTransitionKey = `${theme.layout}-${theme.headerStyle}-${theme.fontPairing}-${theme.primaryColor}-${pageNumber}`;

  const sheetNode = (
    <div
      ref={sheetRef}
      className={`cv-a4-sheet relative mx-auto overflow-hidden box-border ${
        isThumbnail && !interactiveCanvas
          ? 'pointer-events-none select-none'
          : 'shadow-2xl ring-1 ring-slate-300/90 dark:ring-white/15'
      }`}
      style={{
        width: `${A4_SHEET_WIDTH_PX}px`,
        height: `${A4_SHEET_HEIGHT_PX}px`,
        minWidth: `${A4_SHEET_WIDTH_PX}px`,
        maxWidth: `${A4_SHEET_WIDTH_PX}px`,
        minHeight: `${A4_SHEET_HEIGHT_PX}px`,
        maxHeight: `${A4_SHEET_HEIGHT_PX}px`,
        backgroundColor: theme.paperBgColor || '#FFFFFF',
        color: theme.textColor,
        fontFamily: fontPair.bodyFont,
        fontSize: `${baseFontSizePx}px`,
        lineHeight: theme.lineHeightScale,
        transition: enableMotion
          ? 'background-color 240ms ease, color 200ms ease'
          : undefined,
      }}
    >
      {/* Back-layer Studio Shapes & Decorative Text */}
      {backCanvasEls.map((el) =>
        renderCanvasElementNode(el, {
          interactive: interactiveCanvas,
          isSelected: interactiveCanvas && selectedCanvasElementId === el.id,
          onPointerDown: (e) => handleElementPointerDown(e, el.id, el.x, el.y),
          onClick: (e) => {
            if (!interactiveCanvas) return;
            e.stopPropagation();
            onSelectCanvasElement?.(el.id);
          },
        })
      )}

      <div
        ref={contentRef}
        className={`w-full h-full relative z-10 ${
          interactiveCanvas ? 'pointer-events-none' : ''
        }`}
      >
        {(() => {
          const layoutTree = (
            <>
              {/* CONTINUATION PAGE (SAYFA 2+) */}
              {isContinuationPage ? (
          <div style={{ padding: `${padPx}px` }} className="h-full flex flex-col justify-between">
            <div>
              <header
                className="flex items-center justify-between gap-4 pb-3 mb-4 border-b-2 min-w-0"
                style={{ borderColor: `${theme.primaryColor}40` }}
              >
                <div className="min-w-0">
                  <h2
                    className="font-bold break-words"
                    style={{
                      fontFamily: fontPair.headingFont,
                      fontSize: `${headingFontSizePx * 1.25}px`,
                      color: theme.primaryColor,
                    }}
                  >
                    {personal.fullName || 'Ad Soyad'}
                    <span
                      className="font-medium ml-2"
                      style={{
                        color: theme.accentColor,
                        fontSize: `${baseFontSizePx}px`,
                      }}
                    >
                      ·{' '}
                      {cvLanguage === 'en'
                        ? 'CV Continuation Sheet'
                        : 'CV Devam Sayfası'}
                    </span>
                  </h2>
                </div>
                <span className="text-[0.9em] font-mono font-semibold opacity-75 shrink-0 tabular-nums">
                  {cvLanguage === 'en'
                    ? `Page ${pageNumber} / ${totalPages}`
                    : `Sayfa ${pageNumber} / ${totalPages}`}
                </span>
              </header>

              <div className="min-w-0">
                {data.sectionOrder.map((sec) => renderSection(sec, true))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* ARTISTIC ARCHITECTURAL LAYOUTS (8 BESPOKE DESIGNS) */}
            {theme.layout.startsWith('art-') && (
              <ArtisticCVLayouts
                data={data}
                theme={theme}
                cvLanguage={cvLanguage}
                fitFactor={fitFactor}
                headingFontSizePx={headingFontSizePx}
                nameFontSizePx={nameFontSizePx}
                titleFontSizePx={titleFontSizePx}
                padPx={padPx}
                sectionGapPx={sectionGapPx}
                contactItems={contactItems}
                renderSection={renderSection}
              />
            )}

            {/* LAYOUT 1 & 2: SIDEBAR LEFT / SIDEBAR RIGHT */}
            {(theme.layout === 'sidebar-left' ||
              theme.layout === 'sidebar-right') && (
              <div
                className={`flex h-full min-h-[1122px] ${
                  theme.layout === 'sidebar-right'
                    ? 'flex-row-reverse'
                    : 'flex-row'
                }`}
              >
                <aside
                  className="w-[33%] shrink-0 h-full min-w-0"
                  style={{
                    backgroundColor: theme.sidebarBgColor,
                    padding: `${padPx}px ${padPx * 0.8}px`,
                  }}
                >
                  {personal.showPhoto && personal.photoUrl && (
                    <div className="mb-3 flex justify-center">
                      {renderPhoto(84)}
                    </div>
                  )}

                  <div style={{ marginBottom: `${sectionGapPx}px` }}>
                    <h3 style={getSectionHeadingStyle()}>
                      {cvLanguage === 'en' ? 'Contact' : 'İletişim'}
                    </h3>
                    <div className="space-y-1 break-words text-[0.92em]">
                      {contactItems.map((c, idx) => (
                        <div key={idx} className="leading-snug break-all">
                          {c}
                        </div>
                      ))}
                    </div>
                  </div>

                  {sidebarSections.map((sec) => renderSection(sec, false))}

                  {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
                    <div className="mt-4 pt-3 border-t border-slate-300/40 flex justify-center">
                      <CVQRCodeBlock
                        config={qrConfig}
                        primaryColor={theme.primaryColor}
                        textColor={theme.textColor}
                        compact
                      />
                    </div>
                  )}
                </aside>

                <main
                  className="w-[67%] flex-1 h-full min-w-0"
                  style={{
                    padding: `${padPx}px`,
                  }}
                >
                  <header
                    className="mb-3.5 pb-2.5 border-b min-w-0 flex items-start justify-between gap-3"
                    style={{ borderColor: `${theme.primaryColor}25` }}
                  >
                    <div className="min-w-0 flex-1">
                      <h1
                        className="break-words"
                        style={{
                          fontFamily: fontPair.headingFont,
                          fontSize: `${nameFontSizePx}px`,
                          color: theme.primaryColor,
                          fontWeight: 700,
                          lineHeight: 1.15,
                        }}
                      >
                        {personal.fullName || 'Ad Soyad'}
                      </h1>
                      {personal.title && (
                        <p
                          className="mt-1 font-medium break-words"
                          style={{
                            fontSize: `${titleFontSizePx}px`,
                            color: theme.accentColor,
                          }}
                        >
                          {personal.title}
                        </p>
                      )}
                    </div>
                    {hasActiveQR && qrConfig && qrPos === 'header-right' && (
                      <CVQRCodeBlock
                        config={qrConfig}
                        primaryColor={theme.primaryColor}
                        textColor={theme.textColor}
                        compact
                      />
                    )}
                  </header>

                  {mainSections.map((sec) => renderSection(sec, true))}
                </main>
              </div>
            )}

            {/* LAYOUT 3: EDITORIAL BANNER */}
            {theme.layout === 'editorial-banner' && (
              <div className="h-full flex flex-col">
                <header
                  className="flex items-center justify-between gap-5 shrink-0"
                  style={{
                    backgroundColor: theme.primaryColor,
                    color: '#FFFFFF',
                    padding: `${padPx * 0.8}px ${padPx}px`,
                  }}
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <h1
                      className="break-words"
                      style={{
                        fontFamily: fontPair.headingFont,
                        fontSize: `${nameFontSizePx}px`,
                        fontWeight: 700,
                        lineHeight: 1.15,
                      }}
                    >
                      {personal.fullName || 'Ad Soyad'}
                    </h1>
                    {personal.title && (
                      <p
                        className="font-medium opacity-90 break-words"
                        style={{ fontSize: `${titleFontSizePx}px` }}
                      >
                        {personal.title}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[0.9em] opacity-85 pt-0.5">
                      {contactItems.map((item, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && <span>·</span>}
                          <span className="break-all">{item}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {renderPhoto(72)}
                    {hasActiveQR && qrConfig && qrPos === 'header-right' && (
                      <CVQRCodeBlock
                        config={qrConfig}
                        primaryColor={theme.primaryColor}
                        textColor={theme.primaryColor}
                        compact
                        onDarkBackground
                      />
                    )}
                  </div>
                </header>

                <div
                  className="grid grid-cols-12 gap-5 flex-1 min-h-0"
                  style={{ padding: `${padPx * 0.85}px ${padPx}px` }}
                >
                  <div className="col-span-8 min-w-0">
                    {mainSections.map((sec) => renderSection(sec, true))}
                  </div>
                  <div
                    className="col-span-4 rounded-xl p-3.5 min-w-0"
                    style={{ backgroundColor: theme.sidebarBgColor }}
                  >
                    {sidebarSections.map((sec) => renderSection(sec, false))}
                    {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
                      <div className="mt-4 pt-3 border-t border-slate-300/40 flex justify-center">
                        <CVQRCodeBlock
                          config={qrConfig}
                          primaryColor={theme.primaryColor}
                          textColor={theme.textColor}
                          compact
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* LAYOUT 4: TWO-COLUMN GRID */}
            {theme.layout === 'two-column-grid' && (
              <div style={{ padding: `${padPx}px` }} className="h-full">
                <header
                  className="flex items-center justify-between gap-4 pb-3 mb-3.5 border-b-2 min-w-0"
                  style={{ borderColor: theme.primaryColor }}
                >
                  <div className="min-w-0 flex-1">
                    <h1
                      className="break-words"
                      style={{
                        fontFamily: fontPair.headingFont,
                        fontSize: `${nameFontSizePx}px`,
                        color: theme.primaryColor,
                        fontWeight: 700,
                        lineHeight: 1.15,
                      }}
                    >
                      {personal.fullName || 'Ad Soyad'}
                    </h1>
                    {personal.title && (
                      <p
                        className="mt-1 font-medium break-words"
                        style={{
                          fontSize: `${titleFontSizePx}px`,
                          color: theme.accentColor,
                        }}
                      >
                        {personal.title}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3.5 shrink-0">
                    <div className="text-right text-[0.9em] space-y-0.5 max-w-[230px] break-all">
                      {contactItems.slice(0, 5).map((c, idx) => (
                        <div key={idx}>{c}</div>
                      ))}
                    </div>
                    {renderPhoto(62)}
                    {hasActiveQR && qrConfig && qrPos === 'header-right' && (
                      <CVQRCodeBlock
                        config={qrConfig}
                        primaryColor={theme.primaryColor}
                        textColor={theme.textColor}
                        compact
                      />
                    )}
                  </div>
                </header>

                <div className="grid grid-cols-12 gap-5">
                  <div className="col-span-8 min-w-0">
                    {mainSections.map((sec) => renderSection(sec, true))}
                  </div>
                  <div className="col-span-4 min-w-0">
                    {sidebarSections.map((sec) => renderSection(sec, false))}
                    {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
                      <div className="mt-4 pt-3 border-t border-slate-300/40 flex justify-center">
                        <CVQRCodeBlock
                          config={qrConfig}
                          primaryColor={theme.primaryColor}
                          textColor={theme.textColor}
                          compact
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* LAYOUT 5 & 6: CLASSIC SINGLE & TIMELINE MODERN */}
            {(theme.layout === 'classic-single' ||
              theme.layout === 'timeline-modern') && (
              <div style={{ padding: `${padPx}px` }} className="h-full">
                <header
                  className={`pb-3 mb-3.5 border-b min-w-0 ${
                    theme.headerStyle === 'centered'
                      ? 'text-center flex flex-col items-center'
                      : 'flex items-center justify-between gap-4'
                  }`}
                  style={{ borderColor: `${theme.primaryColor}33` }}
                >
                  <div className="min-w-0 flex-1">
                    <h1
                      className="break-words"
                      style={{
                        fontFamily: fontPair.headingFont,
                        fontSize: `${nameFontSizePx}px`,
                        color: theme.primaryColor,
                        fontWeight: 700,
                        lineHeight: 1.15,
                      }}
                    >
                      {personal.fullName || 'Ad Soyad'}
                    </h1>
                    {personal.title && (
                      <p
                        className="mt-1 font-medium break-words"
                        style={{
                          fontSize: `${titleFontSizePx}px`,
                          color: theme.accentColor,
                        }}
                      >
                        {personal.title}
                      </p>
                    )}
                    <div
                      className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.9em] opacity-85 ${
                        theme.headerStyle === 'centered' ? 'justify-center' : ''
                      }`}
                    >
                      {contactItems.map((item, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && <span>·</span>}
                          <span className="break-all">{item}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {renderPhoto(70)}
                    {hasActiveQR && qrConfig && qrPos === 'header-right' && (
                      <CVQRCodeBlock
                        config={qrConfig}
                        primaryColor={theme.primaryColor}
                        textColor={theme.textColor}
                        compact
                      />
                    )}
                  </div>
                </header>

                <div className="min-w-0">
                  {data.sectionOrder.map((sec) => renderSection(sec, true))}
                </div>
              </div>
            )}
          </>
        )}
            </>
          );

          if (!enableMotion) return layoutTree;

          return (
            <motion.div
              key={templateTransitionKey}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.22, ease: CV_EASE }}
              className="w-full h-full"
            >
              {layoutTree}
            </motion.div>
          );
        })()}
      </div>

      {/* Front-layer Studio Shapes, Badges & Headings */}
      {frontCanvasEls.map((el) =>
        renderCanvasElementNode(el, {
          interactive: interactiveCanvas,
          isSelected: interactiveCanvas && selectedCanvasElementId === el.id,
          onPointerDown: (e) => handleElementPointerDown(e, el.id, el.x, el.y),
          onClick: (e) => {
            if (!interactiveCanvas) return;
            e.stopPropagation();
            onSelectCanvasElement?.(el.id);
          },
        })
      )}

      {/* Floating Footer-Corner QR Code (or fallback when sidebar-bottom is chosen on single-column layouts) */}
      <AnimatePresence>
        {hasActiveQR &&
          qrConfig &&
          (qrPos === 'footer-corner' ||
            (qrPos === 'sidebar-bottom' &&
              (theme.layout === 'classic-single' ||
                theme.layout === 'timeline-modern'))) && (
            <motion.div
              key="floating-qr"
              initial={enableMotion ? { opacity: 0, scale: 0.92 } : false}
              animate={{ opacity: 1, scale: 1 }}
              exit={enableMotion ? { opacity: 0, scale: 0.92 } : undefined}
              transition={{ duration: 0.2, ease: CV_EASE }}
              className="absolute bottom-5 right-5 z-25"
            >
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
              />
            </motion.div>
          )}
      </AnimatePresence>

      {totalPages > 1 && (
        <div
          className="absolute bottom-2.5 right-4 text-[9px] font-mono opacity-60 pointer-events-none z-30"
          style={{ color: theme.textColor }}
        >
          {cvLanguage === 'en'
            ? `Page ${pageNumber} / ${totalPages}`
            : `Sayfa ${pageNumber} / ${totalPages}`}
        </div>
      )}
    </div>
  );

  if (!enableMotion) return sheetNode;

  return <MotionConfig reducedMotion="user">{sheetNode}</MotionConfig>;
};
