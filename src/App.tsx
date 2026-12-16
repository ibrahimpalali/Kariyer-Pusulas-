import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignVerticalSpaceAround,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  Download,
  FileCheck2,
  FileText,
  FileUp,
  ImageDown,
  KeyRound,
  Layers,
  LayoutGrid,
  Loader2,
  Lock,
  Mail,
  Menu,
  MessageSquareQuote,
  Mic,
  Moon,
  Paperclip,
  Printer,
  Radar,
  Redo2,
  Save,
  Send,
  ShieldCheck,
  Sun,
  Trash2,
  Trophy,
  Undo2,
  Upload,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CertificateItem,
  CVData,
  CVDocument,
  CVLanguage,
  CVTheme,
  JobApplicationItem,
  PageFitInfo,
  SupportingDocumentMeta,
  TemplatePreset,
} from './types/cv';
import { TEMPLATE_PRESETS } from './data/templates';
import { TargetFieldSection } from './data/careerPhrases';
import { CVPreviewSheet } from './components/CVPreviewSheet';
import { EditorSidebar } from './components/EditorSidebar';
import { TemplateGalleryView } from './components/TemplateGalleryView';
import { AIRewriteModal } from './components/AIRewriteModal';
import { PhotoCropModal } from './components/PhotoCropModal';
import { CertificateScannerModal } from './components/CertificateScannerModal';
import { PhraseHelperModal } from './components/PhraseHelperModal';
import { CustomTemplateModal } from './components/CustomTemplateModal';
import { CareerRoadmapModal } from './components/CareerRoadmapModal';
import { JobMatcherModal } from './components/JobMatcherModal';
import {
  InterviewModalTab,
  InterviewPrepModal,
} from './components/InterviewPrepModal';
import { PageMapWidget } from './components/PageMapWidget';
import { CoverLetterModal } from './components/CoverLetterModal';
import { ApplicationKanbanModal } from './components/ApplicationKanbanModal';
import { ImportCVModal } from './components/ImportCVModal';
import { ATSRadarModal } from './components/ATSRadarModal';
import { SuccessStoriesView } from './components/SuccessStoriesView';
import { CreatorLockModal } from './components/CreatorLockModal';
import { HRMessageTemplatesModal } from './components/HRMessageTemplatesModal';
import { SectorCompetencyModal } from './components/SectorCompetencyModal';
import { SupportingDocsModal } from './components/SupportingDocsModal';
import { GeminiApiKeyModal } from './components/GeminiApiKeyModal';
import {
  byokFetch,
  clearStoredGeminiApiKey,
  hasStoredGeminiApiKey,
  installApiKeyInactivityMonitor,
  subscribeApiKeyModalRequest,
  subscribeGeminiApiKey,
} from './utils/geminiByok';
import {
  exportCVToJSON,
  exportCVToPDF,
  exportCVToPNG,
} from './utils/exportCV';
import {
  cloneSupportingDocsForDraft,
  deleteSupportingDocsForDraft,
  getIncludedSupportingDocsWithBytes,
  listSupportingDocsMeta,
} from './utils/supportingDocsStorage';
import { autoBalanceCVLayout, paginateCVData } from './utils/paginateCV';
import { analyzeCVForATSRadar } from './utils/atsRadar';
import {
  normalizeCVData,
  normalizeCVDocument,
  normalizeCVTheme,
} from './utils/normalizeCV';
import {
  parseJsonResponseSafe,
  safeLocalStorageGet,
  safeLocalStorageSet,
} from './utils/safeJson';

const STORAGE_KEY = 'kariyer_pusulasi_cv_docs_v1';
const ACTIVE_DOC_KEY = 'kariyer_pusulasi_active_doc_id_v1';
const CUSTOM_TEMPLATES_KEY = 'kariyer_pusulasi_custom_templates_v1';
const APPLICATIONS_KEY = 'kariyer_pusulasi_applications_v1';
const DARK_MODE_KEY = 'kariyer_pusulasi_dark_mode_v1';
const RESET_BACKUP_KEY = 'kariyer_pusulasi_reset_backups_v1';

interface CVResetBackup {
  data: CVData;
  theme: CVTheme;
  cvLanguage: CVLanguage;
  savedAt: string;
}

function createEmptyCVData(current: CVData): CVData {
  return {
    personal: {
      fullName: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      photoUrl: undefined,
      showPhoto: false,
    },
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
    sectionOrder: [...current.sectionOrder],
    visibleSections: { ...current.visibleSections },
  };
}

function isCVDataEmpty(data: CVData): boolean {
  const p = data.personal;
  const hasPersonal = Boolean(
    p.fullName.trim() ||
      p.title.trim() ||
      p.email.trim() ||
      p.phone.trim() ||
      p.location.trim() ||
      p.website.trim() ||
      p.linkedin.trim() ||
      p.github.trim() ||
      p.photoUrl
  );
  return (
    !hasPersonal &&
    !data.summary.trim() &&
    data.education.length === 0 &&
    data.experience.length === 0 &&
    data.projects.length === 0 &&
    data.skills.length === 0 &&
    data.languages.length === 0 &&
    data.certificates.length === 0 &&
    data.activities.length === 0 &&
    (data.awards?.length || 0) === 0 &&
    (data.publications?.length || 0) === 0 &&
    (data.references?.length || 0) === 0 &&
    (data.customSections?.length || 0) === 0
  );
}

function getDefaultLockedCreator(): string {
  try {
    const bytes = Uint8Array.from(atob('xLBicmFoaW0gUGFsYWzEsQ=='), (ch) =>
      ch.charCodeAt(0)
    );
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return '\u0130brahim Palal\u0131';
  }
}

function createInitialDoc(
  preset: TemplatePreset = TEMPLATE_PRESETS[0]
): CVDocument {
  return {
    id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: `${preset.name} CV Taslağım`,
    templateId: preset.id,
    cvLanguage: 'tr',
    updatedAt: new Date().toISOString(),
    data: JSON.parse(JSON.stringify(preset.sampleData)),
    theme: JSON.parse(JSON.stringify(preset.theme)),
  };
}

