import {
  ActivityItem,
  AwardItem,
  CertificateItem,
  CustomSectionItem,
  CVData,
  CVLanguage,
  CVTheme,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  PageFitInfo,
  ProjectItem,
  PublicationItem,
  ReferenceItem,
  SectionKey,
  SkillGroup,
} from '../types/cv';
import { getActiveOrderedCertificates } from '../components/CVPreviewSheet';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1122;
const MM_TO_PX = 3.7795275591;

export interface PaginatedCVResult {
  pages: CVData[];
  page1FillPercent: number;
  pageFillPercents: number[];
  hasContinuationPage: boolean;
  totalPages: number;
}

export interface AutoBalanceLayoutResult {
  theme: CVTheme;
  changed: boolean;
  previousPages: number;
  nextPages: number;
  previousFillPercents: number[];
  nextFillPercents: number[];
  summaryMessage: string;
}

function estimateLines(text: string, charsPerLine: number): number {
  if (!text || !text.trim()) return 0;
  const safeChars = Math.max(18, charsPerLine);
  const paragraphs = text.split('\n').filter((p) => p.trim().length > 0);
  let total = 0;
  for (const p of paragraphs) {
    total += Math.max(1, Math.ceil(p.trim().length / safeChars));
  }
  return total;
}

function createEmptyPageData(base: CVData): CVData {
  return {
    personal: { ...base.personal },
    summary: '',
    education: [],
    experience: [],
    projects: [],
    skills: [],
    languages: [],
    certificates: [],
    activities: [],
    awards: [],
    publications: [],
    references: [],
    customSections: [],
    sectionOrder: [...base.sectionOrder],
    visibleSections: {
      summary: false,
      education: false,
      experience: false,
      projects: false,
      skills: false,
      languages: false,
      certificates: false,
      activities: false,
      awards: false,
      publications: false,
      references: false,
      customSections: false,
    },
  };
}

