export type CVLanguage = 'tr' | 'en';

export type TemplateCategory =
  | 'staj'
  | 'yazilim'
  | 'tasarim'
  | 'muhendislik'
  | 'isletme'
  | 'finans'
  | 'satis'
  | 'saglik'
  | 'hukuk'
  | 'egitim'
  | 'uretim'
  | 'turizm'
  | 'insan_kaynaklari'
  | 'akademik';

export type LayoutSkeleton =
  | 'sidebar-left'
  | 'sidebar-right'
  | 'classic-single'
  | 'editorial-banner'
  | 'two-column-grid'
  | 'timeline-modern'
  | 'art-arch-capsule'
  | 'art-medallion-band'
  | 'art-chevron-banner'
  | 'art-bauhaus-ribbon'
  | 'art-wave-dome'
  | 'art-diagonal-slash'
  | 'art-atelier-frame'
  | 'art-split-duotone'
  | 'art-blush-curve'
  | 'art-diagonal-hex'
  | 'art-ribbon-arrow'
  | 'art-pill-timeline'
  | 'art-crescent-ribbon'
  | 'art-pill-outline'
  | 'art-olive-wedge'
  | 'art-teal-arches'
  | 'art-editorial-masthead'
  | 'art-organic-blobs'
  | 'art-corner-wave'
  | 'art-dual-timeline'
  | 'art-executive-strip'
  | 'art-floating-banner';

export type FontPairingId =
  | 'jakarta'
  | 'outfit'
  | 'dmsans'
  | 'manrope'
  | 'playfair'
  | 'fraunces'
  | 'lora'
  | 'mono';

export type SectionKey =
  | 'summary'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'languages'
  | 'certificates'
  | 'activities'
  | 'awards'
  | 'publications'
  | 'references'
  | 'customSections';

export interface PersonalInfo {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photoUrl?: string;
  showPhoto: boolean;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  department: string;
  startDate: string;
  endDate: string;
  gpa: string;
  location: string;
  coursework: string;
  achievements: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  type: string;
  startDate: string;
  endDate: string;
  location: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  technologies: string;
  link: string;
  date: string;
  description: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export type LanguageLevelKey = 'beginner' | 'intermediate' | 'upper' | 'advanced' | 'native';

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
  levelScore?: number; // 1: Başlangıç, 2: Orta, 3: Üst-Orta, 4: İleri, 5: Ana Dil
}

export interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  skillsVerified?: string[];
  included?: boolean; // true by default; lets students store ~20 certificates and toggle which ones appear on the CV
  featured?: boolean; // prioritizes the certificate at the top of the CV certificate section
}

export interface ActivityItem {
  id: string;
  organization: string;
  role: string;
  date: string;
  description: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  publisher: string;
  date: string;
  link?: string;
  description: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  title: string;
  organization: string;
  contact: string;
  relation?: string;
}

export interface CustomSectionItem {
  id: string;
  heading: string;
  subtitle?: string;
  date?: string;
  description: string;
}

export interface CVData {
  personal: PersonalInfo;
  summary: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  languages: LanguageItem[];
  certificates: CertificateItem[];
  activities: ActivityItem[];
  awards?: AwardItem[];
  publications?: PublicationItem[];
  references?: ReferenceItem[];
  customSections?: CustomSectionItem[];
  sectionOrder: SectionKey[];
  visibleSections: Record<SectionKey, boolean>;
}

export type CanvasShapeKind =
  | 'rect'
  | 'rounded-rect'
  | 'circle'
  | 'pill'
  | 'arch-top'
  | 'triangle'
  | 'diamond'
  | 'hexagon'
  | 'star'
  | 'diagonal-banner'
  | 'corner-ribbon'
  | 'wave-top'
  | 'wave-bottom'
  | 'dots-grid'
  | 'line-divider'
  | 'vertical-accent'
  | 'ring-outline'
  | 'blob'
  | 'arrow-ribbon'
  | 'bracket-frame';

export interface CanvasShapeElement {
  id: string;
  kind: 'shape';
  shape: CanvasShapeKind;
  label?: string;
  x: number; // px on 794x1122 A4 canvas
  y: number;
  width: number;
  height: number;
  fillColor: string;
  strokeColor?: string;
  strokeWidth?: number;
  opacity: number; // 0.05 - 1
  rotation: number; // degrees
  layer: 'back' | 'front';
}

export interface CanvasTextElement {
  id: string;
  kind: 'text';
  variant: 'heading' | 'subheading' | 'body';
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontWeight: '400' | '600' | '700' | '800';
  italic?: boolean;
  align: 'left' | 'center' | 'right';
  color: string;
  bgColor?: string;
  fontFamily?: string;
  opacity: number;
  rotation: number;
  layer: 'back' | 'front';
}

export type CanvasElement = CanvasShapeElement | CanvasTextElement;

export interface PageFitInfo {
  pageNumber: number;
  naturalHeightPx: number;
  maxHeightPx: number;
  fillPercent: number;
  fitFactor: number;
  isOverflowAdjusted: boolean;
}

