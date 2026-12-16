import React from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Globe,
  GraduationCap,
  HeartHandshake,
  Languages,
  Layers,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import {
  CVData,
  CVLanguage,
  CVTheme,
  SectionKey,
} from '../types/cv';
import { FONT_PAIRINGS } from '../data/templates';
import { CVQRCodeBlock } from './CVQRCodeBlock';
import {
  SIGNATURE_LAYOUT_IDS,
  SignatureCVLayouts,
} from './SignatureCVLayouts';

export type ArtisticHeadingVariant =
  | 'default'
  | 'icon-badge'
  | 'bauhaus-bar'
  | 'bauhaus-framed'
  | 'numbered'
  | 'wave-clean'
  | 'chevron-rule'
  | 'atelier-serif'
  | 'duotone-bar'
  | 'pill-flush-left'
  | 'pill-flush-right'
  | 'pill-outline'
  | 'solid-block'
  | 'crescent-left'
  | 'crescent-right'
  | 'editorial-serif'
  | 'timeline-dot'
  | 'dot-divider'
  | 'clean-underline';

export interface ArtisticRenderOptions {
  darkSurface?: boolean;
  headingVariant?: ArtisticHeadingVariant;
  sectionIndex?: number;
  forceOutlinedChips?: boolean;
  forceDotSkills?: boolean;
  bauhausSquareMarker?: boolean;
  chevronTimeline?: boolean;
}