export function paginateCVData(
  data: CVData,
  theme: CVTheme,
  _cvLanguage: CVLanguage
): PaginatedCVResult {
  const scale = theme.fontSizeScale;
  const baseFontPx = 10.3 * scale;
  const lineH = baseFontPx * Math.max(1.25, theme.lineHeightScale);
  const padPx = Math.max(24, theme.pagePaddingMm * MM_TO_PX);
  const sectionGap = Math.max(10, theme.sectionGapPx);
  const headingH = 26 * scale;
  const itemGap = 10 * scale;

  const certPlacement = theme.certificatePlacement || 'main-grid';
  const activeCerts = getActiveOrderedCertificates(data.certificates);

  const isArtisticLayout = theme.layout.startsWith('art-');
  const isSingleColArtistic = theme.layout === 'art-executive-strip';
  const isSidebarLayout =
    !isSingleColArtistic &&
    (theme.layout === 'sidebar-left' ||
      theme.layout === 'sidebar-right' ||
      theme.layout === 'editorial-banner' ||
      theme.layout === 'two-column-grid' ||
      isArtisticLayout);

  const sidebarSectionSet = new Set<SectionKey>(
    isSidebarLayout
      ? theme.layout === 'art-arch-capsule' ||
        theme.layout === 'art-chevron-banner' ||
        theme.layout === 'art-pill-outline' ||
        theme.layout === 'art-editorial-masthead' ||
        theme.layout === 'art-floating-banner'
        ? ['education', 'skills', 'languages']
        : certPlacement === 'sidebar'
        ? ['skills', 'languages', 'certificates']
        : ['skills', 'languages']
      : []
  );

  // Effective column width in characters for main column vs sidebar
  const mainColWidthPx = isSidebarLayout
    ? A4_WIDTH_PX * 0.64 - padPx * 2
    : A4_WIDTH_PX - padPx * 2;
  const mainCharsPerLine = Math.floor(mainColWidthPx / (baseFontPx * 0.56));

  // Page 1 available vertical content budget ( strictly within 1122px A4 single-face boundary )
  const headerHeightPage1 =
    theme.layout === 'art-medallion-band' || theme.layout === 'art-blush-curve'
      ? 196 * scale
      : theme.layout === 'art-bauhaus-ribbon' ||
        theme.layout === 'art-executive-strip' ||
        theme.layout === 'art-floating-banner'
      ? 168 * scale
      : theme.layout === 'art-chevron-banner' ||
        theme.layout === 'art-olive-wedge' ||
        theme.layout === 'art-corner-wave' ||
        theme.layout === 'art-editorial-masthead'
      ? 142 * scale
      : theme.layout === 'art-diagonal-slash' ||
        theme.layout === 'art-split-duotone' ||
        theme.layout === 'art-diagonal-hex' ||
        theme.layout === 'art-crescent-ribbon' ||
        theme.layout === 'art-organic-blobs'
      ? 148 * scale
      : theme.layout === 'art-atelier-frame'
      ? 152 * scale
      : theme.layout === 'art-arch-capsule' ||
        theme.layout === 'art-wave-dome' ||
        theme.layout === 'art-ribbon-arrow' ||
        theme.layout === 'art-pill-timeline' ||
        theme.layout === 'art-pill-outline' ||
        theme.layout === 'art-teal-arches' ||
        theme.layout === 'art-dual-timeline'
      ? 42 * scale
      : theme.layout === 'editorial-banner'
      ? 128 * scale
      : (data.personal.showPhoto && data.personal.photoUrl ? 95 : 74) * scale;
  const headerHeightContinuation = 56 * scale; // Compact header on Page 2+ ("Ad Soyad — CV Devam Sayfası")

  const maxMainHeightPage1 = A4_HEIGHT_PX - padPx * 2 - headerHeightPage1 - 28;
  const maxMainHeightContinuation =
    A4_HEIGHT_PX - padPx * 2 - headerHeightContinuation - 28;

  const pages: CVData[] = [createEmptyPageData(data)];
  const pageUsedYs: number[] = [0];
  let currentPageIdx = 0;
  let usedMainY = 0;
  let page1UsedY = 0;

  const getCurrentBudget = () =>
    currentPageIdx === 0 ? maxMainHeightPage1 : maxMainHeightContinuation;

  const startNextContinuationPage = () => {
    pageUsedYs[currentPageIdx] = usedMainY;
    if (currentPageIdx === 0) {
      page1UsedY = usedMainY;
    }
    const nextPage = createEmptyPageData(data);
    pages.push(nextPage);
    pageUsedYs.push(0);
    currentPageIdx = pages.length - 1;
    usedMainY = 0;
  };

  // Place sidebar sections on Page 1 (or split if sidebar itself is huge)
  sidebarSectionSet.forEach((secKey) => {
    if (!data.visibleSections[secKey]) return;
    if (secKey === 'education' && data.education.length > 0) {
      pages[0].education = [...data.education];
      pages[0].visibleSections.education = true;
    } else if (secKey === 'skills' && data.skills.length > 0) {
      pages[0].skills = [...data.skills];
      pages[0].visibleSections.skills = true;
    } else if (secKey === 'languages' && data.languages.length > 0) {
      pages[0].languages = [...data.languages];
      pages[0].visibleSections.languages = true;
    } else if (secKey === 'certificates' && activeCerts.length > 0) {
      // If user put 20 certificates in the narrow sidebar, cap Page 1 sidebar to what fits (~9 certs) and flow rest to Page 2
      const maxSidebarCertsPage1 = 9;
      pages[0].certificates = activeCerts.slice(0, maxSidebarCertsPage1);
      pages[0].visibleSections.certificates = true;
      if (activeCerts.length > maxSidebarCertsPage1) {
        if (pages.length < 2) {
          pages.push(createEmptyPageData(data));
        }
        pages[1].certificates = activeCerts.slice(maxSidebarCertsPage1);
        pages[1].visibleSections.certificates = true;
      }
    }
  });

  // Now paginate all main sections strictly within the A4 single-face boundary
  const mainOrderedSections = data.sectionOrder.filter(
    (k) => !sidebarSectionSet.has(k)
  );

  for (const secKey of mainOrderedSections) {
    if (!data.visibleSections[secKey]) continue;

    if (secKey === 'summary') {
      if (!data.summary?.trim()) continue;
      const lines = estimateLines(data.summary, mainCharsPerLine);
      const h = headingH + lines * lineH + sectionGap;
      if (usedMainY + h > getCurrentBudget() && usedMainY > 40) {
        startNextContinuationPage();
      }
      pages[currentPageIdx].summary = data.summary;
      pages[currentPageIdx].visibleSections.summary = true;
      usedMainY += h;
    } else if (secKey === 'education') {
      if (!data.education || data.education.length === 0) continue;
      let sectionStartedOnPage = false;

      for (const edu of data.education as EducationItem[]) {
        const cwLines = edu.coursework
          ? estimateLines(edu.coursework, mainCharsPerLine)
          : 0;
        const achLines = edu.achievements
          ? estimateLines(edu.achievements, mainCharsPerLine)
          : 0;
        const itemH =
          lineH * 2.2 + (cwLines + achLines) * (lineH * 0.92) + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;

        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }

        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].education.push(edu);
        pages[currentPageIdx].visibleSections.education = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'experience') {
      if (!data.experience || data.experience.length === 0) continue;
      let sectionStartedOnPage = false;

      for (const exp of data.experience as ExperienceItem[]) {
        const descLines = estimateLines(exp.description, mainCharsPerLine);
        const itemH = lineH * 2.2 + descLines * lineH + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;

        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }

        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].experience.push(exp);
        pages[currentPageIdx].visibleSections.experience = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'projects') {
      if (!data.projects || data.projects.length === 0) continue;
      let sectionStartedOnPage = false;

      for (const proj of data.projects as ProjectItem[]) {
        const descLines = estimateLines(proj.description, mainCharsPerLine);
        const techLines =
          proj.technologies || proj.link ? 1 : 0;
        const itemH =
          lineH * (1.3 + techLines) + descLines * lineH + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;

        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }

        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].projects.push(proj);
        pages[currentPageIdx].visibleSections.projects = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'certificates') {
      if (activeCerts.length === 0) continue;
      const useTwoCol =
        certPlacement === 'main-grid' || activeCerts.length >= 5;
      let sectionStartedOnPage = false;

      if (useTwoCol) {
        // Process certificates in pairs (2 per row)
        for (let i = 0; i < activeCerts.length; i += 2) {
          const pair: CertificateItem[] = activeCerts.slice(i, i + 2);
          const rowH = lineH * 2.25 + 6 * scale;
          const neededH = (sectionStartedOnPage ? 0 : headingH) + rowH;

          if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
            startNextContinuationPage();
            sectionStartedOnPage = false;
          }

          if (!sectionStartedOnPage) {
            usedMainY += headingH;
            sectionStartedOnPage = true;
          }
          pages[currentPageIdx].certificates.push(...pair);
          pages[currentPageIdx].visibleSections.certificates = true;
          usedMainY += rowH;
        }
      } else {
        for (const cert of activeCerts) {
          const rowH = lineH * 2.15 + 5 * scale;
          const neededH = (sectionStartedOnPage ? 0 : headingH) + rowH;

          if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
            startNextContinuationPage();
            sectionStartedOnPage = false;
          }

          if (!sectionStartedOnPage) {
            usedMainY += headingH;
            sectionStartedOnPage = true;
          }
          pages[currentPageIdx].certificates.push(cert);
          pages[currentPageIdx].visibleSections.certificates = true;
          usedMainY += rowH;
        }
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'activities') {
      if (!data.activities || data.activities.length === 0) continue;
      let sectionStartedOnPage = false;

      for (const act of data.activities as ActivityItem[]) {
        const descLines = estimateLines(act.description, mainCharsPerLine);
        const itemH = lineH * 1.4 + descLines * lineH + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;

        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }

        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].activities.push(act);
        pages[currentPageIdx].visibleSections.activities = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'skills') {
      if (!data.skills || data.skills.length === 0) continue;
      let sectionStartedOnPage = false;
      for (const sg of data.skills as SkillGroup[]) {
        const itemH = lineH * 2.6 + 8 * scale;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;
        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }
        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].skills.push(sg);
        pages[currentPageIdx].visibleSections.skills = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'languages') {
      if (!data.languages || data.languages.length === 0) continue;
      let sectionStartedOnPage = false;
      for (const lg of data.languages as LanguageItem[]) {
        const itemH = lineH * 1.8 + 6 * scale;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;
        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }
        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].languages.push(lg);
        pages[currentPageIdx].visibleSections.languages = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'awards') {
      const awardsList = data.awards || [];
      if (awardsList.length === 0) continue;
      let sectionStartedOnPage = false;
      for (const aw of awardsList as AwardItem[]) {
        const descLines = estimateLines(aw.description, mainCharsPerLine);
        const itemH = lineH * 1.5 + descLines * lineH + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;
        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }
        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].awards!.push(aw);
        pages[currentPageIdx].visibleSections.awards = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'publications') {
      const pubList = data.publications || [];
      if (pubList.length === 0) continue;
      let sectionStartedOnPage = false;
      for (const pub of pubList as PublicationItem[]) {
        const descLines = estimateLines(pub.description, mainCharsPerLine);
        const linkLines = pub.link ? 1 : 0;
        const itemH = lineH * (1.5 + linkLines) + descLines * lineH + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;
        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }
        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].publications!.push(pub);
        pages[currentPageIdx].visibleSections.publications = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'customSections') {
      const customList = data.customSections || [];
      if (customList.length === 0) continue;
      let sectionStartedOnPage = false;
      for (const cs of customList as CustomSectionItem[]) {
        const descLines = estimateLines(cs.description, mainCharsPerLine);
        const subLines = cs.subtitle ? 1 : 0;
        const itemH = lineH * (1.4 + subLines) + descLines * lineH + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + itemH;
        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }
        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].customSections!.push(cs);
        pages[currentPageIdx].visibleSections.customSections = true;
        usedMainY += itemH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    } else if (secKey === 'references') {
      const refList = data.references || [];
      if (refList.length === 0) continue;
      let sectionStartedOnPage = false;
      for (let i = 0; i < refList.length; i += 2) {
        const pair: ReferenceItem[] = refList.slice(i, i + 2);
        const rowH = lineH * 2.8 + itemGap;
        const neededH = (sectionStartedOnPage ? 0 : headingH) + rowH;
        if (usedMainY + neededH > getCurrentBudget() && usedMainY > 40) {
          startNextContinuationPage();
          sectionStartedOnPage = false;
        }
        if (!sectionStartedOnPage) {
          usedMainY += headingH;
          sectionStartedOnPage = true;
        }
        pages[currentPageIdx].references!.push(...pair);
        pages[currentPageIdx].visibleSections.references = true;
        usedMainY += rowH;
      }
      if (sectionStartedOnPage) usedMainY += sectionGap;
    }
  }

  pageUsedYs[currentPageIdx] = usedMainY;
  if (currentPageIdx === 0) {
    page1UsedY = usedMainY;
  }

  const pageFillPercents = pages.map((pageData, idx) => {
    const budget = Math.max(
      1,
      idx === 0 ? maxMainHeightPage1 : maxMainHeightContinuation
    );
    let used = pageUsedYs[idx] ?? 0;
    if (used === 0 && idx > 0 && pageData.certificates.length > 0) {
      used = Math.min(budget, pageData.certificates.length * 36);
    }
    const pct = Math.round((used / budget) * 100);
    return Math.min(100, Math.max(idx === 0 ? 12 : 5, pct));
  });

  const rawPercent = Math.round(
    (page1UsedY / Math.max(1, maxMainHeightPage1)) * 100
  );
  const page1FillPercent =
    pages.length > 1 ? 100 : Math.min(100, Math.max(12, rawPercent));

  return {
    pages,
    page1FillPercent,
    pageFillPercents,
    hasContinuationPage: pages.length > 1,
    totalPages: pages.length,
  };
}

