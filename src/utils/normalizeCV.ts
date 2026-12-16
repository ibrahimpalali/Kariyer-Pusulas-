import {
  ActivityItem,
  AwardItem,
  CertificateItem,
  CustomSectionItem,
  CVData,
  CVDocument,
  CVLanguage,
  CVTheme,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  PersonalInfo,
  ProjectItem,
  PublicationItem,
  ReferenceItem,
  SectionKey,
  SkillGroup,
  TemplatePreset,
} from '../types/cv';
import { TEMPLATE_PRESETS } from '../data/templates';

const ALL_SECTION_KEYS: SectionKey[] = [
  'summary',
  'education',
  'experience',
  'projects',
  'skills',
  'languages',
  'certificates',
  'activities',
  'awards',
  'publications',
  'customSections',
  'references',
];

const VALID_SECTION_SET = new Set<string>(ALL_SECTION_KEYS);

function asString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function asNumber(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, val));
}

function asId(val: unknown, prefix: string, idx: number): string {
  return typeof val === 'string' && val.trim().length > 0
    ? val
    : `${prefix}-${Date.now()}-${idx}`;
}

export function normalizeCVData(raw: unknown, fallback?: CVData): CVData {
  const base = fallback || TEMPLATE_PRESETS[0].sampleData;
  const src =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  const rawPersonal =
    src.personal && typeof src.personal === 'object'
      ? (src.personal as Record<string, unknown>)
      : {};

  const personal: PersonalInfo = {
    fullName: asString(rawPersonal.fullName, base.personal.fullName),
    title: asString(rawPersonal.title, base.personal.title),
    email: asString(rawPersonal.email, base.personal.email),
    phone: asString(rawPersonal.phone, base.personal.phone),
    location: asString(rawPersonal.location, base.personal.location),
    website: asString(rawPersonal.website, base.personal.website),
    linkedin: asString(rawPersonal.linkedin, base.personal.linkedin),
    github: asString(rawPersonal.github, base.personal.github),
    photoUrl:
      typeof rawPersonal.photoUrl === 'string'
        ? rawPersonal.photoUrl
        : base.personal.photoUrl,
    showPhoto:
      typeof rawPersonal.showPhoto === 'boolean'
        ? rawPersonal.showPhoto
        : base.personal.showPhoto,
  };

  const education: EducationItem[] = Array.isArray(src.education)
    ? src.education
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'edu', idx),
          school: asString(item.school),
          degree: asString(item.degree),
          department: asString(item.department),
          startDate: asString(item.startDate),
          endDate: asString(item.endDate),
          gpa: asString(item.gpa),
          location: asString(item.location),
          coursework: asString(item.coursework),
          achievements: asString(item.achievements),
        }))
    : JSON.parse(JSON.stringify(base.education));

  const experience: ExperienceItem[] = Array.isArray(src.experience)
    ? src.experience
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'exp', idx),
          company: asString(item.company),
          role: asString(item.role),
          type: asString(item.type),
          startDate: asString(item.startDate),
          endDate: asString(item.endDate),
          location: asString(item.location),
          description: asString(item.description),
        }))
    : JSON.parse(JSON.stringify(base.experience));

  const projects: ProjectItem[] = Array.isArray(src.projects)
    ? src.projects
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'proj', idx),
          name: asString(item.name),
          role: asString(item.role),
          technologies: asString(item.technologies),
          link: asString(item.link),
          date: asString(item.date),
          description: asString(item.description),
        }))
    : JSON.parse(JSON.stringify(base.projects));

  const skills: SkillGroup[] = Array.isArray(src.skills)
    ? src.skills
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'skill', idx),
          category: asString(item.category, 'Beceriler'),
          items: Array.isArray(item.items)
            ? item.items.filter((s): s is string => typeof s === 'string')
            : [],
        }))
    : JSON.parse(JSON.stringify(base.skills));

  const languages: LanguageItem[] = Array.isArray(src.languages)
    ? src.languages
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'lang', idx),
          language: asString(item.language),
          proficiency: asString(item.proficiency),
          levelScore:
            typeof item.levelScore === 'number' && !Number.isNaN(item.levelScore)
              ? Math.min(5, Math.max(1, Math.round(item.levelScore)))
              : 3,
        }))
    : JSON.parse(JSON.stringify(base.languages));

  const certificates: CertificateItem[] = Array.isArray(src.certificates)
    ? src.certificates
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'cert', idx),
          name: asString(item.name),
          issuer: asString(item.issuer),
          date: asString(item.date),
          credentialUrl:
            typeof item.credentialUrl === 'string'
              ? item.credentialUrl
              : undefined,
          skillsVerified: Array.isArray(item.skillsVerified)
            ? item.skillsVerified.filter((s): s is string => typeof s === 'string')
            : undefined,
          included:
            typeof item.included === 'boolean' ? item.included : true,
          featured:
            typeof item.featured === 'boolean' ? item.featured : false,
        }))
    : JSON.parse(JSON.stringify(base.certificates));

  const activities: ActivityItem[] = Array.isArray(src.activities)
    ? src.activities
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'act', idx),
          organization: asString(item.organization),
          role: asString(item.role),
          date: asString(item.date),
          description: asString(item.description),
        }))
    : JSON.parse(JSON.stringify(base.activities));

  const awards: AwardItem[] = Array.isArray(src.awards)
    ? src.awards
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'awd', idx),
          title: asString(item.title),
          issuer: asString(item.issuer),
          date: asString(item.date),
          description: asString(item.description),
        }))
    : JSON.parse(JSON.stringify(base.awards || []));

  const publications: PublicationItem[] = Array.isArray(src.publications)
    ? src.publications
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'pub', idx),
          title: asString(item.title),
          publisher: asString(item.publisher),
          date: asString(item.date),
          link: typeof item.link === 'string' ? item.link : undefined,
          description: asString(item.description),
        }))
    : JSON.parse(JSON.stringify(base.publications || []));

  const references: ReferenceItem[] = Array.isArray(src.references)
    ? src.references
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'ref', idx),
          name: asString(item.name),
          title: asString(item.title),
          organization: asString(item.organization),
          contact: asString(item.contact),
          relation: typeof item.relation === 'string' ? item.relation : undefined,
        }))
    : JSON.parse(JSON.stringify(base.references || []));

  const customSections: CustomSectionItem[] = Array.isArray(src.customSections)
    ? src.customSections
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: asId(item.id, 'csec', idx),
          heading: asString(item.heading),
          subtitle: typeof item.subtitle === 'string' ? item.subtitle : undefined,
          date: typeof item.date === 'string' ? item.date : undefined,
          description: asString(item.description),
        }))
    : JSON.parse(JSON.stringify(base.customSections || []));

  const rawOrder = Array.isArray(src.sectionOrder) ? src.sectionOrder : [];
  const validOrder: SectionKey[] = [];
  for (const key of rawOrder) {
    if (
      typeof key === 'string' &&
      VALID_SECTION_SET.has(key) &&
      !validOrder.includes(key as SectionKey)
    ) {
      validOrder.push(key as SectionKey);
    }
  }
  for (const key of ALL_SECTION_KEYS) {
    if (!validOrder.includes(key)) {
      validOrder.push(key);
    }
  }

  const rawVis =
    src.visibleSections && typeof src.visibleSections === 'object'
      ? (src.visibleSections as Record<string, unknown>)
      : {};
  const visibleSections = {} as Record<SectionKey, boolean>;
  for (const key of ALL_SECTION_KEYS) {
    const defaultOptionalHidden =
      key === 'awards' ||
      key === 'publications' ||
      key === 'references' ||
      key === 'customSections';
    visibleSections[key] =
      typeof rawVis[key] === 'boolean'
        ? (rawVis[key] as boolean)
        : base.visibleSections[key] ?? !defaultOptionalHidden;
  }

  return {
    personal,
    summary: asString(src.summary, base.summary),
    education,
    experience,
    projects,
    skills,
    languages,
    certificates,
    activities,
    awards,
    publications,
    references,
    customSections,
    sectionOrder: validOrder,
    visibleSections,
  };
}