export interface CVQRCodeConfig {
  enabled: boolean;
  url: string;
  label: string;
  position: 'header-right' | 'sidebar-bottom' | 'footer-corner';
  sizePx: number;
}

export interface CVTheme {
  primaryColor: string;
  accentColor: string;
  textColor: string;
  sidebarBgColor: string;
  paperBgColor: string;
  fontPairing: FontPairingId;
  fontSizeScale: number;
  lineHeightScale: number;
  pagePaddingMm: number;
  sectionGapPx: number;
  headerStyle: 'left' | 'centered' | 'split';
  dividerStyle: 'line' | 'thick' | 'dotted' | 'subtle' | 'boxed';
  skillDisplayStyle: 'clean-list' | 'inline-dots' | 'grid-bars' | 'structured-tags';
  photoShape: 'circle' | 'rounded' | 'square';
  layout: LayoutSkeleton;
  languageDisplayStyle?: 'bar' | 'dots' | 'text';
  certificatePlacement?: 'main-grid' | 'main-list' | 'sidebar' | 'compact-inline';
  canvasElements?: CanvasElement[];
  qrCode?: CVQRCodeConfig;
}

export interface CVDocument {
  id: string;
  title: string;
  templateId: string;
  cvLanguage: CVLanguage;
  updatedAt: string;
  data: CVData;
  theme: CVTheme;
}

export interface TemplatePreset {
  id: string;
  name: string;
  subtitle: string;
  category: TemplateCategory;
  categoryLabel: string;
  recommendedFor: string;
  badgeText: string;
  theme: CVTheme;
  sampleData: CVData;
}

export interface CareerEventLink {
  title: string;
  organizer: string;
  category: string; // Bootcamp, Hackathon, Staj Programı, Kariyer Zirvesi, Ücretsiz Sertifika
  status: string; // Örn: "Kayıtları Açık"
  url: string;
  description?: string;
}

export type ChatMode =
  | 'cv_helper'
  | 'objective_critique'
  | 'career_venting'
  | 'live_events'
  | 'trend_compare'
  | 'interview_prep';

export interface InterviewAnswerEvaluation {
  score: number; // 0-100
  verdictLabel: string; // Örn: "Güçlü Teknik Yanıt — Somut Metrik Eklenmeli"
  strengths: string[];
  improvements: string[];
  idealAnswerExample: string;
}

export interface InterviewChatTurn {
  id: string;
  role: 'interviewer' | 'candidate';
  text: string;
  questionCategory?: string; // Örn: "İş Tecrübesi & Teknik Derinlik", "Sektörel Vaka", "STAR Davranışsal"
  questionHint?: string;
  evaluation?: InterviewAnswerEvaluation;
}

export interface CareerCoachReview {
  readinessLabel: string;
  objectiveScore?: number; // 0-100 realistic HR score
  objectiveVerdict?: string; // Candid, realistic assessment without flattery
  strengths: string[];
  improvements: string[];
  actionableSteps: string[];
  suggestedSummary: string;
  recommendedEvents?: CareerEventLink[];
}

export interface SectorTrendSkillItem {
  skill: string;
  demandLevel: 'Yüksek Talep' | 'Hızla Yükselen' | 'Temel Standart';
  demandScore: number; // 0-100
  inUserCV: boolean;
  marketNote: string;
}

export interface SectorTrendRadarAxis {
  axis: string;
  cvScore: number; // 0-100
  targetRoleScore: number; // 0-100
  marketScore: number; // 0-100
}

export interface SectorTrendComparison {
  sectorTitle: string;
  marketMatchPercent: number; // 0-100
  summary: string;
  matchedSkills: string[];
  missingTrendingSkills: string[];
  trendingSkills: SectorTrendSkillItem[];
  radarAxes?: SectorTrendRadarAxis[];
  sources?: { title: string; url: string }[];
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: ChatMode;
  suggestedAction?: {
    type: 'summary' | 'experience_bullet' | 'project_bullet' | 'skills';
    label: string;
    content: string;
  };
  events?: CareerEventLink[];
  trendComparison?: SectorTrendComparison;
  interviewEvaluation?: InterviewAnswerEvaluation;
}

export interface CareerSkillGapItem {
  skillName: string;
  category:
    | 'Teknik Beceri'
    | 'Sektörel Araç'
    | 'Sertifikasyon'
    | 'Deneyim & Proje'
    | 'Yabancı Dil & İletişim';
  currentLevel: number; // 0-100
  targetLevel: number; // 0-100
  priority: 'Kritik' | 'Yüksek' | 'Önerilen';
  status: 'missing' | 'partial' | 'present';
  reason: string;
}

export interface CareerRoadmapResource {
  id: string;
  title: string;
  type: 'course' | 'certificate' | 'event';
  provider: string;
  targetSkill: string;
  duration: string;
  priority: 'Kritik' | 'Yüksek' | 'Önerilen';
  url: string;
  description: string;
}