function uniqueRounded(values: number[], digits: number): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const v of values) {
    const rounded = Number(v.toFixed(digits));
    if (!seen.has(rounded)) {
      seen.add(rounded);
      out.push(rounded);
    }
  }
  return out;
}

/**
 * Gently optimizes lineHeightScale, fontSizeScale, sectionGapPx (and lightly pagePaddingMm if needed)
 * so CV content fills pages homogeneously without awkward sparse tails or cramped overflow.
 */
export function autoBalanceCVLayout(
  data: CVData,
  theme: CVTheme,
  cvLanguage: CVLanguage,
  measuredFit?: PageFitInfo | null
): AutoBalanceLayoutResult {
  const currentRes = paginateCVData(data, theme, cvLanguage);
  const currentPages = currentRes.totalPages;
  const currentFills = currentRes.pageFillPercents;

  // Calibrate single-page estimation against real rendered DOM fit when available
  const hasSinglePageMeasure =
    currentPages === 1 &&
    Boolean(measuredFit && measuredFit.pageNumber === 1 && measuredFit.fillPercent > 0);
  const rawCalRatio = hasSinglePageMeasure
    ? (measuredFit!.fillPercent / Math.max(12, currentFills[0] || 12))
    : 1;
  const calRatio = Math.max(0.75, Math.min(1.28, rawCalRatio));
  const isCurrentlyOverflowing = Boolean(
    hasSinglePageMeasure &&
      (measuredFit!.isOverflowAdjusted || measuredFit!.fillPercent > 96)
  );

  // Gentle readable bounds matching EditorSidebar controls
  const fontScales = uniqueRounded(
    [
      theme.fontSizeScale,
      0.88,
      0.9,
      0.92,
      0.94,
      0.96,
      0.98,
      1.0,
      1.02,
      1.04,
      1.06,
      1.08,
      1.1,
    ].filter((v) => v >= 0.86 && v <= 1.12),
    2
  );

  const lineHeights = uniqueRounded(
    [
      theme.lineHeightScale,
      1.25,
      1.28,
      1.31,
      1.34,
      1.37,
      1.4,
      1.43,
      1.46,
      1.49,
      1.52,
      1.55,
      1.58,
      1.61,
    ].filter((v) => v >= 1.25 && v <= 1.65),
    2
  );

  const baseGap = Math.max(10, Math.min(24, Math.round(theme.sectionGapPx)));
  const sectionGaps = uniqueRounded(
    [baseGap, 10, 12, 14, 16, 18, 20, 22].filter((g) => g >= 10 && g <= 24),
    0
  );

  const basePad = Math.max(10, Math.min(22, Math.round(theme.pagePaddingMm)));
  const pagePaddings = uniqueRounded(
    [
      basePad,
      Math.max(11, basePad - 2),
      Math.min(19, basePad + 2),
    ],
    0
  );

  const scoreCandidate = (
    candTheme: CVTheme,
    res: PaginatedCVResult
  ): number => {
    const fills =
      res.totalPages === 1
        ? [Math.min(130, Math.round(res.pageFillPercents[0] * calRatio))]
        : res.pageFillPercents;

    let cost = 0;

    // Strongly avoid creating an extra page beyond current page count
    if (res.totalPages > currentPages) {
      cost += 4000 + (res.totalPages - currentPages) * 1000;
    }

    // If multi-page CV can cleanly consolidate to N-1 comfortable pages without shrinking too hard, reward it
    if (
      currentPages > 1 &&
      res.totalPages === currentPages - 1 &&
      candTheme.fontSizeScale >= 0.9 &&
      fills.every((f) => f <= 94)
    ) {
      cost -= 42;
    }

    if (res.totalPages === 1) {
      const f = fills[0];
      const idealSingle = isCurrentlyOverflowing ? 85 : 88;
      if (f > 93) {
        cost += (f - 93) * 16;
      } else if (f < 82) {
        cost += (82 - f) * 1.45;
      } else {
        cost += Math.abs(f - idealSingle) * 0.65;
      }
      // If currently overflowing in real DOM, ensure candidate is measurably tighter
      if (
        isCurrentlyOverflowing &&
        candTheme.fontSizeScale >= theme.fontSizeScale &&
        candTheme.lineHeightScale >= theme.lineHeightScale &&
        candTheme.sectionGapPx >= theme.sectionGapPx &&
        candTheme.pagePaddingMm >= theme.pagePaddingMm
      ) {
        cost += 220;
      }
    } else {
      const minFill = Math.min(...fills);
      const maxFill = Math.max(...fills);
      const avgFill = fills.reduce((acc, v) => acc + v, 0) / fills.length;
      const spread = maxFill - minFill;

      // Penalize sparse trailing pages and uneven distribution across pages
      if (minFill < 68) {
        cost += (68 - minFill) * 2.2;
      }
      cost += spread * 1.15;
      cost += Math.abs(avgFill - 85) * 0.85;
      for (const f of fills) {
        if (f > 96) {
          cost += (f - 96) * 8;
        }
      }
    }

    // Gentleness preference: favor subtle lineHeight/sectionGap tweaks before fontSize/padding shifts
    const fontDelta = Math.abs(candTheme.fontSizeScale - theme.fontSizeScale);
    const lineDelta = Math.abs(
      candTheme.lineHeightScale - theme.lineHeightScale
    );
    const gapDelta = Math.abs(candTheme.sectionGapPx - theme.sectionGapPx);
    const padDelta = Math.abs(candTheme.pagePaddingMm - theme.pagePaddingMm);

    cost += fontDelta * 85 + lineDelta * 22 + gapDelta * 0.75 + padDelta * 5.5;

    return cost;
  };

  const baselineCost = scoreCandidate(theme, currentRes);
  let bestCost = baselineCost;
  let bestTheme: CVTheme = theme;
  let bestRes: PaginatedCVResult = currentRes;

  for (const padMm of pagePaddings) {
    // Only test compact gap options when exploring alternate paddings to keep search fast
    const gapsToTry =
      padMm === basePad
        ? sectionGaps
        : uniqueRounded([baseGap, 12, 16, 20], 0);
    for (const fontScale of fontScales) {
      for (const lineHeight of lineHeights) {
        for (const gapPx of gapsToTry) {
          const candTheme: CVTheme = {
            ...theme,
            fontSizeScale: fontScale,
            lineHeightScale: lineHeight,
            sectionGapPx: gapPx,
            pagePaddingMm: padMm,
          };
          const candRes = paginateCVData(data, candTheme, cvLanguage);
          const candCost = scoreCandidate(candTheme, candRes);
          if (candCost < bestCost) {
            bestCost = candCost;
            bestTheme = candTheme;
            bestRes = candRes;
          }
        }
      }
    }
  }

  const meaningfullyChanged =
    bestCost < baselineCost - 1.5 &&
    (Math.abs(bestTheme.fontSizeScale - theme.fontSizeScale) >= 0.01 ||
      Math.abs(bestTheme.lineHeightScale - theme.lineHeightScale) >= 0.02 ||
      Math.abs(bestTheme.sectionGapPx - theme.sectionGapPx) >= 2 ||
      Math.abs(bestTheme.pagePaddingMm - theme.pagePaddingMm) >= 1);

  if (!meaningfullyChanged) {
    return {
      theme,
      changed: false,
      previousPages: currentPages,
      nextPages: currentPages,
      previousFillPercents: currentFills,
      nextFillPercents: currentFills,
      summaryMessage:
        'Sayfa düzeniniz zaten dengeli. Satır aralığı ve yazı boyutu ideal aralıkta.',
    };
  }

  const prevDisplayFills =
    currentPages === 1 && hasSinglePageMeasure
      ? [Math.min(100, measuredFit!.fillPercent)]
      : currentFills;
  const nextDisplayFills =
    bestRes.totalPages === 1
      ? [Math.min(100, Math.round(bestRes.pageFillPercents[0] * calRatio))]
      : bestRes.pageFillPercents;

  const fontPct = Math.round(bestTheme.fontSizeScale * 100);
  const lineStr = bestTheme.lineHeightScale.toFixed(2);
  let detailPart = '';
  if (bestRes.totalPages < currentPages) {
    detailPart = `${currentPages} sayfadan ${bestRes.totalPages} sayfaya dengelendi (%${nextDisplayFills[0]} dolu)`;
  } else if (bestRes.totalPages > 1) {
    detailPart = `${bestRes.totalPages} sayfaya daha homojen dağıtıldı (${nextDisplayFills.map((f) => `%${f}`).join(' / ')})`;
  } else {
    detailPart = `Sayfa doluluğu %${prevDisplayFills[0]} → %${nextDisplayFills[0]} olarak dengelendi`;
  }

  return {
    theme: bestTheme,
    changed: true,
    previousPages: currentPages,
    nextPages: bestRes.totalPages,
    previousFillPercents: prevDisplayFills,
    nextFillPercents: nextDisplayFills,
    summaryMessage: `Sayfa düzeni otomatik dengelendi: ${detailPart} (Yazı %${fontPct}, Satır ${lineStr}).`,
  };
}