export function normalizeCVTheme(raw: unknown, fallback?: CVTheme): CVTheme {
  const base = fallback || TEMPLATE_PRESETS[0].theme;
  const src =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  return {
    ...JSON.parse(JSON.stringify(base)),
    ...(src as Partial<CVTheme>),
    primaryColor: asString(src.primaryColor, base.primaryColor),
    accentColor: asString(src.accentColor, base.accentColor),
    textColor: asString(src.textColor, base.textColor),
    sidebarBgColor: asString(src.sidebarBgColor, base.sidebarBgColor),
    paperBgColor: asString(src.paperBgColor, base.paperBgColor),
    fontSizeScale: asNumber(src.fontSizeScale, base.fontSizeScale, 0.7, 1.35),
    lineHeightScale: asNumber(src.lineHeightScale, base.lineHeightScale, 1.1, 1.9),
    pagePaddingMm: asNumber(src.pagePaddingMm, base.pagePaddingMm, 6, 28),
    sectionGapPx: asNumber(src.sectionGapPx, base.sectionGapPx, 4, 32),
    layout: asString(src.layout, base.layout) as CVTheme['layout'],
    fontPairing: asString(src.fontPairing, base.fontPairing) as CVTheme['fontPairing'],
    canvasElements: Array.isArray(src.canvasElements)
      ? src.canvasElements
      : base.canvasElements,
  };
}

export function normalizeCVDocument(
  raw: unknown,
  fallbackPreset: TemplatePreset = TEMPLATE_PRESETS[0]
): CVDocument {
  const src =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  const cvLanguage: CVLanguage = src.cvLanguage === 'en' ? 'en' : 'tr';
  const rawUpdatedAt = asString(src.updatedAt);
  const validUpdatedAt =
    rawUpdatedAt && !Number.isNaN(new Date(rawUpdatedAt).getTime())
      ? rawUpdatedAt
      : new Date().toISOString();

  return {
    id: asId(src.id, 'cv', 0),
    title: asString(src.title, `${fallbackPreset.name} CV Taslağım`),
    templateId: asString(src.templateId, fallbackPreset.id),
    cvLanguage,
    updatedAt: validUpdatedAt,
    data: normalizeCVData(src.data, fallbackPreset.sampleData),
    theme: normalizeCVTheme(src.theme, fallbackPreset.theme),
  };
}