export interface CareerRoadmapStage {
  stageNumber: number;
  title: string;
  timeframe: string;
  focusSummary: string;
  milestones: string[];
  skillsToAcquire: string[];
  recommendedResources: CareerRoadmapResource[];
}

export interface CareerRoadmapAnalysis {
  targetGoal: string;
  targetSector: string;
  overallMatchScore: number; // 0-100
  matchSummary: string;
  dimensionScores: {
    label: string;
    currentScore: number;
    targetScore: number;
  }[];
  existingStrengths: string[];
  missingSkills: CareerSkillGapItem[];
  stages: CareerRoadmapStage[];
}

export interface JobMatchKeywordItem {
  keyword: string;
  category:
    | 'Teknik Beceri'
    | 'Araç & Teknoloji'
    | 'Sektörel Yetkinlik'
    | 'Sosyal & Yönetsel';
  importance: 'Kritik' | 'Yüksek' | 'Önerilen';
  foundInCV: boolean;
  suggestion: string;
}

export interface JobMatchExperienceRewrite {
  targetType: 'experience' | 'project';
  targetName: string;
  originalSummary: string;
  optimizedBullet: string;
}

export interface JobPostingMatchAnalysis {
  detectedJobTitle: string;
  detectedCompanyOrSector: string;
  atsMatchScore: number; // 0-100
  matchVerdict: string;
  matchedKeywords: string[];
  missingKeywords: JobMatchKeywordItem[];
  recommendedTitle: string;
  optimizedSummary: string;
  recommendedSkillsToAdd: string[];
  experienceRewrites: JobMatchExperienceRewrite[];
  actionableTips: string[];
}

export interface InterviewPrepQuestion {
  id: number;
  question: string;
  category: string;
  difficulty: 'Zor' | 'Çok Zor' | 'Kritik';
  whyAsked: string;
  answeringTips: string[];
  starFramework: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  avoidPitfalls: string[];
  sampleAnswerOutline: string;
}

export interface InterviewPrepResult {
  targetRoleSummary: string;
  readinessNote: string;
  keyThemes: string[];
  questions: InterviewPrepQuestion[];
}

export interface CoverLetterResult {
  coverLetterTitle: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signOff: string;
  emailSubject: string;
  emailBody: string;
  linkedinMessage: string;
}

export type ApplicationStatus =
  | 'applied'
  | 'reviewing'
  | 'interview'
  | 'offer'
  | 'rejected';

export interface JobApplicationItem {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  cvDocId: string;
  cvDocTitle: string;
  appliedDate: string;
  interviewDate: string;
  location: string;
  postingUrl: string;
  notes: string;
  updatedAt: string;
}

export interface ATSRadarIssue {
  id: string;
  severity: 'critical' | 'warning' | 'tip';
  category:
    | 'contact'
    | 'passive_verb'
    | 'metrics'
    | 'spelling_format'
    | 'density';
  title: string;
  detail: string;
  targetPath?: {
    section: 'summary' | 'experience' | 'projects' | 'personal';
    itemId?: string;
    originalText?: string;
  };
  canAutoFix?: boolean;
  localFixValue?: string;
}

export interface ATSRadarReport {
  overallScore: number; // 0-100
  statusLabel: string;
  categoryScores: {
    contact: number;
    actionVerbs: number;
    metrics: number;
    formatting: number;
    density: number;
  };
  issues: ATSRadarIssue[];
  passedChecks: string[];
}

export type SuccessStoryCategory =
  | 'interview'
  | 'internship'
  | 'offer'
  | 'career_switch'
  | 'abroad';

export type StoryReactionType = 'inspired' | 'helpful' | 'congrats';

export interface CommunitySuccessStory {
  id: string;
  authorUid?: string;
  authorAlias: string;
  category: SuccessStoryCategory;
  sector: string;
  title: string;
  story: string;
  keyTip: string;
  inspiredCount: number;
  helpfulCount: number;
  congratsCount: number;
  createdAt: string;
  isSeed?: boolean;
}

export interface StoryUserReactionState {
  inspired: boolean;
  helpful: boolean;
  congrats: boolean;
}

export type HistoricalStoryCategory =
  | 'teknoloji'
  | 'sanayi'
  | 'girisimcilik'
  | 'medya'
  | 'bilim';

export interface HistoricalSuccessStory {
  id: string;
  name: string;
  roleTitle: string;
  companyOrField: string;
  era: string;
  origin: string;
  category: HistoricalStoryCategory;
  categoryLabel: string;
  monogram: string;
  accentHex: string;
  turningPointTitle: string;
  turningPointSummary: string;
  storyParagraphs: string[];
  careerLessons: string[];
  quote: string;
  initialInspiredCount: number;
}

export type SupportingDocCategory =
  | 'portfolio'
  | 'transcript'
  | 'certificate'
  | 'reference'
  | 'cover_letter'
  | 'other';

export interface SupportingDocumentMeta {
  id: string;
  docId: string;
  fileName: string;
  title: string;
  category: SupportingDocCategory;
  fileSize: number;
  pageCount: number;
  includedInExport: boolean;
  order: number;
  addedAt: string;
}