export default function App() {
  const [savedDocs, setSavedDocs] = useState<CVDocument[]>(() => {
    try {
      const raw = safeLocalStorageGet(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed
            .filter((item) => item && typeof item === 'object')
            .map((item) => normalizeCVDocument(item, TEMPLATE_PRESETS[0]));
          if (normalized.length > 0) {
            return normalized;
          }
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return [createInitialDoc(TEMPLATE_PRESETS[0])];
  });

  const [activeDocId, setActiveDocId] = useState<string>(() => {
    const savedId = safeLocalStorageGet(ACTIVE_DOC_KEY);
    if (savedId && savedDocs.some((d) => d.id === savedId)) {
      return savedId;
    }
    return savedDocs[0]?.id || '';
  });

  const [viewMode, setViewMode] = useState<'editor' | 'gallery' | 'stories'>(
    'editor'
  );
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return safeLocalStorageGet(DARK_MODE_KEY) === 'true';
  });
  const [zoom, setZoom] = useState<number>(0.82);
  const [measuredFit, setMeasuredFit] = useState<PageFitInfo | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const printTitleTimeoutRef = useRef<number | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
      toastTimeoutRef.current = null;
    }, 2800);
  }, []);

  // Server-verified & password-locked creator attribution state
  const [lockedCreatorName, setLockedCreatorName] = useState<string>(() =>
    getDefaultLockedCreator()
  );
  const [isDefaultCreator, setIsDefaultCreator] = useState<boolean>(true);
  const [isCreatorLockEditable, setIsCreatorLockEditable] =
    useState<boolean>(false);
  const [isCreatorLockOpen, setIsCreatorLockOpen] = useState<boolean>(false);
  const creatorNameRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/attribution')
      .then((r) => (r.ok ? parseJsonResponseSafe(r) : null))
      .then((json) => {
        if (active && json && typeof json.creatorName === 'string') {
          setLockedCreatorName(json.creatorName);
          setIsDefaultCreator(Boolean(json.isDefault));
          setIsCreatorLockEditable(Boolean(json.editable));
        }
      })
      .catch(() => {
        // Keep canonical locked attribution on offline/network error
      });
    return () => {
      active = false;
    };
  }, []);

  // Anti-tamper guard: restores verified locked creator name if edited via browser DevTools
  useEffect(() => {
    const el = creatorNameRef.current;
    if (!el) return;
    if (el.textContent !== lockedCreatorName) {
      el.textContent = lockedCreatorName;
    }
    const observer = new MutationObserver(() => {
      if (el.textContent !== lockedCreatorName) {
        el.textContent = lockedCreatorName;
      }
    });
    observer.observe(el, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [lockedCreatorName]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    safeLocalStorageSet(DARK_MODE_KEY, String(isDarkMode));
  }, [isDarkMode]);

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      showToast(
        next ? 'Gece Modu etkinleştirildi.' : 'Gündüz Modu etkinleştirildi.'
      );
      return next;
    });
  };

  const handleMeasureFit = useCallback((info: PageFitInfo) => {
    setMeasuredFit((prev) => {
      if (
        prev &&
        prev.pageNumber === info.pageNumber &&
        prev.naturalHeightPx === info.naturalHeightPx &&
        prev.fillPercent === info.fillPercent &&
        prev.fitFactor === info.fitFactor &&
        prev.isOverflowAdjusted === info.isOverflowAdjusted
      ) {
        return prev;
      }
      return info;
    });
  }, []);
  const [lastSavedTime, setLastSavedTime] = useState<string>(() =>
    new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  // Undo / Redo stacks for active document
  const [pastStates, setPastStates] = useState<
    { data: CVData; theme: CVTheme; cvLanguage: CVLanguage }[]
  >([]);
  const [futureStates, setFutureStates] = useState<
    { data: CVData; theme: CVTheme; cvLanguage: CVLanguage }[]
  >([]);
  const [resetBackups, setResetBackups] = useState<Record<string, CVResetBackup>>(
    () => {
      try {
        const raw = safeLocalStorageGet(RESET_BACKUP_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return parsed as Record<string, CVResetBackup>;
          }
        }
      } catch {
        // ignore storage errors
      }
      return {};
    }
  );

  useEffect(() => {
    try {
      safeLocalStorageSet(RESET_BACKUP_KEY, JSON.stringify(resetBackups));
    } catch {
      // ignore storage errors
    }
  }, [resetBackups]);

  // Modals state
  const [rewriteModal, setRewriteModal] = useState<{
    isOpen: boolean;
    initialText: string;
    fieldLabel: string;
    onApply: (newText: string) => void;
  }>({
    isOpen: false,
    initialText: '',
    fieldLabel: '',
    onApply: () => {},
  });

  const [phraseModal, setPhraseModal] = useState<{
    isOpen: boolean;
    section: TargetFieldSection;
    sectionTitle: string;
    onSelect: (text: string, mode: 'replace' | 'append') => void;
  }>({
    isOpen: false,
    section: 'summary',
    sectionTitle: 'Profil Özeti',
    onSelect: () => {},
  });

  const [isPhotoCropOpen, setIsPhotoCropOpen] = useState(false);
  const [isCertScannerOpen, setIsCertScannerOpen] = useState(false);
  const [isCustomTemplateOpen, setIsCustomTemplateOpen] = useState(false);
  const [isCareerRoadmapOpen, setIsCareerRoadmapOpen] = useState(false);
  const [isJobMatcherOpen, setIsJobMatcherOpen] = useState(false);
  const [isInterviewPrepOpen, setIsInterviewPrepOpen] = useState(false);
  const [interviewModalTab, setInterviewModalTab] =
    useState<InterviewModalTab>('mock');
  const [isCoverLetterOpen, setIsCoverLetterOpen] = useState(false);
  const [isKanbanOpen, setIsKanbanOpen] = useState(false);
  const [isImportCVOpen, setIsImportCVOpen] = useState(false);
  const [isATSRadarOpen, setIsATSRadarOpen] = useState(false);
  const [isHRTemplatesOpen, setIsHRTemplatesOpen] = useState(false);
  const [isSectorAnalysisOpen, setIsSectorAnalysisOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<
    'career' | 'tools' | 'workspace' | 'mobile' | null
  >(null);
  const headerNavRef = useRef<HTMLElement | null>(null);
  const workspaceMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      const inHeader = headerNavRef.current?.contains(target);
      const inWorkspace = workspaceMenuRef.current?.contains(target);
      if (!inHeader && !inWorkspace) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openMenu]);

  // BYOK Gemini API Key Modal & Reactive Key Status
  const [hasGeminiApiKey, setHasGeminiApiKey] = useState<boolean>(() =>
    hasStoredGeminiApiKey()
  );
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(
    () => !hasStoredGeminiApiKey()
  );
  const [apiKeyModalNotice, setApiKeyModalNotice] = useState<string | null>(
    null
  );

  useEffect(() => {
    const unsubKey = subscribeGeminiApiKey((hasKey) => {
      setHasGeminiApiKey(hasKey);
    });
    const unsubModal = subscribeApiKeyModalRequest((notice) => {
      setApiKeyModalNotice(notice || null);
      setIsApiKeyModalOpen(true);
      if (notice) {
        showToast(notice);
      }
    });
    return () => {
      unsubKey();
      unsubModal();
    };
  }, [showToast]);

  // 15-minute inactivity auto-cleanup for active API key
  useEffect(() => {
    if (!hasGeminiApiKey) return;
    return installApiKeyInactivityMonitor((timeoutMsg) => {
      setHasGeminiApiKey(false);
      setOpenMenu(null);
      setApiKeyModalNotice(timeoutMsg);
      setIsApiKeyModalOpen(true);
      showToast(timeoutMsg);
    });
  }, [hasGeminiApiKey, showToast]);

  const handleQuickDeleteApiKey = useCallback(() => {
    clearStoredGeminiApiKey();
    setHasGeminiApiKey(false);
    setOpenMenu(null);
    setApiKeyModalNotice(null);
    setIsApiKeyModalOpen(true);
    showToast('API anahtarınız tarayıcıdan tamamen silindi');
  }, [showToast]);

  // Kanban Job Applications state
  const [applications, setApplications] = useState<JobApplicationItem[]>(() => {
    try {
      const raw = safeLocalStorageGet(APPLICATIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validStatuses = new Set([
            'applied',
            'reviewing',
            'interview',
            'offer',
            'rejected',
          ]);
          return parsed
            .filter(
              (item): item is Record<string, unknown> =>
                Boolean(item) && typeof item === 'object' && !Array.isArray(item)
            )
            .map((item, idx) => ({
              id:
                typeof item.id === 'string' && item.id.trim()
                  ? item.id
                  : `app_migrated_${idx}`,
              company: typeof item.company === 'string' ? item.company : '',
              role: typeof item.role === 'string' ? item.role : '',
              status: validStatuses.has(String(item.status))
                ? (item.status as JobApplicationItem['status'])
                : 'applied',
              cvDocId: typeof item.cvDocId === 'string' ? item.cvDocId : '',
              cvDocTitle:
                typeof item.cvDocTitle === 'string'
                  ? item.cvDocTitle
                  : 'CV Taslağı',
              appliedDate:
                typeof item.appliedDate === 'string' ? item.appliedDate : '',
              interviewDate:
                typeof item.interviewDate === 'string' ? item.interviewDate : '',
              location: typeof item.location === 'string' ? item.location : '',
              postingUrl:
                typeof item.postingUrl === 'string' ? item.postingUrl : '',
              notes: typeof item.notes === 'string' ? item.notes : '',
              updatedAt:
                typeof item.updatedAt === 'string'
                  ? item.updatedAt
                  : new Date().toISOString(),
            }))
            .filter((item) => item.company.trim() || item.role.trim());
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [customTemplates, setCustomTemplates] = useState<TemplatePreset[]>(() => {
    try {
      const raw = safeLocalStorageGet(CUSTOM_TEMPLATES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (item): item is TemplatePreset =>
              Boolean(item) &&
              typeof item === 'object' &&
              !Array.isArray(item) &&
              typeof item.id === 'string' &&
              typeof item.name === 'string' &&
              Boolean(item.theme) &&
              typeof item.theme === 'object' &&
              Boolean(item.sampleData) &&
              typeof item.sampleData === 'object'
          );
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingPNG, setIsExportingPNG] = useState(false);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [isSupportingDocsOpen, setIsSupportingDocsOpen] = useState(false);
  const [supportingDocs, setSupportingDocs] = useState<
    SupportingDocumentMeta[]
  >([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const a4ViewportRef = useRef<HTMLDivElement | null>(null);

  const activeDoc =
    savedDocs.find((d) => d.id === activeDocId) || savedDocs[0];

  useEffect(() => {
    let cancelled = false;
    listSupportingDocsMeta(activeDoc.id)
      .then((items) => {
        if (!cancelled) {
          setSupportingDocs(items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSupportingDocs([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeDoc.id]);

  const includedSupportingCount = useMemo(
    () => supportingDocs.filter((d) => d.includedInExport).length,
    [supportingDocs]
  );

  const paginated = useMemo(
    () =>
      paginateCVData(activeDoc.data, activeDoc.theme, activeDoc.cvLanguage),
    [activeDoc.data, activeDoc.theme, activeDoc.cvLanguage]
  );

  const safePageIdx = Math.max(
    0,
    Math.min(activePageIndex, paginated.totalPages - 1)
  );

  const [isAutoFitZoom, setIsAutoFitZoom] = useState(true);

  const fitA4ToViewport = useCallback(() => {
    const vp = a4ViewportRef.current;
    if (!vp) return;
    const availW = Math.max(240, vp.clientWidth - 40);
    const availH = Math.max(280, vp.clientHeight - 56);
    const scaleW = availW / 794;
    const scaleH = availH / 1122;
    const best = Math.min(scaleW, scaleH, 1.0);
    setZoom(Math.max(0.32, Math.min(1.0, Number(best.toFixed(3)))));
  }, []);

  useEffect(() => {
    if (viewMode !== 'editor' || !isAutoFitZoom) return;
    const vp = a4ViewportRef.current;
    if (!vp) return;
    const rafId = requestAnimationFrame(() => fitA4ToViewport());
    if (typeof ResizeObserver === 'undefined') {
      return () => cancelAnimationFrame(rafId);
    }
    const ro = new ResizeObserver(() => {
      fitA4ToViewport();
    });
    ro.observe(vp);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [viewMode, isAutoFitZoom, fitA4ToViewport]);

  // Auto-save to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDocs));
      localStorage.setItem(ACTIVE_DOC_KEY, activeDoc.id);
      setLastSavedTime(
        new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [savedDocs, activeDoc.id]);

  const atsReport = useMemo(
    () =>
      analyzeCVForATSRadar(
        activeDoc.data,
        measuredFit?.fillPercent ?? paginated.page1FillPercent,
        measuredFit?.isOverflowAdjusted ?? false
      ),
    [activeDoc.data, measuredFit, paginated.page1FillPercent]
  );

  // Persist Kanban applications to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
    } catch {
      // ignore storage quota errors
    }
  }, [applications]);

  useEffect(() => {
    try {
      localStorage.setItem(
        CUSTOM_TEMPLATES_KEY,
        JSON.stringify(customTemplates)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [customTemplates]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
      if (printTitleTimeoutRef.current !== null) {
        window.clearTimeout(printTitleTimeoutRef.current);
      }
    };
  }, []);

  const handleSaveApplication = (item: JobApplicationItem) => {
    setApplications((prev) => {
      const exists = prev.some((a) => a.id === item.id);
      return exists
        ? prev.map((a) => (a.id === item.id ? item : a))
        : [item, ...prev];
    });
  };

  const handleDeleteApplication = (appId: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    showToast('Başvuru kaydı panodan silindi.');
  };

  const pushHistory = () => {
    setPastStates((prev) => [
      ...prev.slice(-19),
      {
        data: JSON.parse(JSON.stringify(activeDoc.data)),
        theme: JSON.parse(JSON.stringify(activeDoc.theme)),
        cvLanguage: activeDoc.cvLanguage,
      },
    ]);
    setFutureStates([]);
  };

  const updateActiveDoc = (
    updater: (doc: CVDocument) => CVDocument,
    recordUndo = true
  ) => {
    if (recordUndo) {
      pushHistory();
    }
    setSavedDocs((prev) =>
      prev.map((doc) =>
        doc.id === activeDoc.id
          ? {
              ...updater(doc),
              updatedAt: new Date().toISOString(),
            }
          : doc
      )
    );
  };

  const handleUndo = () => {
    if (pastStates.length === 0) return;
    const previous = pastStates[pastStates.length - 1];
    setPastStates((prev) => prev.slice(0, -1));
    setFutureStates((prev) => [
      ...prev,
      {
        data: JSON.parse(JSON.stringify(activeDoc.data)),
        theme: JSON.parse(JSON.stringify(activeDoc.theme)),
        cvLanguage: activeDoc.cvLanguage,
      },
    ]);
    updateActiveDoc(
      (doc) => ({
        ...doc,
        data: previous.data,
        theme: previous.theme,
        cvLanguage: previous.cvLanguage,
      }),
      false
    );
  };

  const handleRedo = () => {
    if (futureStates.length === 0) return;
    const next = futureStates[futureStates.length - 1];
    setFutureStates((prev) => prev.slice(0, -1));
    setPastStates((prev) => [
      ...prev,
      {
        data: JSON.parse(JSON.stringify(activeDoc.data)),
        theme: JSON.parse(JSON.stringify(activeDoc.theme)),
        cvLanguage: activeDoc.cvLanguage,
      },
    ]);
    updateActiveDoc(
      (doc) => ({
        ...doc,
        data: next.data,
        theme: next.theme,
        cvLanguage: next.cvLanguage,
      }),
      false
    );
  };

  const activeResetBackup = resetBackups[activeDoc.id] || null;
  const activeTemplatePreset = useMemo(() => {
    const allTemplates = [...customTemplates, ...TEMPLATE_PRESETS];
    return (
      allTemplates.find((t) => t.id === activeDoc.templateId) ||
      TEMPLATE_PRESETS[0]
    );
  }, [customTemplates, activeDoc.templateId]);

  const activeCVIsBlank = useMemo(
    () => isCVDataEmpty(activeDoc.data),
    [activeDoc.data]
  );

  const canRestoreCVData = Boolean(
    activeResetBackup || pastStates.length > 0 || activeCVIsBlank
  );

  const restoreButtonLabel = activeResetBackup
    ? 'Sıfırlanan CV bilgilerini tek tıkla geri getir'
    : pastStates.length > 0
    ? 'Önceki CV durumuna geri dön'
    : 'Aktif şablonun örnek CV bilgilerini geri getir';

  const handleResetCVData = () => {
    if (activeCVIsBlank) {
      showToast('CV bilgileri zaten boş.');
      return;
    }
    const snapshot: CVResetBackup = {
      data: JSON.parse(JSON.stringify(activeDoc.data)),
      theme: JSON.parse(JSON.stringify(activeDoc.theme)),
      cvLanguage: activeDoc.cvLanguage,
      savedAt: new Date().toISOString(),
    };
    setResetBackups((prev) => ({
      ...prev,
      [activeDoc.id]: snapshot,
    }));
    updateActiveDoc((doc) => ({
      ...doc,
      data: createEmptyCVData(doc.data),
    }));
    showToast(
      "CV bilgileri sıfırlandı. 'Geri Getir' butonuyla tüm bilgilerinizi anında geri yükleyebilirsiniz."
    );
  };

  const switchActiveDoc = (docId: string) => {
    setActiveDocId(docId);
    setPastStates([]);
    setFutureStates([]);
    setActivePageIndex(0);
  };

  const handleRestoreCVData = () => {
    if (activeResetBackup) {
      const restored = normalizeCVData(
        activeResetBackup.data,
        createEmptyCVData(activeDoc.data)
      );
      const restoredTheme = normalizeCVTheme(
        activeResetBackup.theme,
        activeTemplatePreset.theme
      );
      updateActiveDoc((doc) => ({
        ...doc,
        data: restored,
        theme: restoredTheme,
        cvLanguage: activeResetBackup.cvLanguage === 'en' ? 'en' : 'tr',
      }));
      setResetBackups((prev) => {
        const next = { ...prev };
        delete next[activeDoc.id];
        return next;
      });
      showToast('Sıfırlanan CV bilgileriniz eksiksiz geri getirildi!');
      return;
    }
    if (pastStates.length > 0) {
      handleUndo();
      showToast('Önceki CV bilgileriniz geri getirildi.');
      return;
    }
    if (activeCVIsBlank) {
      updateActiveDoc((doc) => ({
        ...doc,
        data: JSON.parse(JSON.stringify(activeTemplatePreset.sampleData)),
      }));
      showToast(
        `"${activeTemplatePreset.name}" şablonunun örnek CV bilgileri geri getirildi.`
      );
    }
  };

  const handleAutoBalanceLayout = () => {
    if (activeCVIsBlank) {
      showToast('Dengelenecek CV içeriği bulunmuyor. Önce bilgilerinizi ekleyin.');
      return;
    }
    const result = autoBalanceCVLayout(
      activeDoc.data,
      activeDoc.theme,
      activeDoc.cvLanguage,
      measuredFit
    );
    if (!result.changed) {
      showToast(result.summaryMessage);
      return;
    }
    updateActiveDoc((doc) => ({
      ...doc,
      theme: result.theme,
    }));
    if (activePageIndex >= result.nextPages) {
      setActivePageIndex(Math.max(0, result.nextPages - 1));
    }
    showToast(result.summaryMessage);
  };

  const handleSelectTemplateNewDoc = (preset: TemplatePreset) => {
    const newDoc = createInitialDoc(preset);
    setSavedDocs((prev) => [newDoc, ...prev]);
    switchActiveDoc(newDoc.id);
    setViewMode('editor');
    showToast(`"${preset.name}" şablonuyla yeni CV oluşturuldu.`);
  };

  const handleApplyTemplateStyleToCurrent = (preset: TemplatePreset) => {
    updateActiveDoc((doc) => ({
      ...doc,
      templateId: preset.id,
      theme: JSON.parse(JSON.stringify(preset.theme)),
    }));
    setViewMode('editor');
    showToast(`"${preset.name}" görünümü mevcut CV bilgilerinize uygulandı.`);
  };

  const handleDuplicateDoc = (docId: string) => {
    const target = savedDocs.find((d) => d.id === docId);
    if (!target) return;
    const copy: CVDocument = {
      ...JSON.parse(JSON.stringify(target)),
      id: `cv-${Date.now()}`,
      title: `${target.title} (Kopya)`,
      updatedAt: new Date().toISOString(),
    };
    setSavedDocs((prev) => [copy, ...prev]);
    switchActiveDoc(copy.id);
    cloneSupportingDocsForDraft(docId, copy.id).catch(() => {});
    showToast('CV taslağının kopyası (ekli belgeleriyle) oluşturuldu.');
  };

  const handleDeleteDoc = (docId: string) => {
    if (savedDocs.length <= 1) return;
    const remaining = savedDocs.filter((d) => d.id !== docId);
    setSavedDocs(remaining);
    setResetBackups((prev) => {
      if (!(docId in prev)) return prev;
      const next = { ...prev };
      delete next[docId];
      return next;
    });
    if (activeDoc.id === docId) {
      switchActiveDoc(remaining[0].id);
    }
    deleteSupportingDocsForDraft(docId).catch(() => {});
    showToast('CV taslağı silindi.');
  };

  const handleDownloadPDF = async (includeSupporting = true) => {
    if (isExportingPDF) return;
    setIsExportingPDF(true);
    try {
      const fileBase =
        activeDoc.data.personal.fullName?.trim() ||
        activeDoc.title ||
        'KariyerPusulasi_CV';
      const attachmentsToMerge = includeSupporting
        ? await getIncludedSupportingDocsWithBytes(activeDoc.id)
        : [];
      const result = await exportCVToPDF(
        activeDoc.data,
        activeDoc.theme,
        activeDoc.cvLanguage,
        `${fileBase}_CV`,
        attachmentsToMerge
      );

      if (result.mergedAttachmentsCount > 0) {
        const skippedNote =
          result.skippedFiles.length > 0
            ? ` (${result.skippedFiles.length} belge atlandı)`
            : '';
        showToast(
          `CV + ${result.mergedAttachmentsCount} destekleyici belge (toplam ${result.totalPages} sayfa) PDF paketi olarak indirildi!${skippedNote}`
        );
      } else {
        showToast(
          result.cvPages > 1
            ? `CV'niz (${result.cvPages} A4 sayfası) PDF olarak indirildi!`
            : "CV'niz A4 PDF olarak bilgisayarınıza indirildi!"
        );
      }
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : 'PDF oluşturulurken bir hata oluştu.'
      );
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleDownloadPNG = async () => {
    if (isExportingPNG) return;
    setIsExportingPNG(true);
    try {
      const fileBase =
        activeDoc.data.personal.fullName?.trim() ||
        activeDoc.title ||
        'KariyerPusulasi_CV';
      await exportCVToPNG(
        activeDoc.data,
        activeDoc.theme,
        activeDoc.cvLanguage,
        `${fileBase}_CV`,
        safePageIdx
      );
      showToast("CV'niz yüksek çözünürlüklü PNG olarak indirildi!");
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Görsel indirilirken bir hata oluştu.'
      );
    } finally {
      setIsExportingPNG(false);
    }
  };

  const handleBrowserPrint = () => {
    const originalTitle = document.title;
    document.title = activeDoc.title || 'Ogrenci_CV';
    window.print();
    if (printTitleTimeoutRef.current !== null) {
      window.clearTimeout(printTitleTimeoutRef.current);
    }
    printTitleTimeoutRef.current = window.setTimeout(() => {
      document.title = originalTitle;
      printTitleTimeoutRef.current = null;
    }, 500);
  };

  const handleExportJSON = () => {
    const fileBase =
      activeDoc.title ||
      activeDoc.data.personal.fullName ||
      'kariyer_pusulasi_yedek';
    exportCVToJSON(activeDoc, fileBase);
    showToast('CV yedeği (.json) bilgisayarınıza indirildi.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('Yedek dosyası çok büyük (maksimum 10 MB).');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => {
      showToast('Dosya okunurken bir hata oluştu. Lütfen tekrar deneyin.');
    };
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '')) as Partial<CVDocument>;
        if (!parsed || typeof parsed !== 'object' || (!parsed.data && !parsed.theme)) {
          throw new Error('Geçersiz CV yedek dosyası.');
        }
        const normalized = normalizeCVDocument(parsed, TEMPLATE_PRESETS[0]);
        const importedDoc: CVDocument = {
          ...normalized,
          id: `cv-${Date.now()}`,
          updatedAt: new Date().toISOString(),
        };
        setSavedDocs((prev) => [importedDoc, ...prev]);
        switchActiveDoc(importedDoc.id);
        setViewMode('editor');
        showToast('CV yedeği başarıyla yüklendi.');
      } catch {
        showToast('Yedek dosyası okunamadı. Lütfen geçerli bir JSON seçin.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleTranslateFullCV = async (targetLanguage: CVLanguage) => {
    if (isTranslating) return;
    setIsTranslating(true);
    try {
      const response = await byokFetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: activeDoc.data,
          targetLanguage,
        }),
      });
      const result = await parseJsonResponseSafe<{ data?: CVData }>(
        response,
        'Çeviri yanıtı alınamadı.'
      );
      if (!response.ok || !result.data) {
        throw new Error(result.error || 'Çeviri tamamlanamadı.');
      }
      const safeTranslated = normalizeCVData(result.data, activeDoc.data);
      updateActiveDoc((doc) => ({
        ...doc,
        cvLanguage: targetLanguage,
        data: safeTranslated,
      }));
      showToast(
        targetLanguage === 'en'
          ? 'Tüm CV içeriğiniz profesyonel İngilizceye çevrildi!'
          : 'Tüm CV içeriğiniz Türkçeye çevrildi!'
      );
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Çeviri sırasında bir hata oluştu.'
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAddMultipleScannedCertificates = (
    certs: CertificateItem[],
    extraSkills: string[]
  ) => {
    if (certs.length === 0) return;
    updateActiveDoc((doc) => {
      const nextCertificates = [...certs, ...doc.data.certificates];
      let nextSkills = [...doc.data.skills];

      if (extraSkills.length > 0) {
        if (nextSkills.length > 0) {
          const existingSet = new Set(
            nextSkills[0].items.map((i) => i.toLowerCase())
          );
          const filteredNew = extraSkills.filter(
            (s) => !existingSet.has(s.toLowerCase())
          );
          if (filteredNew.length > 0) {
            nextSkills[0] = {
              ...nextSkills[0],
              items: [...nextSkills[0].items, ...filteredNew],
            };
          }
        } else {
          nextSkills = [
            {
              id: `sk-${Date.now()}`,
              category: 'Sertifikalı Beceriler',
              items: extraSkills,
            },
          ];
        }
      }

      return {
        ...doc,
        theme: {
          ...doc.theme,
          certificatePlacement: doc.theme.certificatePlacement || 'main-grid',
        },
        data: {
          ...doc.data,
          certificates: nextCertificates,
          skills: nextSkills,
          visibleSections: {
            ...doc.data.visibleSections,
            certificates: true,
          },
        },
      };
    });

    if (certs.length === 1) {
      showToast(
        `"${certs[0].name}" (${certs[0].issuer}) sertifikası CV'nize otomatik eklendi!`
      );
    } else {
      showToast(`${certs.length} sertifika CV havuzunuza otomatik eklendi!`);
    }
  };

  const handleAddScannedCertificate = (
    cert: CertificateItem,
    extraSkills: string[]
  ) => {
    handleAddMultipleScannedCertificates([cert], extraSkills);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 transition-colors">
      {/* MINIMALIST, EYE-FRIENDLY 3-ZONE TOP BAR (Hidden on Print) */}
      <header
        ref={headerNavRef}
        className="no-print relative bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md text-slate-900 dark:text-zinc-100 border-b border-slate-200/80 dark:border-zinc-800 sticky top-0 z-40 transition-colors"
      >
        <div className="flex items-center justify-between gap-6 px-5 sm:px-6 h-14">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#kariyer-pusulasi"
            onClick={(e) => {
              e.preventDefault();
              setOpenMenu(null);
              setViewMode('editor');
            }}
            className="group font-[Arial,Helvetica,sans-serif] text-base sm:text-lg font-black uppercase tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="w-7 h-7 shrink-0"
            >
              <circle
                cx="16"
                cy="16"
                r="14"
                fill="#0F172A"
                stroke="#3B82F6"
                strokeWidth="2"
              />
              <circle
                cx="16"
                cy="16"
                r="11.2"
                stroke="#334155"
                strokeWidth="0.9"
              />
              <line x1="16" y1="3.6" x2="16" y2="6.4" stroke="#60A5FA" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="16" y1="25.6" x2="16" y2="28.4" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="3.6" y1="16" x2="6.4" y2="16" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="25.6" y1="16" x2="28.4" y2="16" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="8.8" cy="8.8" r="0.8" fill="#475569" />
              <circle cx="23.2" cy="8.8" r="0.8" fill="#475569" />
              <circle cx="8.8" cy="23.2" r="0.8" fill="#475569" />
              <circle cx="23.2" cy="23.2" r="0.8" fill="#475569" />
              <g className="origin-center transition-transform duration-300 ease-out group-hover:rotate-12">
                <polygon points="14.4,14.4 23.2,8.8 17.6,17.6" fill="#EF4444" />
                <polygon points="17.6,17.6 8.8,23.2 14.4,14.4" fill="#F1F5F9" />
                <circle cx="16" cy="16" r="2" fill="#0F172A" stroke="#93C5FD" strokeWidth="1.2" />
              </g>
            </svg>
            <span className="flex items-center gap-1.5">
              <span className="text-blue-600 dark:text-blue-400">KARİYER</span>
              <span className="text-slate-900 dark:text-white">PUSULASI</span>
            </span>
          </a>

          {/* Zone 2: Calm 5-Item Navigation with Clean Dropdowns */}
          <nav className="hidden md:flex items-center gap-5 text-[13px] font-medium text-slate-600 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setViewMode('editor');
              }}
              className={`py-1.5 px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'editor'
                  ? 'text-slate-950 dark:text-white font-semibold border-b-2 border-blue-600 dark:border-blue-400'
                  : 'hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Editör
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setViewMode('gallery');
              }}
              className={`py-1.5 px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'gallery'
                  ? 'text-slate-950 dark:text-white font-semibold border-b-2 border-blue-600 dark:border-blue-400'
                  : 'hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <span>Şablonlar</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
                {TEMPLATE_PRESETS.length + customTemplates.length}
              </span>
            </button>

            {/* Dropdown 1: Kariyer & Mülakat */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'career'}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'career' ? null : 'career'))
                }
                className={`py-1.5 px-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                  openMenu === 'career'
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-zinc-800/80'
                }`}
              >
                <span>Mülakat &amp; Kariyer</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 transition-transform ${
                    openMenu === 'career' ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                  }`}
                />
              </button>

              {openMenu === 'career' && (
                <div className="absolute left-0 top-full mt-2 w-72 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xl p-2 z-50">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
                    Mülakat Stüdyosu
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setInterviewModalTab('mock');
                      setIsInterviewPrepOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors flex items-start gap-2.5 cursor-pointer group"
                  >
                    <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        Sesli Mock Mülakat
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        15 sektör · 58 meslekle canlı sesli AI mülakat
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setInterviewModalTab('pool');
                      setIsInterviewPrepOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors flex items-start gap-2.5 cursor-pointer group"
                  >
                    <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        Mülakat Soru Havuzu
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        İlana özel beceri soruları ve cevap ipuçları
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setInterviewModalTab('guide');
                      setIsInterviewPrepOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors flex items-start gap-2.5 cursor-pointer group"
                  >
                    <MessageSquareQuote className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        5 Zorlu Soru Rehberi
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        STAR iskeleti ve yüksek zorlukta soru analizi
                      </div>
                    </div>
                  </button>

                  <div className="my-1.5 border-t border-slate-100 dark:border-zinc-800" />
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
                    Strateji &amp; Yetkinlik
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setIsCareerRoadmapOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors flex items-start gap-2.5 cursor-pointer group"
                  >
                    <Compass className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        Kariyer Gelişim Haritası
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        Kişisel yol haritası ve beceri açığı takibi
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setIsSectorAnalysisOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors flex items-start gap-2.5 cursor-pointer group"
                  >
                    <Radar className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        Sektörel Yetkinlik Analizi
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        6 eksenli güncel piyasa trend radar grafiği
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Dropdown 2: Başvuru & Araçlar */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'tools'}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'tools' ? null : 'tools'))
                }
                className={`py-1.5 px-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                  openMenu === 'tools'
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-zinc-800/80'
                }`}
              >
                <span>Araçlar</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 transition-transform ${
                    openMenu === 'tools' ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                  }`}
                />
              </button>

              {openMenu === 'tools' && (
                <div className="absolute right-0 xl:left-0 top-full mt-2 w-[480px] max-w-[90vw] rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xl p-3 z-50 grid grid-cols-2 gap-3">
                  {/* Column 1: Başvuru & Eşleştirme */}
                  <div className="space-y-0.5">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
                      Başvuru &amp; Analiz
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsJobMatcherOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <FileCheck2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>İlan Eşleştirme</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsATSRadarOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>ATS Skor Radarı</span>
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                        {atsReport.overallScore}/100
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsCoverLetterOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Ön Yazı &amp; E-posta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsHRTemplatesOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>İK Mail Taslakları</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsKanbanOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Başvuru Panosu</span>
                      </span>
                      {applications.length > 0 && (
                        <span className="font-mono tabular-nums text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                          {applications.length}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Column 2: Şablon & Dosya */}
                  <div className="space-y-0.5 border-l border-slate-100 dark:border-zinc-800 pl-3">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
                      Şablon &amp; Dosya
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsCustomTemplateOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Wand2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Kendi Şablonunu Yap</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsCertScannerOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Sertifika Yükle &amp; Tara</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsSupportingDocsOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Paperclip className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Destekleyici PDF Belgeleri</span>
                      </span>
                      {includedSupportingCount > 0 && (
                        <span className="font-mono tabular-nums text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                          +{includedSupportingCount}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setIsImportCVOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <FileUp className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>PDF / Word İçe Aktar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        handleExportJSON();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>JSON Yedek İndir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        fileInputRef.current?.click();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>JSON Yedek Yükle</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setViewMode('stories');
              }}
              className={`py-1.5 px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'stories'
                  ? 'text-slate-950 dark:text-white font-semibold border-b-2 border-blue-600 dark:border-blue-400'
                  : 'hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Hikayeler
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </nav>

          {/* Zone 3: Minimalist Utility Controls + 1 Primary Blue CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'mobile' ? null : 'mobile'))
              }
              aria-label="Menüyü aç"
              className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              {openMenu === 'mobile' ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setApiKeyModalNotice(null);
                setIsApiKeyModalOpen(true);
              }}
              title={
                hasGeminiApiKey
                  ? 'Kayıtlı Gemini API anahtarınızı güncelleyin veya silin'
                  : 'Yapay zeka özellikleri için Gemini API anahtarınızı girin'
              }
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500/50 text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <span className="relative flex items-center">
                <KeyRound className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span
                  className={`w-1.5 h-1.5 rounded-full absolute -top-0.5 -right-0.5 ${
                    hasGeminiApiKey ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
              </span>
              <span className="hidden sm:inline">API Anahtarı</span>
            </button>

            {hasGeminiApiKey && (
              <button
                type="button"
                onClick={handleQuickDeleteApiKey}
                title="Kayıtlı Gemini API anahtarını tarayıcıdan anında sil"
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>Anahtarı Sil</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleDarkMode}
              aria-pressed={isDarkMode}
              title={isDarkMode ? 'Gündüz Moduna Geç' : 'Gece Moduna Geç'}
              className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-500/50 text-slate-600 dark:text-zinc-300 transition-colors shrink-0 cursor-pointer"
            >
              {isDarkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDownloadPDF(true)}
              disabled={isExportingPDF}
              title={
                includedSupportingCount > 0
                  ? `CV + ${includedSupportingCount} destekleyici PDF belgesini tek paket olarak indir`
                  : "CV'yi 300 DPI A4 PDF olarak indir"
              }
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {isExportingPDF ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="tabular-nums">
                {isExportingPDF
                  ? 'Hazırlanıyor...'
                  : includedSupportingCount > 0
                  ? `PDF Paketi (+${includedSupportingCount})`
                  : 'PDF İndir'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Grouped Navigation Drawer */}
        {openMenu === 'mobile' && (
          <div className="md:hidden border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-5 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setViewMode('editor');
                }}
                className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  viewMode === 'editor'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200'
                }`}
              >
                Editör
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setViewMode('gallery');
                }}
                className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  viewMode === 'gallery'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200'
                }`}
              >
                Şablonlar
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setViewMode('stories');
                }}
                className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  viewMode === 'stories'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200'
                }`}
              >
                Hikayeler
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-200 dark:border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setInterviewModalTab('mock');
                  setIsInterviewPrepOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Mic className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Sesli Mock Mülakat
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setInterviewModalTab('pool');
                  setIsInterviewPrepOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Soru Havuzu
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setInterviewModalTab('guide');
                  setIsInterviewPrepOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <MessageSquareQuote className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                5 Zorlu Soru
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsCareerRoadmapOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Kariyer Haritası
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsSectorAnalysisOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Radar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Sektörel Analiz
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsJobMatcherOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                İlan Eşleştir
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsATSRadarOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                ATS ({atsReport.overallScore}/100)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsCoverLetterOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Ön Yazı &amp; E-posta
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsHRTemplatesOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                İK Mail Taslakları
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsKanbanOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Başvuru Panosu
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsCustomTemplateOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Wand2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Şablon Yap
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsCertScannerOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Award className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Sertifika Yükle
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsImportCVOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <FileUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                PDF/Word İçe Aktar
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsSupportingDocsOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <Paperclip className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  Ek PDF Belgeler
                </span>
                {includedSupportingCount > 0 && (
                  <span className="font-mono tabular-nums text-[11px] text-blue-600 dark:text-blue-400">
                    +{includedSupportingCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  handleExportJSON();
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                Yedek İndir
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setApiKeyModalNotice(null);
                  setIsApiKeyModalOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-slate-700 dark:text-zinc-200 flex items-center gap-2"
              >
                <KeyRound className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                API Anahtarı
              </button>
              {hasGeminiApiKey && (
                <button
                  type="button"
                  onClick={handleQuickDeleteApiKey}
                  className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-left text-rose-700 dark:text-rose-300 font-semibold flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  Anahtarı Sil
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div className="no-print fixed top-16 right-5 z-50 bg-slate-900 dark:bg-zinc-800 border border-slate-700 dark:border-zinc-700 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* VIEW 1: 50+ TEMPLATE GALLERY & SAVED DRAFTS */}
      {viewMode === 'gallery' && (
        <main className="no-print flex-1">
          <TemplateGalleryView
            savedDocs={savedDocs}
            activeDocId={activeDoc.id}
            customTemplates={customTemplates}
            onSelectTemplateNewDoc={handleSelectTemplateNewDoc}
            onApplyTemplateStyleToCurrent={handleApplyTemplateStyleToCurrent}
            onOpenCustomTemplateBuilder={() => setIsCustomTemplateOpen(true)}
            onDeleteCustomTemplate={(templateId) => {
              setCustomTemplates((prev) =>
                prev.filter((t) => t.id !== templateId)
              );
              showToast('Özel şablonunuz silindi.');
            }}
            onOpenSavedDoc={(docId) => {
              switchActiveDoc(docId);
              setViewMode('editor');
            }}
            onDuplicateSavedDoc={handleDuplicateDoc}
            onDeleteSavedDoc={handleDeleteDoc}
            onContinueEditing={() => setViewMode('editor')}
          />
        </main>
      )}

      {/* VIEW 3: FAMOUS BUSINESS LEADERS SUCCESS STORIES */}
      {viewMode === 'stories' && (
        <main className="no-print flex-1">
          <SuccessStoriesView
            onOpenEditor={() => setViewMode('editor')}
            onOpenGallery={() => setViewMode('gallery')}
          />
        </main>
      )}

      {/* VIEW 2: LIVE CV STUDIO EDITOR */}
      {viewMode === 'editor' && (
        <div className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-93px)] overflow-hidden">
          {/* Left Panel: 4-Tab Customization & Content Drawer */}
          <div className="no-print w-full lg:w-[480px] xl:w-[520px] shrink-0 h-full overflow-hidden">
            <EditorSidebar
              data={activeDoc.data}
              theme={activeDoc.theme}
              cvLanguage={activeDoc.cvLanguage}
              activeTemplateId={activeDoc.templateId}
              customTemplates={customTemplates}
              creatorName={lockedCreatorName}
              onChangeData={(updater) =>
                updateActiveDoc((doc) => ({
                  ...doc,
                  data: updater(doc.data),
                }))
              }
              onChangeTheme={(updater) =>
                updateActiveDoc((doc) => ({
                  ...doc,
                  theme: updater(doc.theme),
                }))
              }
              onChangeLanguage={(lang) =>
                updateActiveDoc((doc) => ({
                  ...doc,
                  cvLanguage: lang,
                }))
              }
              onApplyPresetTheme={handleApplyTemplateStyleToCurrent}
              onOpenCustomTemplateBuilder={() => setIsCustomTemplateOpen(true)}
              onOpenCareerRoadmap={() => setIsCareerRoadmapOpen(true)}
              onOpenJobMatcher={() => setIsJobMatcherOpen(true)}
              onOpenInterviewPrep={() => {
                setInterviewModalTab('mock');
                setIsInterviewPrepOpen(true);
              }}
              onOpenMockInterview={() => {
                setInterviewModalTab('mock');
                setIsInterviewPrepOpen(true);
              }}
              onOpenQuestionPool={() => {
                setInterviewModalTab('pool');
                setIsInterviewPrepOpen(true);
              }}
              onOpenInterviewGuide={() => {
                setInterviewModalTab('guide');
                setIsInterviewPrepOpen(true);
              }}
              onOpenCoverLetter={() => setIsCoverLetterOpen(true)}
              onOpenHRTemplates={() => setIsHRTemplatesOpen(true)}
              onOpenATSRadar={() => setIsATSRadarOpen(true)}
              onOpenSectorAnalysis={() => setIsSectorAnalysisOpen(true)}
              onOpenImportCV={() => setIsImportCVOpen(true)}
              onOpenKanban={() => setIsKanbanOpen(true)}
              onOpenTemplatesGallery={() => setViewMode('gallery')}
              onOpenSupportingDocs={() => setIsSupportingDocsOpen(true)}
              onOpenStories={() => setViewMode('stories')}
              onDownloadPDF={() => handleDownloadPDF(true)}
              onDownloadPNG={handleDownloadPNG}
              onPrintCV={handleBrowserPrint}
              onExportJSON={handleExportJSON}
              onImportJSON={() => fileInputRef.current?.click()}
              onResetCVData={handleResetCVData}
              onRestoreCVData={handleRestoreCVData}
              onAutoBalanceLayout={handleAutoBalanceLayout}
              onOpenApiKeySettings={() => {
                setApiKeyModalNotice(null);
                setIsApiKeyModalOpen(true);
              }}
              canRestoreCVData={canRestoreCVData}
              hasResetBackup={Boolean(activeResetBackup)}
              restoreButtonLabel={restoreButtonLabel}
              atsScore={atsReport.overallScore}
              onOpenAIRewrite={({ initialText, fieldLabel, onApply }) =>
                setRewriteModal({
                  isOpen: true,
                  initialText,
                  fieldLabel,
                  onApply,
                })
              }
              onOpenPhraseHelper={({ section, sectionTitle, onSelect }) =>
                setPhraseModal({
                  isOpen: true,
                  section,
                  sectionTitle,
                  onSelect,
                })
              }
              onOpenPhotoCropper={() => setIsPhotoCropOpen(true)}
              onOpenCertificateScanner={() => setIsCertScannerOpen(true)}
              onTranslateFullCV={handleTranslateFullCV}
              isTranslating={isTranslating}
            />
          </div>

          {/* Right Panel: Live A4 Workspace & Minimalist Studio Toolbar */}
          <div className="relative flex-1 flex flex-col h-full bg-slate-100/90 dark:bg-zinc-950 overflow-hidden transition-colors">
            {/* Workspace Secondary Toolbar — Calm Minimalist Bar (Hidden on Print) */}
            <div
              ref={workspaceMenuRef}
              className="no-print px-4 sm:px-5 py-2 bg-white dark:bg-zinc-900 border-b border-slate-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 transition-colors"
            >
              {/* Left: Minimalist Document Title, Save Status & 3 Core Studio Triggers */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={activeDoc.title}
                  onChange={(e) =>
                    updateActiveDoc(
                      (doc) => ({ ...doc, title: e.target.value }),
                      false
                    )
                  }
                  className="px-2.5 py-1 text-xs font-semibold text-slate-900 dark:text-zinc-100 bg-transparent hover:bg-slate-50 dark:hover:bg-zinc-800/80 border border-transparent hover:border-slate-200 dark:hover:border-zinc-700 focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 rounded-lg focus:outline-none w-36 sm:w-48 transition-colors"
                  aria-label="CV Taslak Başlığı"
                />

                <div
                  className="hidden 2xl:flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500 pr-1"
                  title="Verileriniz tarayıcı hafızasına anında kaydedilir."
                >
                  <Save className="w-3 h-3" />
                  <span className="font-mono tabular-nums">{lastSavedTime}</span>
                </div>

                {/* ATS Score Trigger */}
                <button
                  type="button"
                  onClick={() => setIsATSRadarOpen(true)}
                  title="Canlı ATS Okunabilirlik ve Hata Kontrol Radarı"
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/80 hover:border-blue-400 dark:hover:border-blue-500 text-slate-800 dark:text-zinc-100 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="font-mono tabular-nums">
                    ATS {atsReport.overallScore}/100
                  </span>
                </button>

                {/* Direct Voice Mock Interview Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    setInterviewModalTab('mock');
                    setIsInterviewPrepOpen(true);
                  }}
                  title="İş ilanı ve CV'nizle sesli komutlarla çalışan canlı AI Mock Mülakat simülasyonu"
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Mock Mülakat</span>
                </button>

                {/* Consolidated Quick Studio Tools Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={openMenu === 'workspace'}
                    onClick={() =>
                      setOpenMenu((prev) =>
                        prev === 'workspace' ? null : 'workspace'
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      openMenu === 'workspace'
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                        : 'bg-white dark:bg-zinc-900 hover:border-slate-300 dark:hover:border-zinc-600 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Hızlı Menü</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        openMenu === 'workspace' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {openMenu === 'workspace' && (
                    <div className="absolute left-0 top-full mt-2 w-[460px] max-w-[92vw] rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xl p-3 z-40 grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-800 dark:text-zinc-100">
                      {/* Left Column: Mülakat & Kariyer */}
                      <div className="space-y-0.5">
                        <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
                          Kariyer &amp; Mülakat
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setInterviewModalTab('pool');
                            setIsInterviewPrepOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Mülakat Soru Havuzu</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setInterviewModalTab('guide');
                            setIsInterviewPrepOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <MessageSquareQuote className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>5 Zorlu Soru &amp; Rehber</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsCareerRoadmapOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Kariyer Gelişim Haritası</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsSectorAnalysisOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Radar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Sektörel Yetkinlik Analizi</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsJobMatcherOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <FileCheck2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>İlan Eşleştir</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setViewMode('stories');
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Trophy className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Başarı Hikayeleri</span>
                        </button>
                      </div>

                      {/* Right Column: Şablon & Başvuru */}
                      <div className="space-y-0.5 sm:border-l sm:border-slate-100 sm:dark:border-zinc-800 sm:pl-3">
                        <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
                          Şablon &amp; Başvuru
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setViewMode('gallery');
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <LayoutGrid className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                            <span>Şablon Değiştir</span>
                          </span>
                          <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
                            {TEMPLATE_PRESETS.length + customTemplates.length}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsCustomTemplateOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Wand2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Kendi Şablonunu Yap</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsCertScannerOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Sertifika Yükle</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsCoverLetterOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Ön Yazı &amp; E-posta</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsHRTemplatesOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>İK Mail Taslakları</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsKanbanOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                            <span>Başvuru Panosu</span>
                          </span>
                          {applications.length > 0 && (
                            <span className="font-mono tabular-nums text-[11px] text-blue-600 dark:text-blue-400">
                              {applications.length}
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsSupportingDocsOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Paperclip className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                            <span>Destekleyici PDF Belgeleri</span>
                          </span>
                          {includedSupportingCount > 0 && (
                            <span className="font-mono tabular-nums text-[11px] text-blue-600 dark:text-blue-400">
                              +{includedSupportingCount}
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            setIsImportCVOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <FileUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>PDF / Word İçe Aktar</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Clean Canvas & Export Controls */}
              <div className="flex items-center gap-1.5">
                <div className="flex items-center border border-slate-200 dark:border-zinc-700 rounded-lg bg-slate-50 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={pastStates.length === 0}
                    title="Geri Al"
                    className="p-1.5 text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={futureStates.length === 0}
                    title="İleri Al"
                    className="p-1.5 text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-30 border-l border-slate-200 dark:border-zinc-700 cursor-pointer"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* A4 Zoom & True 1:1 Size Controls */}
                <div className="hidden sm:flex items-center border border-slate-200 dark:border-zinc-700 rounded-lg bg-slate-50 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoFitZoom(false);
                      setZoom((z) => Math.max(0.35, +(z - 0.08).toFixed(2)));
                    }}
                    className="p-1.5 text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                    title="Uzaklaştır"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoFitZoom(true);
                      fitA4ToViewport();
                    }}
                    title="Tüm A4 Sayfasını (210×297 mm) Ekrana Tam Sığdır"
                    className={`px-2 py-1 text-xs font-mono font-semibold tabular-nums cursor-pointer transition-colors ${
                      isAutoFitZoom
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-800 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400'
                    }`}
                  >
                    %{Math.round(zoom * 100)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoFitZoom(false);
                      setZoom((z) => Math.min(1.2, +(z + 0.08).toFixed(2)));
                    }}
                    className="p-1.5 text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                    title="Yakınlaştır"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoFitZoom(false);
                      setZoom(1);
                    }}
                    title="Gerçek A4 Boyutunda Görüntüle (210 × 297 mm · %100)"
                    className={`px-2 py-1 text-[11px] font-semibold border-l border-slate-200 dark:border-zinc-700 transition-colors cursor-pointer ${
                      !isAutoFitZoom && Math.abs(zoom - 1) < 0.01
                        ? 'bg-blue-600 text-white rounded-r-md'
                        : 'text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400'
                    }`}
                  >
                    1:1
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPNG}
                  disabled={isExportingPNG}
                  title="Yüksek çözünürlüklü PNG görsel olarak indir"
                  className="px-2.5 py-1.5 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-blue-500 disabled:opacity-60 text-slate-700 dark:text-zinc-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {isExportingPNG ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImageDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  )}
                  <span className="hidden sm:inline">PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleBrowserPrint}
                  title="Tarayıcı Yazdırma Penceresini Aç"
                  className="p-1.5 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-blue-500 text-slate-600 dark:text-zinc-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsSupportingDocsOpen(true)}
                  title="Portfolyo, transkript veya sertifika PDF'lerini taslağa ekleyin ve PDF paketine dahil edin"
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    includedSupportingCount > 0
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                      : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 hover:border-blue-500 text-slate-700 dark:text-zinc-200'
                  }`}
                >
                  <Paperclip className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="hidden md:inline tabular-nums">
                    {includedSupportingCount > 0
                      ? `Ekler (${includedSupportingCount})`
                      : 'Ek PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadPDF(true)}
                  disabled={isExportingPDF}
                  title={
                    includedSupportingCount > 0
                      ? `CV + ${includedSupportingCount} destekleyici PDF belgesini tek paket olarak indir`
                      : "CV'yi 300 DPI A4 PDF olarak indir"
                  }
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer shadow-xs"
                >
                  {isExportingPDF ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span className="tabular-nums">
                    {isExportingPDF
                      ? 'Hazırlanıyor...'
                      : includedSupportingCount > 0
                      ? `PDF İndir (+${includedSupportingCount})`
                      : 'PDF İndir'}
                  </span>
                </button>
              </div>
            </div>

            {/* Calm Minimalist A4 Page Fill & Page Switcher Strip */}
            {(() => {
              const liveFillPercent =
                measuredFit && measuredFit.pageNumber === safePageIdx + 1
                  ? Math.min(100, measuredFit.fillPercent)
                  : paginated.page1FillPercent;
              return (
                <div className="no-print px-5 py-1.5 bg-slate-50/90 dark:bg-zinc-950/90 text-slate-600 dark:text-zinc-300 border-b border-slate-200/70 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span className="font-medium text-slate-700 dark:text-zinc-200">
                        A4 (210 × 297 mm)
                      </span>
                      <span className="text-slate-300 dark:text-zinc-700">·</span>
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                        %{liveFillPercent} Dolu
                      </span>
                    </div>
                    <div className="w-20 h-1.5 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          paginated.hasContinuationPage
                            ? 'bg-blue-500'
                            : liveFillPercent > 90
                            ? 'bg-amber-500'
                            : 'bg-blue-600'
                        }`}
                        style={{
                          width: `${Math.min(100, liveFillPercent)}%`,
                        }}
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400 hidden xl:inline">
                      {paginated.hasContinuationPage
                        ? 'Taşan içerik otomatik olarak Devam Sayfasına aktarıldı.'
                        : 'Önizleme birebir A4 oranında gösterilir.'}
                    </span>
                  </div>

                  {/* Auto-Balance Button & Page Switcher Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoBalanceLayout}
                      title="CV içeriğini sayfalara daha homojen dağıtmak için satır aralığını ve yazı boyutunu hafifçe optimize et"
                      className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-zinc-900 border border-blue-200 dark:border-blue-800/80 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:border-blue-400 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <AlignVerticalSpaceAround className="w-3.5 h-3.5" />
                      <span>Sayfa Düzenini Otomatik Dengele</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {paginated.pages.map((_, idx) => {
                        const isActive = safePageIdx === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActivePageIndex(idx)}
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                              isActive
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:border-blue-400'
                            }`}
                          >
                            <span>
                              {idx === 0
                                ? '1. Sayfa'
                                : `${idx + 1}. Sayfa`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Strictly A4-Bounded Live Canvas Viewport — Scroll-Safe Centering (Never Clips Top Edge) */}
            <div
              ref={a4ViewportRef}
              className="print-only-container flex-1 overflow-auto p-4 md:p-6 flex flex-col items-center justify-start bg-slate-200/80 dark:bg-zinc-950 transition-colors"
            >
              <div className="my-auto flex flex-col items-center shrink-0">
                <div
                  className="relative shrink-0 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                  style={{
                    width: `${Math.round(794 * zoom)}px`,
                    height: `${Math.round(1122 * zoom)}px`,
                  }}
                >
                  <div
                    className="origin-top-left"
                    style={{
                      width: '794px',
                      height: '1122px',
                      transform: `scale(${zoom})`,
                    }}
                  >
                    <CVPreviewSheet
                      data={paginated.pages[safePageIdx]}
                      theme={activeDoc.theme}
                      cvLanguage={activeDoc.cvLanguage}
                      pageNumber={safePageIdx + 1}
                      totalPages={paginated.totalPages}
                      onMeasureFit={handleMeasureFit}
                    />
                  </div>
                </div>

                {/* Clean External A4 Paper Scale Caption (Outside CV Content) */}
                <div className="no-print mt-2.5 flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                  <span>A4 · 210 × 297 mm</span>
                  <span>·</span>
                  <span>
                    Sayfa {safePageIdx + 1}/{paginated.totalPages}
                  </span>
                  <span>·</span>
                  <span>%{Math.round(zoom * 100)}</span>
                </div>
              </div>
            </div>

            {/* Real-Time A4 Page Map & Fit Monitor */}
            <PageMapWidget
              pages={paginated.pages}
              activePageIndex={safePageIdx}
              onSelectPage={setActivePageIndex}
              page1EstimatedFillPercent={paginated.page1FillPercent}
              hasContinuationPage={paginated.hasContinuationPage}
              measuredFit={measuredFit}
              onFitZoom={() => {
                setIsAutoFitZoom(true);
                fitA4ToViewport();
              }}
            />
          </div>
        </div>
      )}

      {/* Creator Signature Footer (Hidden on Print) */}
      <footer className="no-print h-9 px-6 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 shrink-0 transition-colors">
        <div className="flex items-center gap-2">
          <span className="font-[Arial,Helvetica,sans-serif] font-black uppercase tracking-tight dark:bg-white dark:px-1.5 dark:py-0.5 dark:rounded">
            <span className="text-blue-600">KARİYER</span>{' '}
            <span className="text-black">PUSULASI</span>
          </span>
          <span>·</span>
          <span>Her Sektör İçin CV Tasarım ve Kariyer Platformu</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>Tasarım ve Geliştirme:</span>
          <span
            ref={creatorNameRef}
            className="font-bold text-slate-900 dark:text-white tracking-tight font-display select-none"
          >
            {lockedCreatorName}
          </span>
          <button
            type="button"
            onClick={() => setIsCreatorLockOpen(true)}
            title="Geliştirici Adı Kilitli — Düzenlemek için yönetici şifresi gerekir"
            aria-label="Geliştirici adı kilidini yönet"
            className="ml-0.5 p-1 rounded text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <Lock className="w-3 h-3" />
          </button>
        </div>
      </footer>

      {/* Modal 1: Unlimited AI Rewrite & Polish Modal */}
      <AIRewriteModal
        isOpen={rewriteModal.isOpen}
        onClose={() => setRewriteModal((prev) => ({ ...prev, isOpen: false }))}
        initialText={rewriteModal.initialText}
        fieldLabel={rewriteModal.fieldLabel}
        roleTarget={activeDoc.data.personal.title}
        cvLanguage={activeDoc.cvLanguage}
        onApply={rewriteModal.onApply}
      />

      {/* Modal 2: "Ne Yazmalıyım?" Ready-Made Role Sentences Modal */}
      <PhraseHelperModal
        isOpen={phraseModal.isOpen}
        onClose={() => setPhraseModal((prev) => ({ ...prev, isOpen: false }))}
        section={phraseModal.section}
        sectionTitle={phraseModal.sectionTitle}
        cvLanguage={activeDoc.cvLanguage}
        onSelectPhrase={(text, mode) => {
          phraseModal.onSelect(text, mode);
          showToast('Hazır profesyonel cümle CV’nize aktarıldı.');
        }}
      />

      {/* Modal 3: Interactive Profile Photo Uploader & Cropper */}
      <PhotoCropModal
        isOpen={isPhotoCropOpen}
        onClose={() => setIsPhotoCropOpen(false)}
        currentPhotoUrl={activeDoc.data.personal.photoUrl}
        currentShape={activeDoc.theme.photoShape}
        onSavePhoto={(croppedDataUrl, shape) => {
          updateActiveDoc((doc) => ({
            ...doc,
            data: {
              ...doc.data,
              personal: {
                ...doc.data.personal,
                photoUrl: croppedDataUrl,
                showPhoto: true,
              },
            },
            theme: {
              ...doc.theme,
              photoShape: shape,
            },
          }));
          showToast('Profil fotoğrafınız kırpılarak CV’nize eklendi.');
        }}
      />

      {/* Modal 4: AI Certificate Scanner (Single & Batch Upload) */}
      <CertificateScannerModal
        isOpen={isCertScannerOpen}
        onClose={() => setIsCertScannerOpen(false)}
        cvLanguage={activeDoc.cvLanguage}
        onAddCertificate={handleAddScannedCertificate}
        onAddMultipleCertificates={handleAddMultipleScannedCertificates}
      />

      {/* Modal 5: Custom Template Builder Workshop (Şablon Yapma Atölyesi) */}
      <CustomTemplateModal
        isOpen={isCustomTemplateOpen}
        onClose={() => setIsCustomTemplateOpen(false)}
        currentTheme={activeDoc.theme}
        currentData={activeDoc.data}
        onSaveCustomTemplate={(newTemplate, applyImmediately) => {
          setCustomTemplates((prev) => [newTemplate, ...prev]);
          if (applyImmediately) {
            updateActiveDoc((doc) => ({
              ...doc,
              templateId: newTemplate.id,
              theme: JSON.parse(JSON.stringify(newTemplate.theme)),
            }));
            setViewMode('editor');
            showToast(
              `"${newTemplate.name}" özel şablonunuz kaydedildi ve CV'nize uygulandı!`
            );
          } else {
            showToast(
              `"${newTemplate.name}" özel şablonunuz Şablon Galerisine kaydedildi!`
            );
          }
        }}
      />

      {/* Modal 6: Interactive Career Growth Map & Skill-Gap Visualization */}
      <CareerRoadmapModal
        isOpen={isCareerRoadmapOpen}
        onClose={() => setIsCareerRoadmapOpen(false)}
        cvData={activeDoc.data}
        onAddSkillToCV={(skillName, categoryLabel = 'Hedef Pozisyon Becerileri') => {
          updateActiveDoc((doc) => {
            const existingGroupIdx = doc.data.skills.findIndex(
              (g) => g.category.toLowerCase() === categoryLabel.toLowerCase()
            );
            const nextSkills = [...doc.data.skills];
            if (existingGroupIdx >= 0) {
              const group = nextSkills[existingGroupIdx];
              if (!group.items.includes(skillName)) {
                nextSkills[existingGroupIdx] = {
                  ...group,
                  items: [...group.items, skillName],
                };
              }
            } else if (nextSkills.length > 0) {
              const firstGroup = nextSkills[0];
              if (!firstGroup.items.includes(skillName)) {
                nextSkills[0] = {
                  ...firstGroup,
                  items: [...firstGroup.items, skillName],
                };
              }
            } else {
              nextSkills.push({
                id: `sk-${Date.now()}`,
                category: categoryLabel,
                items: [skillName],
              });
            }
            return {
              ...doc,
              data: {
                ...doc.data,
                skills: nextSkills,
                visibleSections: {
                  ...doc.data.visibleSections,
                  skills: true,
                },
              },
            };
          });
        }}
        onAddCertificateToCV={(certName, issuer, url = '') => {
          updateActiveDoc((doc) => ({
            ...doc,
            data: {
              ...doc.data,
              certificates: [
                {
                  id: `cert-${Date.now()}`,
                  name: certName,
                  issuer,
                  date: new Date().getFullYear().toString(),
                  credentialUrl: url,
                  included: true,
                  featured: true,
                },
                ...doc.data.certificates,
              ],
              visibleSections: {
                ...doc.data.visibleSections,
                certificates: true,
              },
            },
          }));
        }}
        onUpdateExperienceInCV={(expId, patch) => {
          updateActiveDoc((doc) => ({
            ...doc,
            data: {
              ...doc.data,
              experience: doc.data.experience.map((exp) =>
                exp.id === expId ? { ...exp, ...patch } : exp
              ),
              visibleSections: {
                ...doc.data.visibleSections,
                experience: true,
              },
            },
          }));
        }}
        onAddExperienceToCV={(newExp) => {
          updateActiveDoc((doc) => ({
            ...doc,
            data: {
              ...doc.data,
              experience: [
                {
                  id: `exp-${Date.now()}`,
                  ...newExp,
                },
                ...doc.data.experience,
              ],
              visibleSections: {
                ...doc.data.visibleSections,
                experience: true,
              },
            },
          }));
        }}
      />

      {/* Modal 7: AI Job Posting Matcher & Keyword Optimizer (İlan Eşleştirme Modülü) */}
      <JobMatcherModal
        isOpen={isJobMatcherOpen}
        onClose={() => setIsJobMatcherOpen(false)}
        cvData={activeDoc.data}
        cvLanguage={activeDoc.cvLanguage}
        onApplyTitle={(newTitle) => {
          updateActiveDoc((doc) => ({
            ...doc,
            data: {
              ...doc.data,
              personal: {
                ...doc.data.personal,
                title: newTitle,
              },
            },
          }));
          showToast(`CV ünvanınız "${newTitle}" olarak güncellendi.`);
        }}
        onApplySummary={(newSummary) => {
          updateActiveDoc((doc) => ({
            ...doc,
            data: {
              ...doc.data,
              summary: newSummary,
              visibleSections: {
                ...doc.data.visibleSections,
                summary: true,
              },
            },
          }));
          showToast('İlan anahtar kelimelerine göre optimize edilen Profil Özeti uygulandı.');
        }}
        onAddKeywordsToSkills={(keywords) => {
          updateActiveDoc((doc) => {
            const categoryLabel = 'İlan Eşleşme Becerileri';
            const nextSkills = [...doc.data.skills];
            const existingAll = new Set(
              nextSkills.flatMap((g) => g.items.map((i) => i.toLowerCase()))
            );
            const toInsert = keywords.filter(
              (kw) => kw.trim() && !existingAll.has(kw.trim().toLowerCase())
            );
            if (toInsert.length === 0) return doc;

            const groupIdx = nextSkills.findIndex(
              (g) => g.category.toLowerCase() === categoryLabel.toLowerCase()
            );
            if (groupIdx >= 0) {
              nextSkills[groupIdx] = {
                ...nextSkills[groupIdx],
                items: [...nextSkills[groupIdx].items, ...toInsert],
              };
            } else if (nextSkills.length > 0) {
              nextSkills[0] = {
                ...nextSkills[0],
                items: [...nextSkills[0].items, ...toInsert],
              };
            } else {
              nextSkills.push({
                id: `sk-${Date.now()}`,
                category: categoryLabel,
                items: toInsert,
              });
            }

            return {
              ...doc,
              data: {
                ...doc.data,
                skills: nextSkills,
                visibleSections: {
                  ...doc.data.visibleSections,
                  skills: true,
                },
              },
            };
          });
          showToast('İlandaki eksik anahtar kelimeler CV Beceriler bölümünüze eklendi.');
        }}
        onApplyExperienceRewrite={(rewrite) => {
          updateActiveDoc((doc) => {
            if (rewrite.targetType === 'project') {
              const nextProjects = [...doc.data.projects];
              const matchIdx = nextProjects.findIndex((p) =>
                rewrite.targetName
                  .toLowerCase()
                  .includes(p.name.toLowerCase())
              );
              const idxToUse = matchIdx >= 0 ? matchIdx : 0;
              if (nextProjects[idxToUse]) {
                const bullet = rewrite.optimizedBullet.startsWith('•')
                  ? rewrite.optimizedBullet
                  : `• ${rewrite.optimizedBullet}`;
                nextProjects[idxToUse] = {
                  ...nextProjects[idxToUse],
                  description: `${nextProjects[idxToUse].description}\n${bullet}`.trim(),
                };
              }
              return {
                ...doc,
                data: {
                  ...doc.data,
                  projects: nextProjects,
                },
              };
            }

            const nextExp = [...doc.data.experience];
            const matchIdx = nextExp.findIndex(
              (e) =>
                rewrite.targetName
                  .toLowerCase()
                  .includes(e.company.toLowerCase()) ||
                rewrite.targetName
                  .toLowerCase()
                  .includes(e.role.toLowerCase())
            );
            const idxToUse = matchIdx >= 0 ? matchIdx : 0;
            if (nextExp[idxToUse]) {
              const bullet = rewrite.optimizedBullet.startsWith('•')
                ? rewrite.optimizedBullet
                : `• ${rewrite.optimizedBullet}`;
              nextExp[idxToUse] = {
                ...nextExp[idxToUse],
                description: `${nextExp[idxToUse].description}\n${bullet}`.trim(),
              };
            }
            return {
              ...doc,
              data: {
                ...doc.data,
                experience: nextExp,
              },
            };
          });
          showToast('İlan odaklı optimize edilmiş madde CV deneyiminize eklendi.');
        }}
        onApplyAllOptimizations={({ newTitle, newSummary, keywords }) => {
          updateActiveDoc((doc) => {
            const nextSkills = [...doc.data.skills];
            const existingAll = new Set(
              nextSkills.flatMap((g) => g.items.map((i) => i.toLowerCase()))
            );
            const toInsert = keywords.filter(
              (kw) => kw.trim() && !existingAll.has(kw.trim().toLowerCase())
            );

            if (toInsert.length > 0) {
              if (nextSkills.length > 0) {
                nextSkills[0] = {
                  ...nextSkills[0],
                  items: [...nextSkills[0].items, ...toInsert],
                };
              } else {
                nextSkills.push({
                  id: `sk-${Date.now()}`,
                  category: 'İlan Anahtar Becerileri',
                  items: toInsert,
                });
              }
            }

            return {
              ...doc,
              data: {
                ...doc.data,
                personal: {
                  ...doc.data.personal,
                  title: newTitle || doc.data.personal.title,
                },
                summary: newSummary || doc.data.summary,
                skills: nextSkills,
                visibleSections: {
                  ...doc.data.visibleSections,
                  summary: true,
                  skills: true,
                },
              },
            };
          });
          showToast('CV’niz yapıştırdığınız iş ilanındaki anahtar kelimelere göre optimize edildi!');
        }}
      />

      {/* Modal 9: AI Interview Prep & Voice-Controlled Mock Interview Simulator */}
      <InterviewPrepModal
        isOpen={isInterviewPrepOpen}
        onClose={() => setIsInterviewPrepOpen(false)}
        cvData={activeDoc.data}
        cvLanguage={activeDoc.cvLanguage}
        initialTab={interviewModalTab}
      />

      {/* Modal 10: AI Cover Letter & HR Application Email + LinkedIn DM Generator */}
      <CoverLetterModal
        isOpen={isCoverLetterOpen}
        onClose={() => setIsCoverLetterOpen(false)}
        cvData={activeDoc.data}
        theme={activeDoc.theme}
        cvLanguage={activeDoc.cvLanguage}
      />

      {/* Modal 11: Job & Internship Application Kanban Board */}
      <ApplicationKanbanModal
        isOpen={isKanbanOpen}
        onClose={() => setIsKanbanOpen(false)}
        applications={applications}
        savedDocs={savedDocs}
        activeDocId={activeDoc.id}
        onSaveApplication={handleSaveApplication}
        onDeleteApplication={handleDeleteApplication}
        onOpenLinkedCV={(docId) => {
          switchActiveDoc(docId);
          setViewMode('editor');
          showToast('Başvuruda kullanılan CV versiyonu açıldı.');
        }}
      />

      {/* Modal 12: AI PDF / Word CV Importer */}
      <ImportCVModal
        isOpen={isImportCVOpen}
        onClose={() => setIsImportCVOpen(false)}
        onApplyToCurrent={(parsedData, detectedLang) => {
          updateActiveDoc((doc) => ({
            ...doc,
            cvLanguage: detectedLang,
            data: {
              ...parsedData,
              personal: {
                ...parsedData.personal,
                photoUrl: doc.data.personal.photoUrl || '',
                showPhoto: doc.data.personal.showPhoto,
              },
            },
          }));
          setViewMode('editor');
          showToast('Yüklediğiniz CV verileri mevcut şablona aktarıldı!');
        }}
        onCreateNewDoc={(parsedData, detectedLang, docTitle) => {
          const newDoc: CVDocument = {
            id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: docTitle,
            templateId: activeDoc.templateId,
            cvLanguage: detectedLang,
            updatedAt: new Date().toISOString(),
            data: parsedData,
            theme: JSON.parse(JSON.stringify(activeDoc.theme)),
          };
          setSavedDocs((prev) => [newDoc, ...prev]);
          switchActiveDoc(newDoc.id);
          setViewMode('editor');
          showToast(`"${docTitle}" yeni CV taslağı olarak oluşturuldu!`);
        }}
      />

      {/* Modal 13: Real-Time ATS Readability & Error Radar */}
      <ATSRadarModal
        isOpen={isATSRadarOpen}
        onClose={() => setIsATSRadarOpen(false)}
        report={atsReport}
        cvLanguage={activeDoc.cvLanguage}
        onApplyTextFix={(section, itemId, fixedText) => {
          updateActiveDoc((doc) => {
            if (section === 'summary') {
              return {
                ...doc,
                data: {
                  ...doc.data,
                  summary: fixedText,
                },
              };
            }
            if (section === 'experience' && itemId) {
              return {
                ...doc,
                data: {
                  ...doc.data,
                  experience: doc.data.experience.map((e) =>
                    e.id === itemId ? { ...e, description: fixedText } : e
                  ),
                },
              };
            }
            if (section === 'projects' && itemId) {
              return {
                ...doc,
                data: {
                  ...doc.data,
                  projects: doc.data.projects.map((p) =>
                    p.id === itemId ? { ...p, description: fixedText } : p
                  ),
                },
              };
            }
            return doc;
          });
          showToast('ATS düzeltmesi CV’nize uygulandı!');
        }}
      />

      {/* Modal 15: Password-Protected Creator Attribution Lock */}
      <CreatorLockModal
        isOpen={isCreatorLockOpen}
        onClose={() => setIsCreatorLockOpen(false)}
        currentCreatorName={lockedCreatorName}
        isDefaultCreator={isDefaultCreator}
        isLockEditable={isCreatorLockEditable}
        onUpdated={(nextName, isDefault) => {
          setLockedCreatorName(nextName);
          setIsDefaultCreator(isDefault);
          showToast(
            isDefault
              ? `Geliştirici adı kilitli varsayılana (${nextName}) sıfırlandı.`
              : `Geliştirici adı şifre doğrulamasıyla "${nextName}" olarak güncellendi.`
          );
        }}
      />

      {/* Modal 16: 5-Scenario HR Email & LinkedIn Templates (CV Auto-Personalized) */}
      <HRMessageTemplatesModal
        isOpen={isHRTemplatesOpen}
        onClose={() => setIsHRTemplatesOpen(false)}
        cvData={activeDoc.data}
        cvLanguage={activeDoc.cvLanguage}
        onToast={showToast}
      />

      {/* Modal 17: Interactive Sectoral Competency & Market Trend Radar Analysis Panel */}
      <SectorCompetencyModal
        isOpen={isSectorAnalysisOpen}
        onClose={() => setIsSectorAnalysisOpen(false)}
        cvData={activeDoc.data}
        cvLanguage={activeDoc.cvLanguage}
        onAddSkillToCV={(skillName) => {
          const trimmed = skillName.trim();
          if (!trimmed) return;
          updateActiveDoc((doc) => {
            const nextSkills = [...doc.data.skills];
            const existing = new Set(
              nextSkills.flatMap((g) =>
                g.items.map((i) => i.trim().toLowerCase())
              )
            );
            if (existing.has(trimmed.toLowerCase())) {
              return doc;
            }
            if (nextSkills.length > 0) {
              nextSkills[0] = {
                ...nextSkills[0],
                items: [...nextSkills[0].items, trimmed],
              };
            } else {
              nextSkills.push({
                id: `sk-${Date.now()}`,
                category: 'Sektörel Yetkinlikler',
                items: [trimmed],
              });
            }
            return {
              ...doc,
              data: {
                ...doc.data,
                skills: nextSkills,
                visibleSections: {
                  ...doc.data.visibleSections,
                  skills: true,
                },
              },
            };
          });
          showToast(`"${trimmed}" yetkinliği CV'nize eklendi ve radar güncellendi!`);
        }}
      />

      {/* Modal 18: Supporting PDF Documents (Portfolio, Transcript, etc.) & PDF Package Builder */}
      <SupportingDocsModal
        isOpen={isSupportingDocsOpen}
        onClose={() => setIsSupportingDocsOpen(false)}
        docId={activeDoc.id}
        docTitle={activeDoc.title}
        cvPageCount={paginated.totalPages}
        attachments={supportingDocs}
        onAttachmentsChange={setSupportingDocs}
        onDownloadPackage={handleDownloadPDF}
        isExportingPDF={isExportingPDF}
      />

      {/* Modal 19: BYOK Gemini API Key Settings Modal */}
      <GeminiApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => {
          setIsApiKeyModalOpen(false);
          setApiKeyModalNotice(null);
        }}
        noticeMessage={apiKeyModalNotice}
        onSaved={(msg) => showToast(msg)}
        onDeleted={(msg) => showToast(msg)}
      />
    </div>
  );
}
