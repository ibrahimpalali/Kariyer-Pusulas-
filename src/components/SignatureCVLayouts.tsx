import React from 'react';
import {
  Code2,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  CVData,
  CVLanguage,
  CVTheme,
  SectionKey,
} from '../types/cv';
import { FONT_PAIRINGS } from '../data/templates';
import { CVQRCodeBlock } from './CVQRCodeBlock';
import type { ArtisticRenderOptions } from './ArtisticCVLayouts';

export interface SignatureCVLayoutsProps {
  data: CVData;
  theme: CVTheme;
  cvLanguage: CVLanguage;
  fitFactor: number;
  headingFontSizePx: number;
  nameFontSizePx: number;
  titleFontSizePx: number;
  padPx: number;
  sectionGapPx: number;
  contactItems: string[];
  renderSection: (
    key: SectionKey,
    isInMainColumn?: boolean,
    artOptions?: ArtisticRenderOptions
  ) => React.ReactNode;
}

export const SIGNATURE_LAYOUT_IDS = new Set([
  'art-blush-curve',
  'art-diagonal-hex',
  'art-ribbon-arrow',
  'art-pill-timeline',
  'art-crescent-ribbon',
  'art-pill-outline',
  'art-olive-wedge',
  'art-teal-arches',
  'art-editorial-masthead',
  'art-organic-blobs',
  'art-corner-wave',
  'art-dual-timeline',
  'art-executive-strip',
  'art-floating-banner',
]);