interface ArtisticCVLayoutsProps {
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

export function getSectionIcon(key: SectionKey, sizeClass = 'w-2.5 h-2.5') {
  switch (key) {
    case 'summary':
      return <User className={sizeClass} />;
    case 'experience':
      return <Briefcase className={sizeClass} />;
    case 'education':
      return <GraduationCap className={sizeClass} />;
    case 'projects':
      return <Code2 className={sizeClass} />;
    case 'skills':
      return <Sparkles className={sizeClass} />;
    case 'languages':
      return <Languages className={sizeClass} />;
    case 'certificates':
      return <Award className={sizeClass} />;
    case 'activities':
      return <HeartHandshake className={sizeClass} />;
    case 'awards':
      return <Trophy className={sizeClass} />;
    case 'publications':
      return <BookOpen className={sizeClass} />;
    case 'references':
      return <Users className={sizeClass} />;
    case 'customSections':
      return <Layers className={sizeClass} />;
  }
}

export function getInitials(fullName: string): string {
  const parts = (fullName || 'CV')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const ArtisticCVLayouts: React.FC<ArtisticCVLayoutsProps> = ({
  data,
  theme,
  cvLanguage,
  fitFactor,
  headingFontSizePx,
  nameFontSizePx,
  titleFontSizePx,
  padPx,
  sectionGapPx,
  contactItems,
  renderSection,
}) => {
  const fontPair =
    FONT_PAIRINGS.find((f) => f.id === theme.fontPairing) || FONT_PAIRINGS[0];
  const { personal } = data;
  const qrConfig = theme.qrCode;
  const hasActiveQR = Boolean(qrConfig?.enabled && qrConfig?.url?.trim());
  const qrPos = qrConfig?.position || 'footer-corner';

  if (SIGNATURE_LAYOUT_IDS.has(theme.layout)) {
    return (
      <SignatureCVLayouts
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
    );
  }

  const certPlacement = theme.certificatePlacement || 'main-grid';

  const renderPortrait = (
    sizePx: number,
    options?: {
      borderColor?: string;
      borderWidth?: number;
      shape?: 'circle' | 'rounded' | 'arch';
      bgFallback?: string;
      textFallback?: string;
      heightPx?: number;
      className?: string;
    }
  ) => {
    const w = Math.round(sizePx * fitFactor);
    const h = Math.round((options?.heightPx ?? sizePx) * fitFactor);
    const shape = options?.shape ?? 'circle';
    const radiusStyle: React.CSSProperties =
      shape === 'arch'
        ? {
            borderTopLeftRadius: `${Math.round(w / 2)}px`,
            borderTopRightRadius: `${Math.round(w / 2)}px`,
            borderBottomLeftRadius: '6px',
            borderBottomRightRadius: '6px',
          }
        : shape === 'rounded'
        ? { borderRadius: '14px' }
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
          backgroundColor: options?.bgFallback ?? `${theme.accentColor}22`,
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

  const renderContactRows = (
    darkSurface: boolean,
    iconBgColor: string,
    iconFgColor: string
  ) => {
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
              className="text-[0.9em] leading-snug break-all min-w-0"
              style={{ color: darkSurface ? '#E5E7EB' : theme.textColor }}
            >
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // Helper to filter sections for artistic columns
  const getSectionsExcluding = (excluded: SectionKey[]) =>
    data.sectionOrder.filter((k) => !excluded.includes(k));
  const getSectionsIncluding = (included: SectionKey[]) =>
    data.sectionOrder.filter((k) => included.includes(k));

  // ===========================================================================
  // 1. ART-ARCH-CAPSULE (Inspired by Example 1: Noel Taylor)
  // ===========================================================================
  if (theme.layout === 'art-arch-capsule') {
    const leftDomeSections = getSectionsIncluding(['education', 'languages']);
    const rightMainSections = getSectionsExcluding(['education', 'languages']);

    return (
      <div className="flex h-full min-h-[1122px] w-full bg-white">
        {/* Left Inset Architectural Column */}
        <aside className="w-[36%] shrink-0 pl-[24px] pr-[8px] flex flex-col justify-between h-full min-w-0">
          {/* Top Dark Header + Portrait Dome */}
          <div
            className="relative flex flex-col items-center text-center pt-7 pb-5 px-4 shrink-0"
            style={{
              backgroundColor: theme.primaryColor,
              color: '#FFFFFF',
              borderBottomLeftRadius: '130px',
              borderBottomRightRadius: '130px',
            }}
          >
            <h1
              className="uppercase tracking-[0.07em] font-extrabold break-words w-full"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${Math.min(20, nameFontSizePx * 0.88)}px`,
                lineHeight: 1.15,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="mt-1 uppercase tracking-[0.12em] text-white/75 break-words w-full"
                style={{ fontSize: `${Math.max(8, titleFontSizePx * 0.72)}px` }}
              >
                {personal.title}
              </p>
            )}
            <div className="mt-4">
              {renderPortrait(132, {
                borderColor: '#FFFFFF',
                borderWidth: 5,
                bgFallback: 'rgba(255,255,255,0.14)',
                textFallback: '#FFFFFF',
              })}
            </div>
          </div>

          {/* Middle Crisp White Contact Breathing Band */}
          <div className="py-4 px-2.5 shrink-0">
            <div className="flex items-center gap-2 mb-2.5">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-white"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <User className="w-2.5 h-2.5" />
              </span>
              <h3
                className="uppercase tracking-[0.08em] font-bold"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${headingFontSizePx * 0.94}px`,
                  color: theme.primaryColor,
                }}
              >
                {cvLanguage === 'en' ? 'Contact Me' : 'İletişim'}
              </h3>
            </div>
            {renderContactRows(false, theme.primaryColor, '#FFFFFF')}
          </div>

          {/* Bottom Arched Dark Dome Capsule */}
          <div
            className="flex-1 px-5 pt-11 pb-6 min-w-0 flex flex-col justify-between"
            style={{
              backgroundColor: theme.primaryColor,
              color: '#FFFFFF',
              borderTopLeftRadius: '132px',
              borderTopRightRadius: '132px',
            }}
          >
            <div className="space-y-1">
              {leftDomeSections.map((sec) =>
                renderSection(sec, false, {
                  darkSurface: true,
                  headingVariant: 'icon-badge',
                })
              )}
            </div>
            {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
              <div className="mt-3 pt-2 flex justify-center">
                <CVQRCodeBlock
                  config={qrConfig}
                  primaryColor={theme.primaryColor}
                  textColor={theme.primaryColor}
                  compact
                  onDarkBackground
                />
              </div>
            )}
          </div>
        </aside>

        {/* Right Clean White Main Canvas */}
        <main
          className="flex-1 min-w-0 h-full"
          style={{ padding: `${Math.max(24, padPx * 0.85)}px ${padPx}px` }}
        >
          {hasActiveQR && qrConfig && qrPos === 'header-right' && (
            <div className="float-right ml-3 mb-2">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
          {rightMainSections.map((sec) =>
            renderSection(sec, true, {
              darkSurface: false,
              headingVariant: 'icon-badge',
            })
          )}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 2. ART-MEDALLION-BAND (Inspired by Example 2: Pelin Aydın)
  // ===========================================================================
  if (theme.layout === 'art-medallion-band') {
    const rightColKeys: SectionKey[] = ['education', 'skills', 'languages'];
    const leftMainSections = getSectionsExcluding(rightColKeys);
    const rightSideSections = getSectionsIncluding(rightColKeys);

    return (
      <div className="h-full min-h-[1122px] flex flex-col w-full">
        {/* Soft Pastel Horizontal Band */}
        <div
          className="w-full shrink-0 relative"
          style={{
            height: `${Math.round(92 * fitFactor)}px`,
            backgroundColor: theme.sidebarBgColor,
          }}
        >
          <div
            className="w-full h-[3px]"
            style={{ backgroundColor: theme.accentColor }}
          />
          {hasActiveQR && qrConfig && qrPos === 'header-right' && (
            <div className="absolute right-6 top-3">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
        </div>

        {/* Floating Halo Portrait Medallion + Centered Editorial Identity */}
        <header className="flex flex-col items-center text-center px-10 shrink-0">
          <div
            style={{ marginTop: `-${Math.round(56 * fitFactor)}px` }}
            className="relative z-10"
          >
            {renderPortrait(112, {
              borderColor: theme.paperBgColor || '#FFFFFF',
              borderWidth: 5,
              bgFallback: theme.primaryColor,
              textFallback: '#FFFFFF',
              className: 'shadow-sm',
            })}
          </div>
          <h1
            className="mt-2.5 font-bold tracking-tight break-words"
            style={{
              fontFamily: fontPair.headingFont,
              fontSize: `${nameFontSizePx * 1.06}px`,
              color: theme.primaryColor,
              lineHeight: 1.15,
            }}
          >
            {personal.fullName || 'Ad Soyad'}
          </h1>
          {personal.title && (
            <p
              className="mt-1 uppercase tracking-[0.2em] font-medium break-words"
              style={{
                fontSize: `${Math.max(8.5, titleFontSizePx * 0.78)}px`,
                color: theme.accentColor,
              }}
            >
              {personal.title}
            </p>
          )}
          {contactItems.length > 0 && (
            <div
              className="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[0.88em] opacity-75"
              style={{ color: theme.textColor }}
            >
              {contactItems.slice(0, 5).map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span>·</span>}
                  <span className="break-all">{item}</span>
                </React.Fragment>
              ))}
            </div>
          )}
          <div
            className="w-full mt-3.5 border-b"
            style={{ borderColor: `${theme.primaryColor}22` }}
          />
        </header>

        {/* Balanced 2-Column Editorial Canvas */}
        <div
          className="grid grid-cols-12 gap-7 flex-1 min-h-0"
          style={{
            padding: `${Math.max(16, padPx * 0.6)}px ${Math.max(28, padPx * 0.95)}px`,
          }}
        >
          <div className="col-span-7 min-w-0">
            {leftMainSections.map((sec) => renderSection(sec, true))}
          </div>
          <div className="col-span-5 min-w-0">
            {rightSideSections.map((sec) =>
              renderSection(sec, false, {
                forceOutlinedChips: sec === 'skills',
              })
            )}
            {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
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
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 3. ART-CHEVRON-BANNER (Inspired by Example 3: Berre Durak)
  // ===========================================================================
  if (theme.layout === 'art-chevron-banner') {
    const leftSideKeys: SectionKey[] = ['education', 'skills', 'languages'];
    const leftSideSections = getSectionsIncluding(leftSideKeys);
    const rightMainSections = getSectionsExcluding(leftSideKeys);
    const bannerH = Math.round(134 * fitFactor);
    const chevronDrop = Math.round(34 * fitFactor);

    return (
      <div className="relative h-full min-h-[1122px] flex w-full">
        {/* Left Warm Sand Column */}
        <aside
          className="w-[33%] shrink-0 h-full min-w-0 relative flex flex-col"
          style={{ backgroundColor: theme.sidebarBgColor }}
        >
          {/* Dark Top Block + Sharp Downward V-Chevron SVG */}
          <div
            className="relative w-full shrink-0 flex items-center justify-center"
            style={{ height: `${bannerH + chevronDrop}px` }}
          >
            <svg
              viewBox={`0 0 262 ${bannerH + chevronDrop}`}
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
            >
              <polygon
                points={`0,0 262,0 262,${bannerH} 131,${bannerH + chevronDrop} 0,${bannerH}`}
                fill={theme.primaryColor}
              />
            </svg>
            <div
              className="relative z-10"
              style={{ marginTop: `-${Math.round(chevronDrop * 0.35)}px` }}
            >
              {renderPortrait(102, {
                borderColor: 'rgba(255,255,255,0.22)',
                borderWidth: 3,
                bgFallback: 'rgba(255,255,255,0.14)',
                textFallback: '#FFFFFF',
              })}
            </div>
          </div>

          {/* Warm Sand Sidebar Content */}
          <div className="px-5 pt-3 pb-6 flex-1 flex flex-col justify-between min-w-0">
            <div>
              <div style={{ marginBottom: `${sectionGapPx}px` }}>
                <h3
                  className="font-bold mb-2.5"
                  style={{
                    fontFamily: fontPair.headingFont,
                    fontSize: `${headingFontSizePx}px`,
                    color: theme.primaryColor,
                  }}
                >
                  {cvLanguage === 'en' ? 'Contact Info' : 'İrtibat Bilgileri'}
                </h3>
                {renderContactRows(false, theme.primaryColor, '#FFFFFF')}
              </div>

              {leftSideSections.map((sec) =>
                renderSection(sec, false, {
                  chevronTimeline: sec === 'education',
                })
              )}
            </div>

            {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
              <div className="mt-4 pt-3 border-t border-black/10 flex justify-center">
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

        {/* Right Crisp White Column */}
        <main className="w-[67%] flex-1 h-full min-w-0 flex flex-col">
          {/* Matching Dark Right Top Banner */}
          <header
            className="w-full shrink-0 flex items-center justify-between gap-4 px-8"
            style={{
              height: `${bannerH}px`,
              backgroundColor: theme.primaryColor,
              color: '#FFFFFF',
            }}
          >
            <div className="min-w-0 flex-1">
              <h1
                className="font-semibold tracking-tight break-words"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${nameFontSizePx * 1.18}px`,
                  lineHeight: 1.12,
                }}
              >
                {personal.fullName || 'Ad Soyad'}
              </h1>
              {personal.title && (
                <p
                  className="mt-1.5 text-white/80 font-normal break-words"
                  style={{ fontSize: `${titleFontSizePx}px` }}
                >
                  {personal.title}
                </p>
              )}
            </div>
            {hasActiveQR && qrConfig && qrPos === 'header-right' && (
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.primaryColor}
                compact
                onDarkBackground
              />
            )}
          </header>

          {/* Right Main Sections */}
          <div
            className="flex-1 min-w-0"
            style={{ padding: `${Math.max(20, padPx * 0.72)}px ${padPx}px` }}
          >
            {rightMainSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'chevron-rule',
              })
            )}
          </div>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 4. ART-BAUHAUS-RIBBON (Inspired by Example 4: Kelly White)
  // ===========================================================================
  if (theme.layout === 'art-bauhaus-ribbon') {
    const rightDarkKeys: SectionKey[] =
      certPlacement === 'sidebar'
        ? ['skills', 'languages', 'certificates']
        : ['skills', 'languages'];
    const rightDarkSections = getSectionsIncluding(rightDarkKeys);
    const leftMainSections = getSectionsExcluding(rightDarkKeys);
    const ribbonTop = Math.round(42 * fitFactor);
    const ribbonH = Math.round(78 * fitFactor);
    const headerZoneH = Math.round(154 * fitFactor);
    const darkColBg = theme.primaryColor;

    return (
      <div className="relative h-full min-h-[1122px] w-full flex">
        {/* Continuous Vivid Horizontal Color Ribbon Across Both Columns */}
        <div
          className="absolute left-0 right-0 z-10 flex items-center"
          style={{
            top: `${ribbonTop}px`,
            height: `${ribbonH}px`,
            backgroundColor: theme.accentColor,
            paddingLeft: `${Math.round(188 * fitFactor)}px`,
            paddingRight: '28px',
          }}
        >
          <div className="min-w-0 flex-1">
            <h1
              className="uppercase font-extrabold tracking-[0.06em] text-white break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.04}px`,
                lineHeight: 1.1,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="mt-1 uppercase tracking-[0.14em] text-white/90 font-semibold break-words"
                style={{ fontSize: `${Math.max(8.5, titleFontSizePx * 0.8)}px` }}
              >
                {personal.title}
              </p>
            )}
          </div>
          {hasActiveQR && qrConfig && qrPos === 'header-right' && (
            <div className="shrink-0 ml-2">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.primaryColor}
                compact
                onDarkBackground
              />
            </div>
          )}
        </div>

        {/* Oversized Sculptural Portrait Overlapping the Vivid Ribbon */}
        <div
          className="absolute z-20"
          style={{
            top: `${Math.round(14 * fitFactor)}px`,
            left: `${Math.round(28 * fitFactor)}px`,
          }}
        >
          <div
            className="rounded-full p-[3px]"
            style={{ backgroundColor: darkColBg }}
          >
            {renderPortrait(130, {
              borderColor: '#FFFFFF',
              borderWidth: 3,
              bgFallback: theme.accentColor,
              textFallback: '#FFFFFF',
            })}
          </div>
        </div>

        {/* Left 65% Crisp White Canvas */}
        <main className="w-[65%] flex-1 h-full flex flex-col justify-between min-w-0 bg-white">
          <div
            className="min-w-0"
            style={{
              paddingTop: `${headerZoneH}px`,
              paddingLeft: `${Math.max(22, padPx * 0.72)}px`,
              paddingRight: `${Math.max(22, padPx * 0.72)}px`,
              paddingBottom: '16px',
            }}
          >
            {leftMainSections.map((sec) =>
              renderSection(sec, true, {
                headingVariant: 'bauhaus-bar',
                bauhausSquareMarker: true,
              })
            )}
          </div>
          {/* Bottom Matching Accent Bar */}
          <div
            className="w-full shrink-0"
            style={{
              height: `${Math.round(14 * fitFactor)}px`,
              backgroundColor: theme.accentColor,
            }}
          />
        </main>

        {/* Right 35% High-Contrast Dark Charcoal Column */}
        <aside
          className="w-[35%] shrink-0 h-full flex flex-col justify-between min-w-0 text-white"
          style={{
            backgroundColor: darkColBg,
            paddingTop: `${headerZoneH}px`,
            paddingLeft: '22px',
            paddingRight: '22px',
            paddingBottom: '24px',
          }}
        >
          <div className="space-y-4">
            {/* Accent-Framed Contact Heading */}
            <div>
              <div
                className="text-center uppercase tracking-[0.14em] font-bold py-1.5 mb-3"
                style={{
                  border: `1.5px solid ${theme.accentColor}`,
                  fontFamily: fontPair.headingFont,
                  fontSize: `${headingFontSizePx * 0.9}px`,
                  color: '#FFFFFF',
                }}
              >
                {cvLanguage === 'en' ? 'Contact Me' : 'İletişim'}
              </div>
              {renderContactRows(true, theme.accentColor, darkColBg)}
            </div>

            {rightDarkSections.map((sec) =>
              renderSection(sec, false, {
                darkSurface: true,
                headingVariant: 'bauhaus-framed',
              })
            )}
          </div>

          <div className="pt-3 border-t border-white/20 flex flex-col items-center gap-2">
            {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' ? (
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.primaryColor}
                compact
                onDarkBackground
              />
            ) : (
              <div className="flex items-center gap-2.5 text-[9px] tracking-[0.2em] uppercase text-white/60">
                <span
                  className="w-2 h-2 inline-block"
                  style={{ backgroundColor: theme.accentColor }}
                />
                <span>{personal.location || 'PORTFOLYO'}</span>
              </div>
            )}
          </div>
        </aside>
      </div>
    );
  }

  // ===========================================================================
  // 5. ART-WAVE-DOME (Inspired by Example 5: Paul Smith)
  // ===========================================================================
  if (theme.layout === 'art-wave-dome') {
    const leftKeys: SectionKey[] =
      certPlacement === 'sidebar'
        ? ['skills', 'languages', 'certificates']
        : ['skills', 'languages'];
    const leftSections = getSectionsIncluding(leftKeys);
    const rightSections = getSectionsExcluding(leftKeys);
    const waveH = Math.round(166 * fitFactor);

    return (
      <div className="flex h-full min-h-[1122px] w-full bg-white">
        {/* Left Cool Gray Sidebar with Concave SVG Wave Dome */}
        <aside
          className="w-[34%] shrink-0 h-full flex flex-col min-w-0"
          style={{ backgroundColor: theme.sidebarBgColor }}
        >
          {/* Curved Wave Dome Header */}
          <div
            className="relative w-full shrink-0 flex flex-col items-center pt-6"
            style={{ height: `${waveH + Math.round(44 * fitFactor)}px` }}
          >
            <svg
              viewBox="0 0 270 170"
              preserveAspectRatio="none"
              className="absolute top-0 left-0 w-full"
              style={{ height: `${waveH}px` }}
            >
              <path
                d="M0,0 L270,0 L270,142 Q135,192 0,142 Z"
                fill={theme.primaryColor}
              />
            </svg>
            <div className="relative z-10 text-center px-4">
              <h1
                className="font-bold text-white tracking-tight break-words"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${Math.min(20, nameFontSizePx * 0.9)}px`,
                  lineHeight: 1.15,
                }}
              >
                {personal.fullName || 'Ad Soyad'}
              </h1>
              {personal.title && (
                <p
                  className="mt-1 text-white/80 font-medium break-words"
                  style={{ fontSize: `${Math.max(8.2, titleFontSizePx * 0.74)}px` }}
                >
                  {personal.title}
                </p>
              )}
            </div>
            <div className="relative z-10 mt-3.5">
              {renderPortrait(114, {
                borderColor: '#FFFFFF',
                borderWidth: 4,
                bgFallback: theme.accentColor,
                textFallback: '#FFFFFF',
                className: 'shadow-md',
              })}
            </div>
          </div>

          {/* Left Sidebar Body */}
          <div className="px-5 pt-2 pb-6 flex-1 flex flex-col justify-between min-w-0">
            <div>
              <div style={{ marginBottom: `${sectionGapPx}px` }}>
                <h3
                  className="font-bold pb-1.5 mb-2.5 border-b"
                  style={{
                    fontFamily: fontPair.headingFont,
                    fontSize: `${headingFontSizePx}px`,
                    color: theme.primaryColor,
                    borderColor: `${theme.primaryColor}28`,
                  }}
                >
                  {cvLanguage === 'en' ? 'Personal details' : 'Kişisel Bilgiler'}
                </h3>
                {renderContactRows(false, `${theme.primaryColor}18`, theme.primaryColor)}
              </div>

              {leftSections.map((sec) =>
                renderSection(sec, false, {
                  headingVariant: 'wave-clean',
                  forceDotSkills: sec === 'skills',
                })
              )}
            </div>

            {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
              <div className="mt-4 pt-3 border-t border-slate-300/60 flex justify-center">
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

        {/* Right Crisp White Main Canvas */}
        <main
          className="w-[66%] flex-1 h-full min-w-0"
          style={{ padding: `${Math.max(24, padPx * 0.85)}px ${padPx}px` }}
        >
          {hasActiveQR && qrConfig && qrPos === 'header-right' && (
            <div className="float-right ml-3 mb-2">
              <CVQRCodeBlock
                config={qrConfig}
                primaryColor={theme.primaryColor}
                textColor={theme.textColor}
                compact
              />
            </div>
          )}
          {rightSections.map((sec) =>
            renderSection(sec, true, {
              headingVariant: 'wave-clean',
            })
          )}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 6. ART-DIAGONAL-SLASH (Creative Derivative 1: Avant-Garde Diagonal Cut)
  // ===========================================================================
  if (theme.layout === 'art-diagonal-slash') {
    const sideKeys: SectionKey[] =
      certPlacement === 'sidebar'
        ? ['skills', 'languages', 'certificates']
        : ['skills', 'languages'];
    const sideSections = getSectionsIncluding(sideKeys);
    const mainSections = getSectionsExcluding(sideKeys);
    const headerH = Math.round(154 * fitFactor);

    return (
      <div className="h-full min-h-[1122px] w-full flex flex-col bg-white">
        {/* Diagonal Geometric SVG Header */}
        <header
          className="relative w-full shrink-0 overflow-hidden"
          style={{ height: `${headerH}px` }}
        >
          <svg
            viewBox="0 0 794 160"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <polygon points="0,0 794,0 794,96 0,154" fill={theme.primaryColor} />
            <polygon points="0,148 794,90 794,100 0,158" fill={theme.accentColor} />
          </svg>

          <div
            className="relative z-10 h-full flex items-center justify-between gap-6"
            style={{ padding: `0 ${padPx}px ${Math.round(16 * fitFactor)}px ${padPx}px` }}
          >
            <div className="min-w-0 flex-1 text-white">
              <div
                className="text-[9px] uppercase tracking-[0.26em] font-semibold mb-1"
                style={{ color: theme.accentColor }}
              >
                {cvLanguage === 'en' ? 'CURRICULUM VITAE' : 'ÖZGEÇMİŞ & PORTFOLYO'}
              </div>
              <h1
                className="font-extrabold tracking-tight break-words"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${nameFontSizePx * 1.15}px`,
                  lineHeight: 1.1,
                }}
              >
                {personal.fullName || 'Ad Soyad'}
              </h1>
              {personal.title && (
                <p
                  className="mt-1.5 text-white/85 font-medium break-words"
                  style={{ fontSize: `${titleFontSizePx * 0.96}px` }}
                >
                  {personal.title}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.86em] text-white/75">
                {contactItems.slice(0, 4).map((c, idx) => (
                  <span key={idx} className="break-all">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 mt-2">
              {renderPortrait(98, {
                borderColor: '#FFFFFF',
                borderWidth: 4,
                bgFallback: theme.accentColor,
                textFallback: '#FFFFFF',
                className: 'shadow-lg',
              })}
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
          </div>
        </header>

        {/* Numbered Avant-Garde 2-Column Body */}
        <div
          className="grid grid-cols-12 gap-6 flex-1 min-h-0"
          style={{ padding: `${Math.max(16, padPx * 0.55)}px ${padPx}px` }}
        >
          <div className="col-span-8 min-w-0">
            {mainSections.map((sec, idx) =>
              renderSection(sec, true, {
                headingVariant: 'numbered',
                sectionIndex: idx + 1,
              })
            )}
          </div>
          <aside
            className="col-span-4 rounded-xl p-4 min-w-0 border-t-[3px] flex flex-col justify-between"
            style={{
              backgroundColor: theme.sidebarBgColor,
              borderTopColor: theme.accentColor,
            }}
          >
            <div>
              {sideSections.map((sec) => renderSection(sec, false))}
              {contactItems.length > 4 && (
                <div className="mt-3 pt-3 border-t border-black/10 space-y-1 text-[0.88em]">
                  <div
                    className="font-bold uppercase tracking-wider text-[0.85em]"
                    style={{ color: theme.primaryColor }}
                  >
                    {cvLanguage === 'en' ? 'Links' : 'Bağlantılar'}
                  </div>
                  {contactItems.slice(3).map((c, i) => (
                    <div key={i} className="break-all opacity-80">
                      {c}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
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
        </div>
      </div>
    );
  }

  // ===========================================================================
  // 7. ART-ATELIER-FRAME (Creative Derivative 2: Museum Monograph + Arch Window)
  // ===========================================================================
  if (theme.layout === 'art-atelier-frame') {
    const rightKeys: SectionKey[] = ['education', 'skills', 'languages'];
    const leftSections = getSectionsExcluding(rightKeys);
    const rightSections = getSectionsIncluding(rightKeys);

    return (
      <div
        className="relative h-full min-h-[1122px] w-full flex flex-col"
        style={{ backgroundColor: theme.paperBgColor || '#FCF9F5' }}
      >
        {/* Double Architectural Gallery Hairline Frame */}
        <div
          className="pointer-events-none absolute inset-[14px] border"
          style={{ borderColor: `${theme.primaryColor}35` }}
        />
        <div
          className="pointer-events-none absolute inset-[19px] border"
          style={{ borderColor: `${theme.accentColor}45` }}
        />

        {/* Editorial Masthead + Tall Arched Portrait Window */}
        <header
          className="relative z-10 flex items-end justify-between gap-6 border-b"
          style={{
            marginLeft: '36px',
            marginRight: '36px',
            paddingTop: `${Math.round(30 * fitFactor)}px`,
            paddingBottom: `${Math.round(16 * fitFactor)}px`,
            borderColor: `${theme.primaryColor}30`,
          }}
        >
          <div className="min-w-0 flex-1">
            <div
              className="text-[9px] uppercase tracking-[0.3em] font-semibold mb-1.5"
              style={{ color: theme.accentColor }}
            >
              {cvLanguage === 'en' ? 'MONOGRAPH · RESUME' : 'ATÖLYE · ÖZGEÇMİŞ'}
            </div>
            <h1
              className="font-bold tracking-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.24}px`,
                color: theme.primaryColor,
                lineHeight: 1.08,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            {personal.title && (
              <p
                className="mt-1.5 italic font-medium break-words"
                style={{
                  fontFamily: fontPair.headingFont,
                  fontSize: `${titleFontSizePx * 1.02}px`,
                  color: theme.accentColor,
                }}
              >
                {personal.title}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.88em] opacity-80">
              {contactItems.map((c, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span style={{ color: theme.accentColor }}>·</span>}
                  <span className="break-all">{c}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-end gap-3 shrink-0">
            {renderPortrait(88, {
              heightPx: 108,
              shape: 'arch',
              borderColor: theme.accentColor,
              borderWidth: 2,
              bgFallback: theme.sidebarBgColor,
              textFallback: theme.primaryColor,
            })}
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

        {/* Two-Column Gallery Grid with Vertical Center Hairline */}
        <div
          className="relative z-10 grid grid-cols-12 flex-1 min-h-0"
          style={{
            marginLeft: '36px',
            marginRight: '36px',
            paddingTop: `${Math.round(16 * fitFactor)}px`,
            paddingBottom: `${Math.round(28 * fitFactor)}px`,
          }}
        >
          <div
            className="col-span-7 pr-6 border-r min-w-0"
            style={{ borderColor: `${theme.primaryColor}22` }}
          >
            {leftSections.map((sec) =>
              renderSection(sec, true, { headingVariant: 'atelier-serif' })
            )}
          </div>
          <div className="col-span-5 pl-6 min-w-0 flex flex-col justify-between">
            <div>
              {rightSections.map((sec) =>
                renderSection(sec, false, { headingVariant: 'atelier-serif' })
              )}
            </div>
            {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
              <div className="mt-4 pt-3 border-t border-black/10 flex justify-center">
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
    );
  }

  // ===========================================================================
  // 8. ART-SPLIT-DUOTONE (Creative Derivative 3: Swiss Poster Duotone Hero)
  // ===========================================================================
  const rightSideKeys: SectionKey[] =
    certPlacement === 'sidebar'
      ? ['education', 'skills', 'languages', 'certificates']
      : ['education', 'skills', 'languages'];
  const rightSideSections = getSectionsIncluding(rightSideKeys);
  const leftMainSections = getSectionsExcluding(rightSideKeys);

  return (
    <div className="flex h-full min-h-[1122px] w-full bg-white">
      {/* Left 64% Main Column with Sculptural Curved Duotone Hero Block */}
      <main className="w-[64%] flex-1 h-full flex flex-col min-w-0">
        {/* Sculptural Rounded-BR Dark Hero Card */}
        <header
          className="shrink-0 flex items-center gap-4 text-white"
          style={{
            backgroundColor: theme.primaryColor,
            borderBottomRightRadius: '56px',
            padding: `${Math.round(26 * fitFactor)}px ${Math.round(28 * fitFactor)}px`,
          }}
        >
          {renderPortrait(80, {
            shape: 'rounded',
            borderColor: theme.accentColor,
            borderWidth: 3,
            bgFallback: 'rgba(255,255,255,0.14)',
            textFallback: '#FFFFFF',
          })}
          <div className="min-w-0 flex-1">
            <h1
              className="font-extrabold tracking-tight break-words"
              style={{
                fontFamily: fontPair.headingFont,
                fontSize: `${nameFontSizePx * 1.12}px`,
                lineHeight: 1.1,
              }}
            >
              {personal.fullName || 'Ad Soyad'}
            </h1>
            <div
              className="w-10 h-[3px] rounded-full my-2"
              style={{ backgroundColor: theme.accentColor }}
            />
            {personal.title && (
              <p
                className="text-white/85 font-medium break-words"
                style={{ fontSize: `${titleFontSizePx * 0.94}px` }}
              >
                {personal.title}
              </p>
            )}
          </div>
        </header>

        {/* Left Main Content */}
        <div
          className="flex-1 min-w-0"
          style={{
            padding: `${Math.max(18, padPx * 0.65)}px ${Math.max(24, padPx * 0.85)}px`,
          }}
        >
          {leftMainSections.map((sec) =>
            renderSection(sec, true, { headingVariant: 'duotone-bar' })
          )}
        </div>
      </main>

      {/* Right 36% Full-Bleed Tinted Duotone Sidebar */}
      <aside
        className="w-[36%] shrink-0 h-full flex flex-col justify-between min-w-0"
        style={{
          backgroundColor: theme.sidebarBgColor,
          padding: `${Math.max(22, padPx * 0.78)}px ${Math.max(18, padPx * 0.65)}px`,
        }}
      >
        <div>
          <div
            className="flex items-start justify-between gap-2 pb-4 mb-4 border-b"
            style={{ borderColor: `${theme.primaryColor}20` }}
          >
            <div className="min-w-0 flex-1">
              <div
                className="text-[9px] uppercase tracking-[0.22em] font-bold mb-2"
                style={{ color: theme.accentColor }}
              >
                {cvLanguage === 'en' ? 'CONTACT' : 'İLETİŞİM'}
              </div>
              {renderContactRows(false, theme.primaryColor, '#FFFFFF')}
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

          {rightSideSections.map((sec) =>
            renderSection(sec, false, { headingVariant: 'duotone-bar' })
          )}
        </div>

        {hasActiveQR && qrConfig && qrPos === 'sidebar-bottom' && (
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
    </div>
  );
};