function getInitials(fullName: string): string {
  const parts = (fullName || 'CV').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const SignatureCVLayouts: React.FC<SignatureCVLayoutsProps> = ({
  data,
  theme,
  cvLanguage,
  fitFactor,
  headingFontSizePx,
  nameFontSizePx,
  titleFontSizePx,
  padPx,
  renderSection,
}) => {
  const fontPair =
    FONT_PAIRINGS.find((f) => f.id === theme.fontPairing) || FONT_PAIRINGS[0];
  const { personal } = data;
  const qrConfig = theme.qrCode;
  const hasActiveQR = Boolean(qrConfig?.enabled && qrConfig?.url?.trim());
  const qrPos = qrConfig?.position || 'footer-corner';

  const getSectionsExcluding = (excluded: SectionKey[]) =>
    data.sectionOrder.filter((k) => !excluded.includes(k));
  const getSectionsIncluding = (included: SectionKey[]) =>
    data.sectionOrder.filter((k) => included.includes(k));

  const getContactEntries = () => {
    const entries: { icon: React.ReactNode; value: string }[] = [];
    if (personal.phone?.trim()) {
      entries.push({ icon: <Phone className="w-2.5 h-2.5" />, value: personal.phone });
    }
    if (personal.email?.trim()) {
      entries.push({ icon: <Mail className="w-2.5 h-2.5" />, value: personal.email });
    }
    if (personal.location?.trim()) {
      entries.push({ icon: <MapPin className="w-2.5 h-2.5" />, value: personal.location });
    }
    const webVal = personal.website || personal.linkedin || personal.github;
    if (webVal?.trim()) {
      entries.push({ icon: <Globe className="w-2.5 h-2.5" />, value: webVal });
    }
    if (personal.linkedin?.trim() && personal.website?.trim()) {
      entries.push({ icon: <Globe className="w-2.5 h-2.5" />, value: personal.linkedin });
    }
    if (personal.github?.trim() && personal.github !== webVal) {
      entries.push({ icon: <Code2 className="w-2.5 h-2.5" />, value: personal.github });
    }
    return entries;
  };

  const renderContactRows = (
    darkSurface: boolean,
    iconBgColor: string,
    iconFgColor: string
  ) => {
    const entries = getContactEntries();
    return (
      <div className="space-y-1.5">
        {entries.map((entry, idx) => (
          <div key={idx} className="flex items-start gap-2 min-w-0">
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ backgroundColor: iconBgColor, color: iconFgColor }}
            >
              {entry.icon}
            </span>
            <span
              className="text-[0.88em] leading-snug break-all min-w-0"
              style={{ color: darkSurface ? '#F1F5F9' : theme.textColor }}
            >
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const renderPortrait = (
    sizePx: number,
    options?: {
      borderColor?: string;
      borderWidth?: number;
      shape?: 'circle' | 'rounded' | 'square' | 'hex' | 'arch-down';
      bgFallback?: string;
      textFallback?: string;
      heightPx?: number;
      className?: string;
    }
  ) => {
    const w = Math.round(sizePx * fitFactor);
    const h = Math.round((options?.heightPx ?? sizePx) * fitFactor);
    const shape = options?.shape ?? 'circle';

    if (shape === 'hex') {
      return (
        <div
          style={{
            width: `${w}px`,
            height: `${h}px`,
            clipPath: 'polygon(50% 0%, 96% 25%, 96% 75%, 50% 100%, 4% 75%, 4% 25%)',
            backgroundColor: options?.borderColor ?? `${theme.primaryColor}20`,
            padding: '4px',
          }}
          className={`shrink-0 ${options?.className || ''}`}
        >
          <div
            className="w-full h-full overflow-hidden flex items-center justify-center bg-slate-200"
            style={{
              clipPath: 'polygon(50% 0%, 96% 25%, 96% 75%, 50% 100%, 4% 75%, 4% 25%)',
              backgroundColor: options?.bgFallback ?? `${theme.primaryColor}18`,
              color: options?.textFallback ?? theme.primaryColor,
            }}
          >
            {personal.showPhoto && personal.photoUrl ? (
              <img
                src={personal.photoUrl}
                alt={personal.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <span
                className="font-bold tracking-wider select-none"
                style={{ fontFamily: fontPair.headingFont, fontSize: `${Math.round(w * 0.3)}px` }}
              >
                {getInitials(personal.fullName)}
              </span>
            )}
          </div>
        </div>
      );
    }

    const radiusStyle: React.CSSProperties =
      shape === 'square'
        ? { borderRadius: '4px' }
        : shape === 'rounded'
        ? { borderRadius: '14px' }
        : shape === 'arch-down'
        ? {
            borderTopLeftRadius: '8px',
            borderTopRightRadius: '8px',
            borderBottomLeftRadius: `${Math.round(w / 2)}px`,
            borderBottomRightRadius: `${Math.round(w / 2)}px`,
          }
        : { borderRadius: '9999px' };

    const borderStyle: React.CSSProperties = {
      width: `${w}px`,
      height: `${h}px`,
      borderWidth: `${options?.borderWidth ?? 3}px`,
      borderStyle: 'solid',
      borderColor: options?.borderColor ?? '#FFFFFF',
      ...radiusStyle,
    };

    if (personal.showPhoto && personal.photoUrl) {
      return (
        <div
          style={borderStyle}
          className={`overflow-hidden shrink-0 bg-slate-200 ${options?.className || ''}`}
        >
          <img
            src={personal.photoUrl}
            alt={personal.fullName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>
      );
    }

    return (
      <div
        style={{
          ...borderStyle,
          backgroundColor: options?.bgFallback ?? `${theme.accentColor}24`,
          color: options?.textFallback ?? theme.primaryColor,
          fontFamily: fontPair.headingFont,
          fontSize: `${Math.round(w * 0.34)}px`,
        }}
        className={`shrink-0 flex items-center justify-center font-bold tracking-wider select-none ${
          options?.className || ''
        }`}
      >
        {getInitials(personal.fullName)}
      </div>
    );
  };

  const nameParts = (personal.fullName || 'Ad Soyad').trim().split(/\s+/);
  const firstName = nameParts.slice(0, -1).join(' ') || nameParts[0] || '';
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

  // ===========================================================================
  // 1. ART-BLUSH-CURVE (Ref 1: Curved Top-Left Cutout Portrait on Soft Blush Sheet)
  // ===========================================================================
  if (theme.layout === 'art-blush-curve') {
    const leftSections = getSectionsIncluding(['languages', 'certificates', 'activities']);
    const rightSections = getSectionsExcluding(['summary', 'languages', 'certificates', 'activities']);
    const sheetBg = theme.paperBgColor && theme.paperBgColor !== '#FFFFFF' ? theme.paperBgColor : '#FFF5F5';

    return (
      <div
        className="relative flex flex-col min-h-[1122px] w-full overflow-hidden"
        style={{ backgroundColor: sheetBg }}
      >
        {/* Subtle decorative botanical glow */}
        <svg
          className="absolute bottom-6 left-0 w-72 h-72 opacity-[0.07] pointer-events-none"
          viewBox="0 0 240 240"
          fill="none"
        >
          <path
            d="M30 220 C40 150, 95 90, 175 45 C140 115, 110 165, 30 220 Z"
            fill={theme.accentColor}
          />
          <path
            d="M20 225 C65 180, 140 165, 210 140 C150 185, 95 210, 20 225 Z"
            fill={theme.primaryColor}
          />
        </svg>

        {/* Header Row: Top-left sweeping curved photo + Right-aligned bold masthead */}
        <header className="relative flex items-start justify-between gap-6 shrink-0">
          <div
            className="relative shrink-0 overflow-hidden shadow-md"
            style={{
              width: `${Math.round(288 * fitFactor)}px`,
              height: `${Math.round(238 * fitFactor)}px`,
              borderBottomRightRadius: `${Math.round(170 * fitFactor)}px`,
              backgroundColor: `${theme.accentColor}22`,
              borderRight: `6px solid ${theme.sidebarBgColor}`,
              borderBottom: `6px solid ${theme.sidebarBgColor}`,
            }}
          >
            {personal.showPhoto && personal.photoUrl ? (
              <img
                src={personal.photoUrl}
                alt={personal.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center font-extrabold"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${Math.round(52 * fitFactor)}px`,
                  color: theme.primaryColor,
                }}
              >
                {getInitials(personal.fullName)}
              </div>
            )}
          </div>

          <div
            className="flex-1 min-w-0 text-right flex flex-col items-end"
            style={{
              paddingTop: `${Math.round(30 * fitFactor)}px`,
              paddingRight: `${Math.max(26, padPx * 0.9)}px`,
            }}
          >
            <h1
              className="uppercase font-extrabold tracking-[0.06em] leading-[1.06] break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.15}px`,
                color: theme.primaryColor,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="uppercase tracking-[0.22em] font-medium mt-1.5"
                style={{
                  fontSize: `${titleFontSizePx * 0.94}px`,
                  color: theme.textColor,
                  opacity: 0.85,
                }}
              >
                {personal.title}
              </p>
            )}
            <div
              className="h-[5px] w-28 rounded-full mt-3 mb-3.5"
              style={{ backgroundColor: theme.primaryColor }}
            />
            {data.visibleSections.summary && data.summary && (
              <p
                className="text-right leading-relaxed max-w-[360px] break-words"
                style={{
                  color: theme.textColor,
                  fontSize: `${Math.max(9.2, 10.2 * fitFactor)}px`,
                  opacity: 0.88,
                }}
              >
                {data.summary}
              </p>
            )}
          </div>
        </header>

        {/* Crisp Two-Column Body */}
        <div
          className="relative z-10 flex-1 grid grid-cols-12 gap-7"
          style={{
            padding: `${Math.max(20, padPx * 0.65)}px ${Math.max(26, padPx * 0.9)}px`,
          }}
        >
          <aside className="col-span-5 min-w-0 flex flex-col justify-between">
            <div>
              <div className="mb-5">
                <h3
                  className="uppercase tracking-[0.14em] font-extrabold mb-2.5"
                  style={{
                    fontFamily: fontPair.headingFont,
                    fontSize: `${headingFontSizePx * 0.96}px`,
                    color: theme.primaryColor,
                  }}
                >
                  {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
                </h3>
                {renderContactRows(false, theme.primaryColor, '#FFFFFF')}
              </div>

              {leftSections.map((sec) =>
                renderSection(sec, false, {
                  headingVariant: 'clean-underline',
                  forceDotSkills: true,
                })
              )}
            </div>

            {hasActiveQR && qrConfig && (
              <div className="mt-4 pt-3 border-t border-black/10 flex justify-start">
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
            className="col-span-7 min-w-0 border-l pl-6"
            style={{ borderColor: `${theme.primaryColor}1E` }}
          >
            {rightSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'clean-underline',
                forceDotSkills: sec === 'skills',
              })
            )}
          </main>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 2. ART-DIAGONAL-HEX (Ref 2: Rust Diagonal Double-Stripe & Hexagon Portrait)
  // ===========================================================================
  if (theme.layout === 'art-diagonal-hex') {
    const leftWhiteSections = getSectionsIncluding(['skills', 'languages', 'certificates']);
    const rightDarkSections = getSectionsExcluding(['skills', 'languages', 'certificates']);

    return (
      <div className="relative flex min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Top-left colored diagonal header + double crisp white diagonal slash */}
        <svg
          className="absolute top-0 left-0 w-full pointer-events-none z-20"
          style={{ height: `${Math.round(285 * fitFactor)}px` }}
          viewBox="0 0 794 285"
          preserveAspectRatio="none"
        >
          {/* Upper left primary polygon */}
          <polygon points="0,0 794,0 0,248" fill={theme.primaryColor} />
          {/* Double crisp white slash bands */}
          <polygon points="0,236 690,0 712,0 0,254" fill="#FFFFFF" />
          <polygon points="0,260 738,0 754,0 0,274" fill="#FFFFFF" />
        </svg>

        {/* Left 46% White Column */}
        <aside className="relative z-30 w-[46%] shrink-0 flex flex-col justify-between min-w-0">
          {/* Top-left Identity inside diagonal primary wedge */}
          <div
            style={{
              padding: `${Math.round(28 * fitFactor)}px ${Math.round(24 * fitFactor)}px ${Math.round(14 * fitFactor)}px`,
              minHeight: `${Math.round(182 * fitFactor)}px`,
            }}
          >
            <h1
              className="uppercase font-extrabold tracking-[0.04em] leading-tight text-white break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.02}px`,
              }}
            >
              {firstName}{' '}
              <span className="font-light opacity-90">{lastName}</span>
            </h1>
            {personal.title && (
              <p
                className="text-white/90 font-medium mt-1"
                style={{ fontSize: `${titleFontSizePx * 0.9}px` }}
              >
                {personal.title}
              </p>
            )}
            <div className="mt-3 space-y-0.5 text-white/90 text-[0.82em]">
              {getContactEntries()
                .slice(0, 3)
                .map((c, idx) => (
                  <p key={idx} className="truncate">
                    {c.value}
                  </p>
                ))}
            </div>
          </div>

          {/* Hexagonal Portrait */}
          <div className="flex justify-center -mt-3 mb-3 px-4">
            {renderPortrait(172, {
              shape: 'hex',
              borderColor: `${theme.primaryColor}28`,
              heightPx: 186,
            })}
          </div>

          {/* Left White Sections */}
          <div
            className="flex-1 min-w-0"
            style={{
              padding: `${Math.round(8 * fitFactor)}px ${Math.max(22, padPx * 0.72)}px ${Math.max(20, padPx * 0.7)}px`,
            }}
          >
            {leftWhiteSections.map((sec) =>
              renderSection(sec, false, {
                headingVariant: 'clean-underline',
                forceDotSkills: sec === 'skills',
              })
            )}

            {hasActiveQR && qrConfig && (
              <div className="mt-4 pt-3 border-t border-slate-200 flex justify-center">
                <CVQRCodeBlock
                  config={qrConfig}
                  primaryColor={theme.primaryColor}
                  textColor={theme.textColor}
                  compact
                />
              </div>
            )}
          </div>
        </aside>

        {/* Right 54% Full-Height Colored Column */}
        <main
          className="relative z-10 flex-1 min-w-0 text-white"
          style={{
            backgroundColor: theme.primaryColor,
            paddingTop: `${Math.round(135 * fitFactor)}px`,
            paddingLeft: `${Math.max(24, padPx * 0.78)}px`,
            paddingRight: `${Math.max(24, padPx * 0.78)}px`,
            paddingBottom: `${Math.max(24, padPx * 0.75)}px`,
          }}
        >
          {rightDarkSections.map((sec) =>
            renderSection(sec, true, {
              darkSurface: true,
              headingVariant: 'clean-underline',
            })
          )}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 3. ART-RIBBON-ARROW (Ref 3: Deep Navy Angled Sidebar + Folded Accent Ribbon Arrow)
  // ===========================================================================
  if (theme.layout === 'art-ribbon-arrow') {
    const leftDarkSections = getSectionsIncluding(['summary', 'languages']);
    const rightMainSections = getSectionsExcluding(['summary', 'languages']);

    return (
      <div className="relative flex min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Left 37% Deep Dark Angled Sidebar */}
        <aside
          className="relative w-[37%] shrink-0 flex flex-col justify-between text-white min-w-0 z-10"
          style={{
            backgroundColor: theme.sidebarBgColor,
            clipPath: 'polygon(0 0, 100% 0, 92% 100%, 0 100%)',
            paddingBottom: `${Math.max(22, padPx * 0.75)}px`,
          }}
        >
          <div>
            {/* Circular Portrait with Accent Ring */}
            <div
              className="flex justify-center"
              style={{
                paddingTop: `${Math.round(28 * fitFactor)}px`,
                paddingBottom: `${Math.round(18 * fitFactor)}px`,
                paddingRight: '18px',
              }}
            >
              {renderPortrait(118, {
                shape: 'circle',
                borderColor: theme.accentColor,
                borderWidth: 5,
                bgFallback: 'rgba(255,255,255,0.1)',
                textFallback: '#FFFFFF',
              })}
            </div>

            {/* Spacer reserved for the overlaid folded ribbon arrow */}
            <div style={{ height: `${Math.round(86 * fitFactor)}px` }} />

            {/* Left Sidebar Content */}
            <div
              className="space-y-4"
              style={{
                paddingLeft: `${Math.max(20, padPx * 0.65)}px`,
                paddingRight: `${Math.max(28, padPx * 0.9)}px`,
              }}
            >
              {leftDarkSections.map((sec) =>
                renderSection(sec, false, {
                  darkSurface: true,
                  headingVariant: 'solid-block',
                })
              )}

              <div>
                <div
                  className="inline-flex items-center px-3.5 py-1 rounded-r-full text-white uppercase font-extrabold tracking-[0.1em] mb-2.5"
                  style={{
                    backgroundColor: theme.accentColor,
                    fontSize: `${headingFontSizePx * 0.84}px`,
                  }}
                >
                  {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
                </div>
                {renderContactRows(true, theme.accentColor, '#FFFFFF')}
              </div>
            </div>
          </div>

          {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
            <div className="mt-4 pr-6 flex justify-center">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.accentColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
        </aside>

        {/* Overlaid Folded Accent Ribbon Arrow spanning Sidebar into Main Column */}
        <div
          className="absolute left-0 z-30 flex items-stretch pointer-events-none"
          style={{
            top: `${Math.round(162 * fitFactor)}px`,
            width: `${Math.round(455 * fitFactor)}px`,
            height: `${Math.round(76 * fitFactor)}px`,
          }}
        >
          <div
            className="flex-1 flex flex-col justify-center px-6 text-white shadow-md"
            style={{
              backgroundColor: theme.accentColor,
              clipPath: 'polygon(0 0, 96% 8%, 94% 92%, 0 100%)',
            }}
          >
            <h1
              className="font-extrabold tracking-tight leading-none truncate"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 0.96}px`,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="uppercase tracking-[0.18em] text-white/95 font-semibold mt-1 truncate"
                style={{ fontSize: `${Math.max(8.5, titleFontSizePx * 0.76)}px` }}
              >
                {personal.title}
              </p>
            )}
          </div>
          {/* Folded Arrow Tail */}
          <div
            className="w-16 -ml-4 shrink-0"
            style={{
              backgroundColor: theme.accentColor,
              filter: 'brightness(1.08)',
              clipPath: 'polygon(0 12%, 100% 12%, 68% 50%, 100% 88%, 0 88%, 22% 50%)',
            }}
          />
        </div>

        {/* Right 63% Crisp White Timeline Column */}
        <main
          className="flex-1 min-w-0 bg-white relative z-10"
          style={{
            paddingTop: `${Math.round(28 * fitFactor)}px`,
            paddingLeft: `${Math.max(22, padPx * 0.7)}px`,
            paddingRight: `${Math.max(24, padPx * 0.8)}px`,
            paddingBottom: `${Math.max(22, padPx * 0.75)}px`,
          }}
        >
          {/* Decorative Accent Skill Header Bar top-right */}
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200">
            <div className="flex items-end gap-1.5 h-8">
              {[58, 76, 52, 88, 96, 64, 48, 82, 92].map((pct, i) => (
                <span
                  key={i}
                  className="w-2 rounded-t-[2px]"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: theme.accentColor,
                    opacity: 0.75 + (i % 3) * 0.08,
                  }}
                />
              ))}
            </div>
            {hasActiveQR && qrConfig && qrPos === 'header-right' && (
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
                compact
              />
            )}
          </div>

          <div
            className="mt-10 pl-3 border-l-2 space-y-1"
            style={{ borderColor: `${theme.accentColor}45` }}
          >
            {rightMainSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'timeline-dot',
              })
            )}
          </div>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 4. ART-PILL-TIMELINE (Ref 4: White 2-Col + Dark Flush Half-Pill Tabs & Vertical Timelines)
  // ===========================================================================
  if (theme.layout === 'art-pill-timeline') {
    const leftSections = getSectionsIncluding(['skills', 'languages', 'certificates']);
    const rightSections = getSectionsExcluding(['skills', 'languages', 'certificates']);

    return (
      <div className="flex min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Left 38% Column: Square Portrait + Stacked Name + Flush-Left Dark Pill Tabs */}
        <aside
          className="w-[38%] shrink-0 flex flex-col justify-between min-w-0"
          style={{
            paddingTop: `${Math.round(30 * fitFactor)}px`,
            paddingLeft: `${Math.round(20 * fitFactor)}px`,
            paddingRight: `${Math.round(16 * fitFactor)}px`,
            paddingBottom: `${Math.round(24 * fitFactor)}px`,
          }}
        >
          <div>
            <div className="mb-5">
              {renderPortrait(156, {
                shape: 'square',
                borderColor: '#E5E7EB',
                borderWidth: 6,
                heightPx: 146,
              })}
            </div>

            <div className="mb-6">
              <div
                className="uppercase tracking-[0.06em] font-light leading-tight"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${nameFontSizePx * 0.92}px`,
                  color: theme.primaryColor,
                }}
              >
                {firstName}
              </div>
              {lastName && (
                <div
                  className="uppercase tracking-[0.04em] font-black leading-none mt-0.5 break-words"
                  style={{
                    fontFamily: fontPair.headingFont,
                    fontSize: `${nameFontSizePx * 1.15}px`,
                    color: theme.primaryColor,
                  }}
                >
                  {lastName}
                </div>
              )}
              {personal.title && (
                <p
                  className="uppercase italic tracking-[0.1em] font-medium mt-2"
                  style={{
                    fontSize: `${titleFontSizePx * 0.85}px`,
                    color: theme.accentColor,
                  }}
                >
                  {personal.title}
                </p>
              )}
            </div>

            {/* Flush-Left Dark Pill Tab: Contact */}
            <div className="mb-5">
              <div
                className="flex items-center gap-2 py-1.5 pr-4 pl-5 -ml-5 rounded-r-full mb-3"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <Phone className="w-3 h-3 text-white/90 shrink-0" />
                <span
                  className="font-bold text-white tracking-[0.04em]"
                  style={{
                    fontFamily: fontPair.headingFont,
                    fontSize: `${headingFontSizePx * 0.94}px`,
                  }}
                >
                  {cvLanguage === 'en' ? 'Contact' : 'İletişim'}
                </span>
              </div>
              {renderContactRows(false, `${theme.primaryColor}14`, theme.primaryColor)}
            </div>

            {leftSections.map((sec) =>
              renderSection(sec, false, {
                headingVariant: 'pill-flush-left',
                forceDotSkills: sec === 'skills',
              })
            )}
          </div>

          {hasActiveQR && qrConfig && (
            <div className="mt-4 pt-3 border-t border-slate-200 flex justify-center">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
        </aside>

        {/* Right 62% Column: Flush-Right Dark Pill Tabs + Crisp Vertical Timeline Line */}
        <main
          className="flex-1 min-w-0"
          style={{
            paddingTop: `${Math.round(30 * fitFactor)}px`,
            paddingLeft: `${Math.round(18 * fitFactor)}px`,
            paddingRight: `${Math.round(20 * fitFactor)}px`,
            paddingBottom: `${Math.round(24 * fitFactor)}px`,
          }}
        >
          <div className="space-y-1">
            {rightSections.map((sec) => (
              <div
                key={sec}
                className={
                  sec === 'experience' || sec === 'education' || sec === 'projects'
                    ? 'relative pl-3.5 border-l-2 mb-2'
                    : ''
                }
                style={
                  sec === 'experience' || sec === 'education' || sec === 'projects'
                    ? { borderColor: `${theme.primaryColor}60` }
                    : undefined
                }
              >
                {renderSection(sec, true, {
                  headingVariant: 'pill-flush-right',
                })}
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 5. ART-CRESCENT-RIBBON (Ref 5: Deep Navy Left + Crimson Banner & Crescent Ribbons)
  // ===========================================================================
  if (theme.layout === 'art-crescent-ribbon') {
    const leftDarkSections = getSectionsIncluding(['languages', 'skills', 'activities']);
    const rightMainSections = getSectionsExcluding(['languages', 'skills', 'activities']);

    return (
      <div className="flex min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Left 38% Deep Navy Column with Crescent Ribbons */}
        <aside
          className="w-[38%] shrink-0 flex flex-col justify-between text-white min-w-0"
          style={{
            backgroundColor: theme.sidebarBgColor,
            padding: `${Math.round(26 * fitFactor)}px ${Math.round(20 * fitFactor)}px`,
          }}
        >
          <div>
            {/* Circular portrait wrapped by curved accent crescent */}
            <div className="relative flex justify-center mb-6 pt-1">
              <div
                className="p-2 rounded-full"
                style={{
                  boxShadow: `-7px 6px 0 0 ${theme.accentColor}`,
                }}
              >
                {renderPortrait(124, {
                  shape: 'circle',
                  borderColor: '#FFFFFF',
                  borderWidth: 4,
                  bgFallback: '#FFFFFF',
                  textFallback: theme.sidebarBgColor,
                })}
              </div>
            </div>

            {leftDarkSections.map((sec) =>
              renderSection(sec, false, {
                darkSurface: true,
                headingVariant: 'crescent-left',
                forceDotSkills: sec === 'skills',
              })
            )}

            <div className="mt-4">
              <div
                className="w-full px-3.5 py-1.5 font-extrabold uppercase tracking-[0.08em] text-white rounded-r-full rounded-tl-[18px] rounded-bl-[10px] mb-3"
                style={{
                  backgroundColor: theme.accentColor,
                  fontFamily: fontPair.headingFont,
                  fontSize: `${headingFontSizePx * 0.88}px`,
                  boxShadow: `-4px -3px 0 0 ${theme.accentColor}66`,
                }}
              >
                {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
              </div>
              {renderContactRows(true, 'rgba(255,255,255,0.14)', '#FFFFFF')}
            </div>
          </div>

          {hasActiveQR && qrConfig && (
            <div className="mt-5 flex justify-center">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.accentColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
        </aside>

        {/* Right 62% White Column with Deep Crimson Rounded Top Banner */}
        <main className="flex-1 min-w-0 flex flex-col">
          <header
            className="text-white shrink-0"
            style={{
              backgroundColor: theme.primaryColor,
              borderBottomRightRadius: `${Math.round(44 * fitFactor)}px`,
              padding: `${Math.round(34 * fitFactor)}px ${Math.max(26, padPx * 0.85)}px`,
            }}
          >
            <h1
              className="uppercase font-extrabold tracking-[0.06em] leading-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.1}px`,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="text-white/90 font-medium mt-1.5 tracking-[0.06em]"
                style={{ fontSize: `${titleFontSizePx * 0.95}px` }}
              >
                {personal.title}
              </p>
            )}
          </header>

          <div
            className="flex-1 min-w-0"
            style={{
              padding: `${Math.max(20, padPx * 0.68)}px ${Math.max(24, padPx * 0.82)}px`,
            }}
          >
            {rightMainSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'crescent-right',
              })
            )}
          </div>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 6. ART-PILL-OUTLINE (Ref 6: Cool Gray Sidebar + Yellow Arch Portrait & Pill-Outlined Headings)
  // ===========================================================================
  if (theme.layout === 'art-pill-outline') {
    const leftSections = getSectionsIncluding(['education', 'languages', 'certificates']);
    const rightSections = getSectionsExcluding(['education', 'languages', 'certificates']);

    return (
      <div className="flex min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Left 36% Soft Cool-Gray Column with Top Vertical Accent Arch */}
        <aside
          className="w-[36%] shrink-0 flex flex-col justify-between min-w-0"
          style={{
            backgroundColor: theme.sidebarBgColor,
            paddingLeft: `${Math.max(18, padPx * 0.6)}px`,
            paddingRight: `${Math.max(18, padPx * 0.6)}px`,
            paddingBottom: `${Math.max(20, padPx * 0.7)}px`,
          }}
        >
          <div>
            {/* Downward Arch Accent Panel framing Portrait */}
            <div className="flex justify-center mb-5">
              <div
                className="flex flex-col items-center justify-end pb-2.5 pt-4 px-2.5 shadow-xs"
                style={{
                  backgroundColor: theme.accentColor,
                  borderBottomLeftRadius: '9999px',
                  borderBottomRightRadius: '9999px',
                  width: `${Math.round(146 * fitFactor)}px`,
                  minHeight: `${Math.round(166 * fitFactor)}px`,
                }}
              >
                {renderPortrait(122, {
                  shape: 'circle',
                  borderColor: '#FFFFFF',
                  borderWidth: 4,
                  bgFallback: '#FFFFFF',
                  textFallback: theme.primaryColor,
                })}
              </div>
            </div>

            {/* Contact Pill */}
            <div className="mb-5">
              <div className="flex justify-center mb-3">
                <div
                  className="px-4 py-1 rounded-full bg-white"
                  style={{ border: `2px solid ${theme.accentColor}` }}
                >
                  <span
                    className="uppercase tracking-[0.08em] font-extrabold"
                    style={{
                      fontFamily: fontPair.headingFont,
                      fontSize: `${headingFontSizePx * 0.86}px`,
                      color: theme.primaryColor,
                    }}
                  >
                    {cvLanguage === 'en' ? 'CONTACT ME' : 'İLETİŞİM'}
                  </span>
                </div>
              </div>
              {renderContactRows(false, theme.accentColor, theme.primaryColor)}
            </div>

            {leftSections.map((sec) =>
              renderSection(sec, false, {
                headingVariant: 'pill-outline',
              })
            )}
          </div>

          {hasActiveQR && qrConfig && (
            <div className="mt-4 pt-3 border-t border-black/10 flex justify-center">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
        </aside>

        {/* Right 64% Crisp White Main Column */}
        <main
          className="flex-1 min-w-0"
          style={{
            padding: `${Math.round(30 * fitFactor)}px ${Math.max(26, padPx * 0.85)}px`,
          }}
        >
          <header className="mb-5">
            <h1
              className="uppercase font-extrabold tracking-[0.05em] leading-[1.06] break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.15}px`,
                color: theme.primaryColor,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="uppercase tracking-[0.2em] font-medium mt-1.5"
                style={{
                  fontSize: `${titleFontSizePx * 0.92}px`,
                  color: theme.textColor,
                  opacity: 0.8,
                }}
              >
                {personal.title}
              </p>
            )}
            <div
              className="h-[4px] w-full rounded-full mt-3.5"
              style={{ backgroundColor: theme.accentColor }}
            />
          </header>

          {rightSections.map((sec) => (
            <div
              key={sec}
              className={
                sec === 'experience' || sec === 'summary'
                  ? 'pl-3 border-l-[3px] mb-1'
                  : ''
              }
              style={
                sec === 'experience' || sec === 'summary'
                  ? { borderColor: theme.accentColor }
                  : undefined
              }
            >
              {renderSection(sec, true, {
                headingVariant: 'pill-outline',
              })}
            </div>
          ))}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 7. ART-OLIVE-WEDGE (Ref 7: Angled Olive Header + Dark Corner Wedge + Double-Ring Portrait)
  // ===========================================================================
  if (theme.layout === 'art-olive-wedge') {
    const leftSections = getSectionsExcluding(['languages', 'certificates', 'activities']);
    const rightSections = getSectionsIncluding(['languages', 'certificates', 'activities']);

    return (
      <div className="relative flex flex-col min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Angled Two-Tone Geometric Header */}
        <header
          className="relative shrink-0 overflow-visible"
          style={{ height: `${Math.round(166 * fitFactor)}px` }}
        >
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 794 170"
            preserveAspectRatio="none"
          >
            {/* Primary olive angled banner */}
            <polygon points="0,0 440,0 794,165 794,170 595,126 0,126" fill={theme.primaryColor} />
            {/* Dark charcoal upper-right corner wedge */}
            <polygon points="452,0 794,0 794,155" fill={theme.sidebarBgColor} />
          </svg>

          {/* Top-left Name & Title */}
          <div
            className="relative z-10 max-w-[58%]"
            style={{
              paddingTop: `${Math.round(30 * fitFactor)}px`,
              paddingLeft: `${Math.max(28, padPx * 0.9)}px`,
            }}
          >
            <h1
              className="uppercase font-extrabold tracking-[0.06em] text-white leading-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.12}px`,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="uppercase tracking-[0.14em] text-white/90 font-medium mt-1.5"
                style={{ fontSize: `${titleFontSizePx * 0.88}px` }}
              >
                {personal.title}
              </p>
            )}
          </div>

          {/* Straddling Double-Ring Circular Portrait on Upper Right */}
          <div
            className="absolute z-20 rounded-full p-1.5 shadow-md"
            style={{
              top: `${Math.round(22 * fitFactor)}px`,
              right: `${Math.round(48 * fitFactor)}px`,
              backgroundColor: theme.primaryColor,
              boxShadow: `0 0 0 3px #FFFFFF, 0 8px 20px rgba(0,0,0,0.14)`,
            }}
          >
            {renderPortrait(136, {
              shape: 'circle',
              borderColor: '#FFFFFF',
              borderWidth: 5,
            })}
          </div>
        </header>

        {/* Two-Column Body with Solid Rectangular Heading Bars */}
        <div
          className="flex-1 grid grid-cols-12 gap-7"
          style={{
            padding: `${Math.round(14 * fitFactor)}px ${Math.max(26, padPx * 0.85)}px ${Math.max(24, padPx * 0.78)}px`,
          }}
        >
          <main className="col-span-7 min-w-0">
            {leftSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'solid-block',
              })
            )}
          </main>

          <aside
            className="col-span-5 min-w-0 flex flex-col justify-between"
            style={{ paddingTop: `${Math.round(22 * fitFactor)}px` }}
          >
            <div>
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2.5">
                  <span
                    className="w-4 h-4 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    <Phone className="w-2.5 h-2.5" />
                  </span>
                  <h3
                    className="font-extrabold tracking-[0.04em]"
                    style={{
                      fontFamily: fontPair.headingFont,
                      fontSize: `${headingFontSizePx * 0.94}px`,
                      color: theme.textColor,
                    }}
                  >
                    {cvLanguage === 'en' ? 'Contact Me' : 'İletişim Bilgileri'}
                  </h3>
                </div>
                {renderContactRows(false, theme.primaryColor, '#FFFFFF')}
              </div>

              {rightSections.map((sec) =>
                renderSection(sec, false, {
                  headingVariant: 'solid-block',
                })
              )}
            </div>

            {hasActiveQR && qrConfig && (
              <div className="mt-4 pt-3 border-t border-slate-200 flex justify-center">
                <CVQRCodeBlock
                  config={qrConfig}
                  primaryColor={theme.primaryColor}
                  textColor={theme.textColor}
                  compact
                />
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 8. ART-TEAL-ARCHES (Ref 8: Wide Petrol-Teal Left + White Upward-Arched Right Cards)
  // ===========================================================================
  if (theme.layout === 'art-teal-arches') {
    const leftWideSections = getSectionsExcluding(['summary', 'skills', 'languages']);
    const rightArchSections = getSectionsIncluding(['summary', 'skills', 'languages']);

    return (
      <div className="flex min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Left 62% Full-Bleed Rich Colored Main Column */}
        <main
          className="w-[62%] shrink-0 text-white min-w-0"
          style={{
            backgroundColor: theme.primaryColor,
            padding: `${Math.max(24, padPx * 0.78)}px ${Math.max(24, padPx * 0.8)}px`,
          }}
        >
          {/* Portrait + Bright Accent Name Header */}
          <div className="flex items-center gap-5 pb-5 mb-5 border-b border-white/25">
            {renderPortrait(106, {
              shape: 'circle',
              borderColor: 'rgba(255,255,255,0.45)',
              borderWidth: 5,
              bgFallback: 'rgba(255,255,255,0.14)',
              textFallback: '#FFFFFF',
            })}
            <div className="min-w-0 flex-1">
              <h1
                className="uppercase font-extrabold tracking-[0.05em] leading-tight break-words"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${nameFontSizePx * 1.04}px`,
                  color: theme.accentColor,
                }}
              >
                {personal.fullName || 'Ad Soyad'}
              </h1>
              {personal.title && (
                <p
                  className="text-white/90 font-medium mt-1"
                  style={{ fontSize: `${titleFontSizePx * 0.9}px` }}
                >
                  {personal.title}
                </p>
              )}
              {personal.location && (
                <p className="text-white/75 text-[0.84em] mt-1">
                  {personal.location}
                </p>
              )}
            </div>
          </div>

          {leftWideSections.map((sec) =>
            renderSection(sec, true, {
              darkSurface: true,
              headingVariant: 'dot-divider',
            })
          )}
        </main>

        {/* Right 38% White Column with Graceful Upward-Arched Section Dividers */}
        <aside className="flex-1 min-w-0 bg-white flex flex-col justify-between">
          <div>
            {/* Top Arched Contact Card */}
            <div className="px-5 pt-6 pb-5">
              <h3
                className="uppercase tracking-[0.1em] font-extrabold text-center mb-1.5"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${headingFontSizePx * 0.94}px`,
                  color: theme.primaryColor,
                }}
              >
                {cvLanguage === 'en' ? 'CONTACT ME' : 'İLETİŞİM'}
              </h3>
              <div className="flex items-center mb-3">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: theme.accentColor }}
                />
                <span
                  className="h-[2px] flex-1"
                  style={{ backgroundColor: theme.accentColor }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: theme.accentColor }}
                />
              </div>
              {renderContactRows(false, `${theme.primaryColor}16`, theme.primaryColor)}
            </div>

            {/* Each Right Section Framed with a Signature Upward Arch Divider */}
            {rightArchSections.map((sec) => (
              <div key={sec} className="relative pt-4">
                <svg
                  className="w-full h-5 block -mb-1"
                  viewBox="0 0 300 24"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,22 Q150,-6 300,22"
                    fill="none"
                    stroke={theme.primaryColor}
                    strokeWidth="3.2"
                  />
                </svg>
                <div className="px-5 pt-2 pb-4">
                  {renderSection(sec, false, {
                    headingVariant: 'dot-divider',
                  })}
                </div>
              </div>
            ))}
          </div>

          {hasActiveQR && qrConfig && (
            <div className="px-5 pb-5 flex justify-center">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
        </aside>
      </div>
    );
  }

  // ===========================================================================
  // 9. ART-EDITORIAL-MASTHEAD (Ref 9: Blue Editorial Serif Masthead & Right Portrait Card)
  // ===========================================================================
  if (theme.layout === 'art-editorial-masthead') {
    const leftSections = getSectionsExcluding(['education', 'languages', 'certificates', 'activities']);
    const rightSections = getSectionsIncluding(['education', 'languages', 'certificates', 'activities']);

    return (
      <div
        className="flex flex-col min-h-[1122px] w-full bg-white"
        style={{
          padding: `${Math.max(26, padPx * 0.85)}px ${Math.max(30, padPx * 0.95)}px`,
        }}
      >
        {/* Double-Ruled Editorial Serif Masthead */}
        <header className="shrink-0 mb-5">
          <div
            className="border-t border-b py-3.5 text-center"
            style={{ borderColor: `${theme.textColor}45` }}
          >
            <h1
              className="leading-none tracking-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.62}px`,
                color: theme.primaryColor,
              }}
            >
              <span className="font-bold">{firstName}</span>{' '}
              <span className="italic font-normal">{lastName}</span>
            </h1>
          </div>

          {/* 3-Cell Horizontal Contact Bar */}
          <div
            className="grid grid-cols-3 border-b py-2 text-center text-[0.84em]"
            style={{
              borderColor: `${theme.textColor}45`,
              color: theme.textColor,
            }}
          >
            <div className="px-2 truncate border-r border-slate-300">
              {personal.phone || personal.website || '—'}
            </div>
            <div className="px-2 truncate border-r border-slate-300">
              {personal.email || '—'}
            </div>
            <div className="px-2 truncate">
              {personal.location || personal.linkedin || '—'}
            </div>
          </div>
        </header>

        {/* Asymmetrical 2-Column Editorial Body */}
        <div className="flex-1 grid grid-cols-12 gap-8 min-w-0">
          <main className="col-span-7 min-w-0">
            {leftSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'editorial-serif',
              })
            )}
          </main>

          <aside className="col-span-5 min-w-0 flex flex-col justify-between">
            <div>
              {/* Prominent Editorial Portrait Card with Subtle Title Caption */}
              <div
                className="relative w-full overflow-hidden rounded-[3px] mb-5 shadow-xs"
                style={{
                  height: `${Math.round(238 * fitFactor)}px`,
                  backgroundColor: `${theme.primaryColor}16`,
                }}
              >
                {personal.showPhoto && personal.photoUrl ? (
                  <img
                    src={personal.photoUrl}
                    alt={personal.fullName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center font-bold"
                    style={{
                      fontFamily: fontPair.headingFont,
                      fontSize: `${Math.round(48 * fitFactor)}px`,
                      color: theme.primaryColor,
                    }}
                  >
                    {getInitials(personal.fullName)}
                  </div>
                )}
                {personal.title && (
                  <div
                    className="absolute inset-x-0 bottom-0 px-3 py-2 text-white italic"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(15,23,42,0) 0%, rgba(15,23,42,0.72) 100%)',
                      fontFamily: fontPair.headingFont,
                      fontSize: `${titleFontSizePx * 1.02}px`,
                    }}
                  >
                    {personal.title}
                  </div>
                )}
              </div>

              {rightSections.map((sec) =>
                renderSection(sec, false, {
                  headingVariant: 'editorial-serif',
                })
              )}
            </div>

            {hasActiveQR && qrConfig && (
              <div className="mt-4 pt-3 border-t border-slate-200 flex justify-end">
                <CVQRCodeBlock
                  config={qrConfig}
                  primaryColor={theme.primaryColor}
                  textColor={theme.textColor}
                  compact
                />
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 10. ART-ORGANIC-BLOBS (Ref 10: Soft Pastel Corner Organic SVG Blobs Creative)
  // ===========================================================================
  if (theme.layout === 'art-organic-blobs') {
    const leftSections = getSectionsIncluding(['languages', 'skills', 'activities']);
    const rightSections = getSectionsExcluding(['languages', 'skills', 'activities']);

    return (
      <div className="relative flex flex-col min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Top-Left Pastel Organic Blob */}
        <svg
          className="absolute top-0 left-0 pointer-events-none"
          style={{ width: '420px', height: '410px' }}
          viewBox="0 0 420 410"
          fill="none"
        >
          <path
            d="M0,0 L355,0 C405,65 415,155 345,215 C285,265 320,340 245,375 C160,415 55,395 0,375 Z"
            fill={theme.sidebarBgColor}
          />
        </svg>

        {/* Top-Right Cool Silver Organic Blob */}
        <svg
          className="absolute top-0 right-0 pointer-events-none"
          style={{ width: '400px', height: '270px' }}
          viewBox="0 0 400 270"
          fill="none"
        >
          <path
            d="M40,0 L400,0 L400,260 C275,255 155,205 85,125 C40,75 18,32 40,0 Z"
            fill={`${theme.primaryColor}10`}
          />
        </svg>

        {/* Bottom-Left Soft Sage Organic Blob */}
        <svg
          className="absolute bottom-0 left-0 pointer-events-none"
          style={{ width: '360px', height: '420px' }}
          viewBox="0 0 360 420"
          fill="none"
        >
          <path
            d="M0,45 C75,-15 190,5 245,95 C295,175 275,335 350,420 L0,420 Z"
            fill={`${theme.accentColor}1E`}
          />
        </svg>

        {/* Content Grid layered cleanly above organic blobs */}
        <div
          className="relative z-10 flex-1 grid grid-cols-12 gap-7"
          style={{
            padding: `${Math.max(26, padPx * 0.85)}px ${Math.max(26, padPx * 0.88)}px`,
          }}
        >
          {/* Left 40% Column */}
          <aside className="col-span-5 min-w-0 flex flex-col justify-between">
            <div>
              <div className="flex justify-center mb-5 mt-1">
                {renderPortrait(142, {
                  shape: 'circle',
                  borderColor: '#FFFFFF',
                  borderWidth: 5,
                })}
              </div>

              <div className="mb-7">
                <h3
                  className="uppercase tracking-[0.12em] font-extrabold mb-2.5"
                  style={{
                    fontFamily: fontPair.headingFont,
                    fontSize: `${headingFontSizePx * 0.96}px`,
                    color: theme.primaryColor,
                  }}
                >
                  {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
                </h3>
                {renderContactRows(false, `${theme.primaryColor}16`, theme.primaryColor)}
              </div>

              {leftSections.map((sec) =>
                renderSection(sec, false, {
                  headingVariant: 'default',
                })
              )}
            </div>

            {hasActiveQR && qrConfig && (
              <div className="mt-4 flex justify-start">
                <CVQRCodeBlock
                  config={qrConfig}
                  primaryColor={theme.primaryColor}
                  textColor={theme.textColor}
                  compact
                />
              </div>
            )}
          </aside>

          {/* Right 60% Column */}
          <main className="col-span-7 min-w-0 flex flex-col">
            <header className="text-right mb-8 pt-4 pr-1">
              <h1
                className="uppercase font-extrabold tracking-[0.06em] leading-[1.08] break-words"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${nameFontSizePx * 1.24}px`,
                  color: theme.primaryColor,
                }}
              >
                {firstName}
                {lastName && (
                  <>
                    <br />
                    <span>{lastName}</span>
                  </>
                )}
              </h1>
              {personal.title && (
                <p
                  className="uppercase tracking-[0.16em] font-semibold mt-2"
                  style={{
                    fontSize: `${titleFontSizePx * 0.88}px`,
                    color: theme.accentColor,
                  }}
                >
                  {personal.title}
                </p>
              )}
            </header>

            <div className="flex-1">
              {rightSections.map((sec) =>
                renderSection(sec, true, {
                  headingVariant: 'clean-underline',
                })
              )}
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 11. ART-CORNER-WAVE (Ref 11: Sweeping Gradient Corner Wave + Top-Right Portrait)
  // ===========================================================================
  if (theme.layout === 'art-corner-wave') {
    const leftSections = getSectionsIncluding(['education', 'skills', 'languages']);
    const rightSections = getSectionsExcluding(['summary', 'education', 'skills', 'languages']);
    const gradId = `corner-wave-${theme.primaryColor.replace('#', '')}`;

    return (
      <div className="relative flex flex-col min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Sweeping Multi-Tone Gradient Corner Wave */}
        <svg
          className="absolute top-0 left-0 w-full pointer-events-none"
          style={{ height: `${Math.round(255 * fitFactor)}px` }}
          viewBox="0 0 794 260"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.primaryColor} />
              <stop offset="100%" stopColor={theme.accentColor} />
            </linearGradient>
          </defs>
          {/* Soft outer wave echo */}
          <path
            d="M0,0 L655,0 C595,120 465,195 270,225 C145,244 65,252 0,256 Z"
            fill={`url(#${gradId})`}
            opacity="0.22"
          />
          {/* Main bold curved wave */}
          <path
            d="M0,0 L620,0 C555,112 430,185 245,212 C128,229 52,236 0,240 Z"
            fill={`url(#${gradId})`}
          />
        </svg>

        {/* Top Header Content overlaid on wave + Top-right Portrait */}
        <header
          className="relative z-10 flex items-start justify-between gap-6 shrink-0"
          style={{
            padding: `${Math.round(26 * fitFactor)}px ${Math.max(28, padPx * 0.9)}px ${Math.round(14 * fitFactor)}px`,
            minHeight: `${Math.round(225 * fitFactor)}px`,
          }}
        >
          <div className="max-w-[66%] text-white min-w-0">
            <h1
              className="uppercase font-extrabold tracking-[0.04em] leading-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.16}px`,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="uppercase tracking-[0.14em] text-white/90 font-semibold mt-1"
                style={{ fontSize: `${titleFontSizePx * 0.9}px` }}
              >
                {personal.title}
              </p>
            )}
            {data.visibleSections.summary && data.summary && (
              <p
                className="text-white/90 leading-snug mt-3 max-w-[410px] break-words"
                style={{ fontSize: `${Math.max(9, 9.8 * fitFactor)}px` }}
              >
                {data.summary}
              </p>
            )}
          </div>

          <div className="shrink-0 pt-2">
            {renderPortrait(134, {
              shape: 'circle',
              borderColor: '#FFFFFF',
              borderWidth: 5,
              className: 'shadow-md',
            })}
          </div>
        </header>

        {/* Crisp Two-Column Body Below */}
        <div
          className="relative z-10 flex-1 grid grid-cols-12 gap-7"
          style={{
            padding: `${Math.round(12 * fitFactor)}px ${Math.max(28, padPx * 0.9)}px ${Math.max(24, padPx * 0.78)}px`,
          }}
        >
          <aside className="col-span-5 min-w-0 flex flex-col justify-between">
            <div>
              <div className="mb-5">
                <h3
                  className="uppercase tracking-[0.09em] font-extrabold pb-1 mb-2.5 border-b-[1.5px]"
                  style={{
                    fontFamily: fontPair.headingFont,
                    fontSize: `${headingFontSizePx * 0.96}px`,
                    color: theme.primaryColor,
                    borderColor: `${theme.textColor}35`,
                  }}
                >
                  {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
                </h3>
                {renderContactRows(false, `${theme.primaryColor}18`, theme.primaryColor)}
              </div>

              {leftSections.map((sec) =>
                renderSection(sec, false, {
                  headingVariant: 'clean-underline',
                })
              )}
            </div>

            {hasActiveQR && qrConfig && (
              <div className="mt-4 pt-3 border-t border-slate-200 flex justify-start">
                <CVQRCodeBlock
                  config={qrConfig}
                  primaryColor={theme.primaryColor}
                  textColor={theme.textColor}
                  compact
                />
              </div>
            )}
          </aside>

          <main className="col-span-7 min-w-0">
            {rightSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'clean-underline',
              })
            )}
          </main>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 12. ART-DUAL-TIMELINE (Ref 12: Minimalist Silver Waves + Dual Continuous Vertical Timelines)
  // ===========================================================================
  if (theme.layout === 'art-dual-timeline') {
    const leftSections = getSectionsIncluding(['education', 'skills', 'languages']);
    const rightSections = getSectionsExcluding(['education', 'skills', 'languages']);

    return (
      <div className="relative flex flex-col min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Top-Left & Bottom-Right Soft Minimalist Organic Waves */}
        <svg
          className="absolute top-0 left-0 w-72 h-52 pointer-events-none"
          viewBox="0 0 300 220"
          fill="none"
        >
          <path
            d="M0,0 L240,0 C190,65 110,125 0,195 Z"
            fill={theme.sidebarBgColor}
          />
          <path
            d="M0,0 L285,0 C225,85 130,155 0,215 Z"
            fill={theme.sidebarBgColor}
            opacity="0.45"
          />
        </svg>

        <svg
          className="absolute bottom-0 right-0 w-72 h-56 pointer-events-none"
          viewBox="0 0 300 220"
          fill="none"
        >
          <path
            d="M300,220 L70,220 C135,145 215,90 300,15 Z"
            fill={theme.sidebarBgColor}
          />
        </svg>

        {/* Top Header: Double-Ring Portrait Left + Clean Modern Name Right */}
        <header
          className="relative z-10 flex items-center gap-7 shrink-0"
          style={{
            padding: `${Math.round(28 * fitFactor)}px ${Math.max(28, padPx * 0.9)}px ${Math.round(18 * fitFactor)}px`,
          }}
        >
          <div
            className="rounded-full p-1 shrink-0"
            style={{ border: `1.5px solid ${theme.primaryColor}45` }}
          >
            {renderPortrait(116, {
              shape: 'circle',
              borderColor: '#FFFFFF',
              borderWidth: 4,
            })}
          </div>

          <div className="flex-1 min-w-0">
            <h1
              className="uppercase font-extrabold tracking-[0.08em] leading-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.18}px`,
                color: theme.primaryColor,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="uppercase tracking-[0.22em] font-medium mt-1.5"
                style={{
                  fontSize: `${titleFontSizePx * 0.88}px`,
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

        {/* Dual Continuous Vertical Hairline Timeline Columns */}
        <div
          className="relative z-10 flex-1 grid grid-cols-12 gap-7"
          style={{
            padding: `${Math.round(10 * fitFactor)}px ${Math.max(28, padPx * 0.9)}px ${Math.max(26, padPx * 0.85)}px`,
          }}
        >
          {/* Left Timeline Column */}
          <aside
            className="col-span-5 min-w-0 border-l pl-4 flex flex-col justify-between"
            style={{ borderColor: `${theme.primaryColor}35` }}
          >
            <div>
              <div className="mb-5">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                  <h3
                    className="uppercase tracking-[0.1em] font-extrabold"
                    style={{
                      fontFamily: fontPair.headingFont,
                      fontSize: `${headingFontSizePx * 0.94}px`,
                      color: theme.primaryColor,
                    }}
                  >
                    {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
                  </h3>
                </div>
                {renderContactRows(false, `${theme.primaryColor}12`, theme.primaryColor)}
              </div>

              {leftSections.map((sec) =>
                renderSection(sec, false, {
                  headingVariant: 'timeline-dot',
                })
              )}
            </div>

            {hasActiveQR && qrConfig && qrPos !== 'header-right' && (
              <div className="mt-4 flex justify-start">
                <CVQRCodeBlock
                  config={qrConfig}
                  primaryColor={theme.primaryColor}
                  textColor={theme.textColor}
                  compact
                />
              </div>
            )}
          </aside>

          {/* Right Timeline Column */}
          <main
            className="col-span-7 min-w-0 border-l pl-4"
            style={{ borderColor: `${theme.primaryColor}35` }}
          >
            {rightSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'timeline-dot',
              })
            )}
          </main>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 13. ART-EXECUTIVE-STRIP (Ref 13: Crimson Executive Header + Dark Charcoal Contact Strip)
  // ===========================================================================
  if (theme.layout === 'art-executive-strip') {
    return (
      <div className="flex flex-col min-h-[1122px] w-full bg-white overflow-hidden">
        {/* Deep Colored Full-Width Executive Header */}
        <header
          className="flex items-center gap-6 text-white shrink-0"
          style={{
            backgroundColor: theme.primaryColor,
            padding: `${Math.round(24 * fitFactor)}px ${Math.max(30, padPx * 0.95)}px`,
          }}
        >
          {renderPortrait(94, {
            shape: 'square',
            borderColor: '#FFFFFF',
            borderWidth: 3,
            bgFallback: 'rgba(255,255,255,0.16)',
            textFallback: '#FFFFFF',
          })}

          <div className="flex-1 min-w-0">
            <h1
              className="uppercase font-extrabold tracking-[0.06em] leading-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.2}px`,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="uppercase tracking-[0.18em] text-white/90 font-medium mt-1.5"
                style={{ fontSize: `${titleFontSizePx * 0.92}px` }}
              >
                {personal.title}
              </p>
            )}
          </div>

          {hasActiveQR && qrConfig && (
            <CVQRCodeBlock
              config={qrConfig}
              primaryColor={theme.primaryColor}
              textColor={theme.textColor}
              compact
            />
          )}
        </header>

        {/* Sleek Dark Charcoal Horizontal Contact Strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 text-white shrink-0"
          style={{
            backgroundColor: theme.sidebarBgColor,
            padding: `${Math.round(10 * fitFactor)}px ${Math.max(30, padPx * 0.95)}px`,
            fontSize: `${Math.max(8.8, 9.5 * fitFactor)}px`,
          }}
        >
          {getContactEntries()
            .slice(0, 4)
            .map((entry, idx) => (
              <div key={idx} className="flex items-center gap-1.5 min-w-0">
                <span className="text-white/80 shrink-0">{entry.icon}</span>
                <span className="truncate text-white/95">{entry.value}</span>
              </div>
            ))}
        </div>

        {/* Clean Single-Column Executive Body */}
        <main
          className="flex-1 min-w-0"
          style={{
            padding: `${Math.max(20, padPx * 0.72)}px ${Math.max(30, padPx * 0.95)}px`,
          }}
        >
          {data.sectionOrder.map((sec) =>
            renderSection(sec, true, {
              headingVariant: 'clean-underline',
            })
          )}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 14. ART-FLOATING-BANNER (Ref 14: Dark Charcoal Sidebar + Overlapping Floating Sage Card)
  // ===========================================================================
  const leftDarkSections = getSectionsIncluding(['skills', 'languages', 'certificates']);
  const rightMainSections = getSectionsExcluding(['skills', 'languages', 'certificates']);

  return (
    <div className="relative flex min-h-[1122px] w-full bg-white overflow-hidden">
      {/* Left 35% Full-Height Dark Charcoal Sidebar */}
      <aside
        className="w-[35%] shrink-0 flex flex-col justify-between text-white min-w-0"
        style={{
          backgroundColor: theme.sidebarBgColor,
          paddingTop: `${Math.round(188 * fitFactor)}px`,
          paddingLeft: `${Math.max(20, padPx * 0.65)}px`,
          paddingRight: `${Math.max(20, padPx * 0.65)}px`,
          paddingBottom: `${Math.max(22, padPx * 0.75)}px`,
        }}
      >
        <div>
          <div className="mb-5">
            <div
              className="uppercase font-extrabold tracking-[0.12em] pb-1.5 mb-2.5 border-b border-white/20"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${headingFontSizePx * 0.92}px`,
                color: theme.accentColor,
              }}
            >
              {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
            </div>
            {renderContactRows(true, theme.primaryColor, '#FFFFFF')}
          </div>

          {leftDarkSections.map((sec) =>
            renderSection(sec, false, {
              darkSurface: true,
              headingVariant: 'clean-underline',
            })
          )}
        </div>

        {hasActiveQR && qrConfig && (
          <div className="mt-5 flex justify-center">
            <CVQRCodeBlock
              config={qrConfig}
              primaryColor={theme.primaryColor}
              textColor={theme.textColor}
              compact
            />
          </div>
        )}
      </aside>

      {/* Right 65% Clean White Main Column */}
      <main
        className="flex-1 min-w-0 bg-white"
        style={{
          paddingTop: `${Math.round(188 * fitFactor)}px`,
          paddingLeft: `${Math.max(24, padPx * 0.8)}px`,
          paddingRight: `${Math.max(26, padPx * 0.85)}px`,
          paddingBottom: `${Math.max(22, padPx * 0.75)}px`,
        }}
      >
        {rightMainSections.map((sec) =>
          renderSection(sec, true, {
            headingVariant: 'solid-block',
          })
        )}
      </main>

      {/* Signature Floating White-Bordered Colored Header Banner Spanning Both Columns */}
      <header
        className="absolute z-20 flex items-center gap-5 text-white shadow-md"
        style={{
          top: `${Math.round(26 * fitFactor)}px`,
          left: `${Math.round(28 * fitFactor)}px`,
          right: `${Math.round(28 * fitFactor)}px`,
          minHeight: `${Math.round(134 * fitFactor)}px`,
          backgroundColor: theme.primaryColor,
          border: '6px solid #FFFFFF',
          borderRadius: '4px',
          padding: `${Math.round(14 * fitFactor)}px ${Math.round(22 * fitFactor)}px`,
        }}
      >
        {renderPortrait(98, {
          shape: 'circle',
          borderColor: '#FFFFFF',
          borderWidth: 4,
          bgFallback: 'rgba(255,255,255,0.16)',
          textFallback: '#FFFFFF',
        })}

        <div className="flex-1 min-w-0">
          <h1
            className="uppercase font-extrabold tracking-[0.06em] leading-tight break-words"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${nameFontSizePx * 1.14}px`,
            }}
          >
            {personal.fullName || 'Ad Soyad'}
          </h1>
          {personal.title && (
            <p
              className="uppercase tracking-[0.16em] text-white/90 font-semibold mt-1"
              style={{ fontSize: `${titleFontSizePx * 0.88}px` }}
            >
              {personal.title}
            </p>
          )}
          <div className="mt-2 pt-2 border-t border-white/25 flex flex-wrap gap-x-4 gap-y-0.5 text-[0.82em] text-white/90">
            {getContactEntries()
              .slice(0, 3)
              .map((c, idx) => (
                <span key={idx} className="truncate">
                  {c.value}
                </span>
              ))}
          </div>
        </div>
      </header>
    </div>
  );
};
