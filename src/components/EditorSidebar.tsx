import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignVerticalSpaceAround,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crop,
  Eraser,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Globe,
  GripVertical,
  History,
  Layers,
  Loader2,
  Mail,
  MessageSquarePlus,
  Mic,
  Palette,
  Plus,
  QrCode,
  Radar,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Target,
  Trash2,
  TrendingUp,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { GarmSectorTrendPanel } from './GarmSectorTrendPanel';
import { GarmQAHistoryPanel } from './GarmQAHistoryPanel';
import {
  createGarmQAEntry,
  GarmQAHistoryItem,
  isRecallIntentQuery,
  loadGarmQAHistory,
  saveGarmQAHistory,
  selectRelevantHistoryForPrompt,
} from '../utils/garmHistory';
import { sanitizeExternalUrl } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import {
  base64AudioToObjectUrl,
  blobToBase64,
  formatDurationSeconds,
  getSupportedRecordingMimeType,
  normalizeAudioMimeType,
} from '../utils/garmVoice';
import {
  analyzeEmotionalTone,
  EmotionalTonePreference,
  readStoredProgressSignals,
  recordInterviewScore,
  ResolvedEmotionalTone,
  subscribeProgressSignals,
} from '../utils/emotionalTone';
import {
  EDITOR_INTERVIEW_SECTORS,
  INTERVIEW_JOB_PRESETS,
  findBestMatchingInterviewPreset,
} from '../data/interviewJobPresets';
import {
  AIChatMessage,
  CareerCoachReview,
  CertificateItem,
  ChatMode,
  CVData,
  CVLanguage,
  CVTheme,
  InterviewChatTurn,
  LayoutSkeleton,
  SectionKey,
  TemplatePreset,
} from '../types/cv';
import {
  COLOR_PALETTES,
  FONT_PAIRINGS,
  SECTION_LABELS,
  TEMPLATE_PRESETS,
} from '../data/templates';
import { TargetFieldSection } from '../data/careerPhrases';
import {
  SidebarMenuItem,
  SidebarTabId,
  searchSidebarMenu,
} from '../data/sidebarMenuIndex';

interface EditorSidebarProps {
  data: CVData;
  theme: CVTheme;
  cvLanguage: CVLanguage;
  activeTemplateId: string;
  customTemplates?: TemplatePreset[];
  onChangeData: (updater: (prev: CVData) => CVData) => void;
  onChangeTheme: (updater: (prev: CVTheme) => CVTheme) => void;
  onChangeLanguage: (lang: CVLanguage) => void;
  onApplyPresetTheme: (preset: TemplatePreset) => void;
  onOpenCustomTemplateBuilder?: () => void;
  onOpenCareerRoadmap?: () => void;
  onOpenJobMatcher?: () => void;
  onOpenInterviewPrep?: () => void;
  onOpenMockInterview?: () => void;
  onOpenQuestionPool?: () => void;
  onOpenInterviewGuide?: () => void;
  onOpenCoverLetter?: () => void;
  onOpenHRTemplates?: () => void;
  onOpenATSRadar?: () => void;
  onOpenSectorAnalysis?: () => void;
  onOpenImportCV?: () => void;
  onOpenKanban?: () => void;
  onOpenTemplatesGallery?: () => void;
  onOpenSupportingDocs?: () => void;
  onOpenStories?: () => void;
  onDownloadPDF?: () => void;
  onDownloadPNG?: () => void;
  onPrintCV?: () => void;
  onExportJSON?: () => void;
  onImportJSON?: () => void;
  onResetCVData?: () => void;
  onRestoreCVData?: () => void;
  onAutoBalanceLayout?: () => void;
  onOpenApiKeySettings?: () => void;
  canRestoreCVData?: boolean;
  hasResetBackup?: boolean;
  restoreButtonLabel?: string;
  atsScore?: number;
  onOpenAIRewrite: (params: {
    initialText: string;
    fieldLabel: string;
    onApply: (newText: string) => void;
  }) => void;
  onOpenPhraseHelper: (params: {
    section: TargetFieldSection;
    sectionTitle: string;
    onSelect: (text: string, mode: 'replace' | 'append') => void;
  }) => void;
  onOpenPhotoCropper: () => void;
  onOpenCertificateScanner: () => void;
  onTranslateFullCV: (targetLang: CVLanguage) => Promise<void>;
  isTranslating: boolean;
  creatorName?: string;
}

const QUICK_CONTENT_JUMPS: { label: string; headingMatch: string }[] = [
  { label: 'Kişisel', headingMatch: '1. Kişisel Bilgiler' },
  { label: 'Özet', headingMatch: '2. Profil Özeti' },
  { label: 'Eğitim', headingMatch: '3. Eğitim Bilgileri' },
  { label: 'Deneyim', headingMatch: '4. Deneyim & Stajlar' },
  { label: 'Projeler', headingMatch: '5. Akademik & Kişisel Projeler' },
  { label: 'Sertifikalar', headingMatch: '6. Sertifikalar & Kurslar' },
  { label: 'Gönüllülük', headingMatch: '7. Gönüllülük Çalışmaları' },
  { label: 'Diller', headingMatch: '8. Yabancı Diller' },
  { label: 'Beceriler', headingMatch: '9. Teknik & Kişisel Beceri' },
  { label: 'Ödüller', headingMatch: '10. Ödüller' },
  { label: 'Yayınlar', headingMatch: '11. Yayınlar' },
  { label: 'Özel', headingMatch: '12. Özel / Sektörel Bölümler' },
  { label: 'Referans', headingMatch: '13. Referanslar' },
];

export const EditorSidebar: React.FC<EditorSidebarProps> = ({
  data,
  theme,
  cvLanguage,
  activeTemplateId,
  customTemplates = [],
  onChangeData,
  onChangeTheme,
  onChangeLanguage,
  onApplyPresetTheme,
  onOpenCustomTemplateBuilder,
  onOpenCareerRoadmap,
  onOpenJobMatcher,
  onOpenInterviewPrep,
  onOpenMockInterview,
  onOpenQuestionPool,
  onOpenInterviewGuide,
  onOpenCoverLetter,
  onOpenHRTemplates,
  onOpenATSRadar,
  onOpenSectorAnalysis,
  onOpenImportCV,
  onOpenKanban,
  onOpenTemplatesGallery,
  onOpenSupportingDocs,
  onOpenStories,
  onDownloadPDF,
  onDownloadPNG,
  onPrintCV,
  onExportJSON,
  onImportJSON,
  onResetCVData,
  onRestoreCVData,
  onAutoBalanceLayout,
  onOpenApiKeySettings,
  canRestoreCVData = false,
  hasResetBackup = false,
  restoreButtonLabel = 'Geri Getir',
  atsScore,
  onOpenAIRewrite,
  onOpenPhraseHelper,
  onOpenPhotoCropper,
  onOpenCertificateScanner,
  onTranslateFullCV,
  isTranslating,
}) => {
  const [activeTab, setActiveTab] = useState<SidebarTabId>('content');
  const [menuSearchQuery, setMenuSearchQuery] = useState<string>('');
  const [activeSearchIndex, setActiveSearchIndex] = useState<number>(0);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const highlightedSectionRef = useRef<HTMLElement | null>(null);

  const menuSearchResults = useMemo(
    () => searchSidebarMenu(menuSearchQuery).slice(0, 8),
    [menuSearchQuery]
  );

  useEffect(() => {
    setActiveSearchIndex(0);
  }, [menuSearchQuery]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (highlightedSectionRef.current) {
        highlightedSectionRef.current.classList.remove(
          'ring-2',
          'ring-blue-500/70'
        );
        highlightedSectionRef.current = null;
      }
    };
  }, []);

  const jumpToSidebarSection = (
    targetTab: SidebarTabId,
    headingMatch: string
  ) => {
    setActiveTab(targetTab);
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      scrollTimerRef.current = null;
      const container = scrollBodyRef.current;
      if (!container) return;
      const needle = headingMatch.toLocaleLowerCase('tr-TR');
      const headings = Array.from(container.querySelectorAll('h3, label'));
      const matchedEl = headings.find((el) =>
        (el.textContent || '').toLocaleLowerCase('tr-TR').includes(needle)
      );
      if (!matchedEl) return;
      const targetSection =
        (matchedEl.closest('section') as HTMLElement | null) ||
        (matchedEl as HTMLElement);
      if (
        highlightedSectionRef.current &&
        highlightedSectionRef.current !== targetSection
      ) {
        highlightedSectionRef.current.classList.remove(
          'ring-2',
          'ring-blue-500/70'
        );
      }
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      targetSection.classList.add(
        'ring-2',
        'ring-blue-500/70',
        'rounded-xl',
        'transition-shadow'
      );
      highlightedSectionRef.current = targetSection;
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        targetSection.classList.remove('ring-2', 'ring-blue-500/70');
        if (highlightedSectionRef.current === targetSection) {
          highlightedSectionRef.current = null;
        }
        highlightTimerRef.current = null;
      }, 1350);
    }, 60);
  };

  const handleSelectMenuSearchItem = (item: SidebarMenuItem) => {
    setMenuSearchQuery('');
    setIsResetConfirmOpen(false);
    switch (item.action) {
      case 'scroll-section':
        if (item.targetTab && item.headingMatch) {
          jumpToSidebarSection(item.targetTab, item.headingMatch);
        }
        break;
      case 'open-mock-interview':
        (onOpenMockInterview || onOpenInterviewPrep)?.();
        break;
      case 'open-question-pool':
        (onOpenQuestionPool || onOpenInterviewPrep)?.();
        break;
      case 'open-interview-guide':
        (onOpenInterviewGuide || onOpenInterviewPrep)?.();
        break;
      case 'open-career-roadmap':
        onOpenCareerRoadmap?.();
        break;
      case 'open-sector-analysis':
        onOpenSectorAnalysis?.();
        break;
      case 'open-job-matcher':
        onOpenJobMatcher?.();
        break;
      case 'open-ats-radar':
        onOpenATSRadar?.();
        break;
      case 'open-cover-letter':
        onOpenCoverLetter?.();
        break;
      case 'open-hr-templates':
        onOpenHRTemplates?.();
        break;
      case 'open-kanban':
        onOpenKanban?.();
        break;
      case 'open-templates-gallery':
        onOpenTemplatesGallery?.();
        break;
      case 'open-custom-template':
        onOpenCustomTemplateBuilder?.();
        break;
      case 'open-cert-scanner':
        onOpenCertificateScanner();
        break;
      case 'open-supporting-docs':
        onOpenSupportingDocs?.();
        break;
      case 'open-import-cv':
        onOpenImportCV?.();
        break;
      case 'open-photo-cropper':
        onOpenPhotoCropper();
        break;
      case 'open-stories':
        onOpenStories?.();
        break;
      case 'download-pdf':
        onDownloadPDF?.();
        break;
      case 'download-png':
        onDownloadPNG?.();
        break;
      case 'print-cv':
        onPrintCV?.();
        break;
      case 'export-json':
        onExportJSON?.();
        break;
      case 'import-json':
        onImportJSON?.();
        break;
      case 'reset-cv':
        setIsResetConfirmOpen(true);
        break;
      case 'restore-cv':
        onRestoreCVData?.();
        break;
      case 'auto-balance-layout':
        onAutoBalanceLayout?.();
        break;
      case 'open-api-key':
        onOpenApiKeySettings?.();
        break;
    }
  };

  // Drag-and-drop state for lists
  const [draggedItem, setDraggedItem] = useState<{
    listName: string;
    index: number;
  } | null>(null);

  // AI Career Coach Review & Unlimited Chat State
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachReview, setCoachReview] = useState<CareerCoachReview | null>(
    null
  );

  const TONE_INDICATOR_META: Record<
    ResolvedEmotionalTone,
    {
      shortLabel: string;
      dotClass: string;
      barClass: string;
      textClass: string;
      bgClass: string;
      barHeights: [string, string, string];
    }
  > = {
    soft: {
      shortLabel: 'Yumuşak',
      dotClass: 'bg-sky-400',
      barClass: 'bg-sky-500 dark:bg-sky-400',
      textClass: 'text-sky-700 dark:text-sky-300',
      bgClass:
        'bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800/80',
      barHeights: ['h-1.5', 'h-2.5', 'h-1.5'],
    },
    balanced: {
      shortLabel: 'Dengeli',
      dotClass: 'bg-amber-400',
      barClass: 'bg-amber-500 dark:bg-amber-400',
      textClass: 'text-amber-700 dark:text-amber-300',
      bgClass:
        'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/80',
      barHeights: ['h-2', 'h-3', 'h-2'],
    },
    energetic: {
      shortLabel: 'Enerjik',
      dotClass: 'bg-emerald-400',
      barClass: 'bg-emerald-500 dark:bg-emerald-400',
      textClass: 'text-emerald-700 dark:text-emerald-300',
      bgClass:
        'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/80',
      barHeights: ['h-2.5', 'h-3.5', 'h-3'],
    },
  };

  const WELCOME_TEXT =
    'Merhaba! Ben Voka; Kariyer Pusulası’nın sesli ve yazılı kariyer asistanıyım.\n• Mikrofon butonuna basarak benimle sesli konuşabilir veya mesajını yazabilirsin,\n• CV’ni tekil satırlar olarak değil, kişisel markanı ve hedef kitle deneyimini büyüten bütüncül bir sistem gibi adım adım kurgulayabilirim,\n• Hazırladığın CV hakkında İK gözüyle objektif, detaycı ve yüksek standartlı yorum yapabilirim,\n• Teoriyi hızla somut projelere ve proaktif ağ fırsatlarına dönüştüren gerçekçi kariyer stratejisi oluşturabilirim,\n• Seni kaydı açık bootcamp, hackathon ve kariyer etkinliklerine yönlendirebilirim.';

  const [chatMode, setChatMode] = useState<ChatMode>('cv_helper');
  const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      mode: 'cv_helper',
      text: WELCOME_TEXT,
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [showTrendVisualPanel, setShowTrendVisualPanel] = useState<boolean>(true);
  const [showQAHistoryPanel, setShowQAHistoryPanel] = useState<boolean>(false);
  const [qaHistory, setQaHistory] = useState<GarmQAHistoryItem[]>(() =>
    loadGarmQAHistory()
  );
  const qaHistoryRef = useRef<GarmQAHistoryItem[]>(qaHistory);

  useEffect(() => {
    qaHistoryRef.current = qaHistory;
    saveGarmQAHistory(qaHistory);
  }, [qaHistory]);

  const latestTrendComparison = useMemo(() => {
    for (let i = chatMessages.length - 1; i >= 0; i -= 1) {
      if (chatMessages[i].trendComparison) {
        return chatMessages[i].trendComparison ?? null;
      }
    }
    return null;
  }, [chatMessages]);

  // Garm Voice Conversation & Spoken Reply (STT + TTS) + Emotional Tone State
  const [voiceAutoReply, setVoiceAutoReply] = useState<boolean>(true);
  const [garmVoiceTone, setGarmVoiceTone] = useState<
    'Fenrir' | 'Charon' | 'Kore' | 'Puck'
  >('Fenrir');
  const [emotionalTonePref, setEmotionalTonePref] =
    useState<EmotionalTonePreference>('auto');
  const [storedProgressSignals, setStoredProgressSignals] = useState(() =>
    readStoredProgressSignals()
  );
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingTtsMsgId, setLoadingTtsMsgId] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  useEffect(() => {
    return subscribeProgressSignals(() => {
      setStoredProgressSignals(readStoredProgressSignals());
    });
  }, []);

  const chatMessagesRef = useRef<AIChatMessage[]>(chatMessages);
  const chatMessagesEndRef = useRef<HTMLDivElement | null>(null);
  const trendPanelRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const ttsRequestSeqRef = useRef<number>(0);
  const cancelRecordRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const sendChatRef = useRef<
    (
      presetPrompt?: string,
      overrideMode?: ChatMode,
      forceSpeakReply?: boolean
    ) => Promise<void>
  >(async () => {});

  const parseJsonSafe = async (res: Response) => {
    const raw = await res.text();
    const statusMsg =
      res.status === 429
        ? 'API istek kotası veya hız sınırı aşıldı (429). Lütfen birkaç saniye bekleyip tekrar deneyin.'
        : res.status === 502 || res.status === 503 || res.status === 504
        ? `Sunucu geçici olarak yanıt veremedi (${res.status}). Lütfen kısa süre sonra tekrar deneyin.`
        : `Sunucu hatası (${res.status}). Lütfen tekrar deneyin.`;
    if (!raw) {
      if (!res.ok) throw new Error(statusMsg);
      return {};
    }
    try {
      return JSON.parse(raw);
    } catch {
      throw new Error(
        res.ok
          ? 'Sunucudan beklenmeyen yanıt formatı alındı.'
          : statusMsg
      );
    }
  };

  useEffect(() => {
    chatMessagesRef.current = chatMessages;
    chatMessagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [chatMessages]);

  // Cancel active mic recording cleanly if the user navigates away from the AI Coach tab
  useEffect(() => {
    if (activeTab !== 'coach' && isRecording) {
      cancelRecordRef.current = true;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state === 'recording'
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop errors
        }
      }
    }
  }, [activeTab, isRecording]);

  const primeGarmAudioElement = () => {
    try {
      if (!audioPlayerRef.current) {
        audioPlayerRef.current = new Audio();
      }
      const audio = audioPlayerRef.current;
      // Silent 44-byte WAV data URI unlocks the HTMLAudioElement within a user gesture
      const silentWav =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      if (!audio.src || audio.paused) {
        audio.muted = true;
        audio.src = silentWav;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            audio.pause();
            audio.muted = false;
            audio.currentTime = 0;
          }).catch(() => {
            audio.muted = false;
          });
        } else {
          audio.muted = false;
        }
      }
    } catch {
      // Ignore silent unlock failures
    }
  };

  const stopGarmSpeech = () => {
    ttsRequestSeqRef.current += 1;
    if (audioPlayerRef.current) {
      try {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
        audioPlayerRef.current.onended = null;
        audioPlayerRef.current.onerror = null;
      } catch {
        // Ignore audio element stop errors
      }
    }
    setSpeakingMsgId(null);
    setLoadingTtsMsgId(null);
  };

  const cleanupRecordingHardware = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      mediaStreamRef.current = null;
    }
    setMicLevel(0);
    setRecordingSeconds(0);
    setIsRecording(false);
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelRecordRef.current = true;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop error on unmount
        }
      }
      cleanupRecordingHardware();
      if (audioPlayerRef.current) {
        try {
          audioPlayerRef.current.pause();
        } catch {
          // Ignore
        }
        audioPlayerRef.current = null;
      }
      ttsCacheRef.current.forEach((objectUrl) => {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // Ignore
        }
      });
      ttsCacheRef.current.clear();
    };
  }, []);

  // Sektörel AI Mülakat Simülasyonu & Cevap Analizi State
  const [interviewSector, setInterviewSector] = useState<string>(
    () =>
      findBestMatchingInterviewPreset(
        data.personal.title,
        data.experience[0]?.role
      )?.sectorLabel || EDITOR_INTERVIEW_SECTORS[0]
  );
  const [interviewGoal, setInterviewGoal] = useState<string>(
    data.personal.title || 'Stajyer / Yeni Mezun Adayı'
  );
  const [interviewFocus, setInterviewFocus] = useState<
    'karma' | 'deneyim_teknik' | 'davranissal_star' | 'sektorel_vaka'
  >('karma');
  const [interviewTurns, setInterviewTurns] = useState<InterviewChatTurn[]>([]);
  const [interviewAnswerInput, setInterviewAnswerInput] = useState<string>('');
  const [interviewLoading, setInterviewLoading] = useState<boolean>(false);
  const [interviewError, setInterviewError] = useState<string | null>(null);

  const emotionalAnalysis = useMemo(
    () =>
      analyzeEmotionalTone({
        preference: emotionalTonePref,
        cvData: data,
        interviewTurns,
        chatMessages,
        storedSignals: storedProgressSignals,
      }),
    [
      emotionalTonePref,
      data,
      interviewTurns,
      chatMessages,
      storedProgressSignals,
    ]
  );

  // Generic helper to reorder any array by index
  const reorderList = <T,>(list: T[], fromIndex: number, toIndex: number): T[] => {
    if (toIndex < 0 || toIndex >= list.length || fromIndex === toIndex) {
      return list;
    }
    const updated = [...list];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    return updated;
  };

  const handleDragStart = (listName: string, index: number) => {
    setDraggedItem({ listName, index });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropOnList = (
    listName:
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
      | 'customSections'
      | 'sectionOrder',
    targetIndex: number
  ) => {
    if (!draggedItem || draggedItem.listName !== listName) return;
    const fromIdx = draggedItem.index;
    setDraggedItem(null);
    if (fromIdx === targetIndex) return;

    onChangeData((prev) => ({
      ...prev,
      [listName]: reorderList((prev[listName] as unknown[]) || [], fromIdx, targetIndex),
    }));
  };

  const handleToggleSection = (key: SectionKey) => {
    onChangeData((prev) => ({
      ...prev,
      visibleSections: {
        ...prev.visibleSections,
        [key]: !prev.visibleSections[key],
      },
    }));
  };

  const runFullCareerCoach = async () => {
    if (coachLoading) return;
    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await byokFetch('/api/ai/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvData: data, cvLanguage }),
      });
      const json = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(json.error || 'Kariyer koçu analizi tamamlanamadı.');
      }
      setCoachReview(json);
    } catch (err: unknown) {
      setCoachError(
        err instanceof Error
          ? err.message
          : 'Kariyer koçu analizi sırasında bir hata oluştu.'
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const speakGarmMessage = async (
    msgId: string,
    textToSpeak: string,
    overrideEmotionalTone?: ResolvedEmotionalTone
  ) => {
    const trimmed = textToSpeak.trim();
    if (!trimmed) return;

    // Toggle off if the user clicks stop on the currently speaking message
    if (speakingMsgId === msgId || loadingTtsMsgId === msgId) {
      stopGarmSpeech();
      return;
    }

    stopGarmSpeech();
    setVoiceError(null);

    const requestSeq = ttsRequestSeqRef.current;
    const activeEmotion = overrideEmotionalTone || emotionalAnalysis.resolvedTone;
    const cacheKey = `${msgId}::${garmVoiceTone}::${activeEmotion}`;

    const playAudioUrl = async (objectUrl: string) => {
      if (!isMountedRef.current || ttsRequestSeqRef.current !== requestSeq) {
        return;
      }
      const audio = audioPlayerRef.current || new Audio();
      audioPlayerRef.current = audio;
      audio.pause();
      audio.muted = false;
      audio.src = objectUrl;
      audio.currentTime = 0;
      audio.preload = 'auto';
      audio.onended = () => {
        if (isMountedRef.current && audioPlayerRef.current === audio) {
          setSpeakingMsgId(null);
        }
      };
      audio.onerror = () => {
        if (isMountedRef.current && audioPlayerRef.current === audio) {
          setSpeakingMsgId(null);
          setVoiceError('Voka sesi oynatılırken bir sorun oluştu.');
        }
      };
      setSpeakingMsgId(msgId);
      try {
        await audio.play();
      } catch (playErr: unknown) {
        if (isMountedRef.current && audioPlayerRef.current === audio) {
          setSpeakingMsgId(null);
        }
        const errName =
          playErr instanceof DOMException ? playErr.name : '';
        if (errName === 'NotAllowedError') {
          setVoiceError(
            'Tarayıcı otomatik sesi engelledi. Mesajın yanındaki "Dinle" butonuna tıklayarak Voka’yı hemen dinleyebilirsiniz.'
          );
        } else {
          setVoiceError('Ses oynatılamadı. Lütfen tekrar deneyin.');
        }
      }
    };

    const cachedUrl = ttsCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      await playAudioUrl(cachedUrl);
      return;
    }

    setLoadingTtsMsgId(msgId);
    try {
      const res = await byokFetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          voiceName: garmVoiceTone,
          emotionalTone: activeEmotion,
        }),
      });
      const json = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(json.error || 'Voka sesli yanıtı oluşturulamadı.');
      }
      if (!json.audioBase64) {
        throw new Error('Voka ses verisi boş döndü.');
      }

      const objectUrl = base64AudioToObjectUrl(
        json.audioBase64,
        json.mimeType || 'audio/wav'
      );
      if (ttsCacheRef.current.size >= 25) {
        const oldestKey = ttsCacheRef.current.keys().next().value;
        if (oldestKey) {
          const oldestUrl = ttsCacheRef.current.get(oldestKey);
          if (oldestUrl) {
            try {
              URL.revokeObjectURL(oldestUrl);
            } catch {
              // Ignore revoke errors
            }
          }
          ttsCacheRef.current.delete(oldestKey);
        }
      }
      ttsCacheRef.current.set(cacheKey, objectUrl);

      if (!isMountedRef.current || ttsRequestSeqRef.current !== requestSeq) {
        return;
      }
      setLoadingTtsMsgId(null);
      await playAudioUrl(objectUrl);
    } catch (err: unknown) {
      if (isMountedRef.current && ttsRequestSeqRef.current === requestSeq) {
        setLoadingTtsMsgId(null);
        setSpeakingMsgId(null);
        setVoiceError(
          err instanceof Error
            ? err.message
            : 'Voka sesli yanıtı alınırken bir hata oluştu.'
        );
      }
    }
  };

  const handleSendChatMessage = async (
    presetPrompt?: string,
    overrideMode?: ChatMode,
    forceSpeakReply = false
  ) => {
    const textToSend = (presetPrompt ?? chatInput).trim();
    if (!textToSend || chatLoading) return;

    setVoiceError(null);
    stopGarmSpeech();
    if (forceSpeakReply || voiceAutoReply) {
      primeGarmAudioElement();
    }

    const activeModeToUse = overrideMode || chatMode;
    if (overrideMode) {
      setChatMode(overrideMode);
    }

    const userMsg: AIChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: textToSend,
      mode: activeModeToUse,
    };

    const updatedHistory = [...chatMessagesRef.current, userMsg];
    chatMessagesRef.current = updatedHistory;
    setChatMessages(updatedHistory);
    if (!presetPrompt) setChatInput('');
    setChatLoading(true);

    try {
      const liveEmotion = analyzeEmotionalTone({
        preference: emotionalTonePref,
        cvData: data,
        interviewTurns,
        chatMessages: updatedHistory,
        storedSignals: storedProgressSignals,
      });

      const relevantPastQa = selectRelevantHistoryForPrompt(
        textToSend,
        qaHistoryRef.current,
        10
      ).map((item) => ({
        question: item.question,
        answer: item.answer,
        topic: item.topic,
        createdAt: item.createdAt,
      }));

      const compactCvData: CVData = {
        ...data,
        personal: { ...data.personal, photoUrl: '' },
      };

      const res = await byokFetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({
            role: m.role,
            text: m.text,
          })),
          cvData: compactCvData,
          cvLanguage,
          mode: activeModeToUse,
          emotionalContext: {
            resolvedTone: liveEmotion.resolvedTone,
            anxietyLevel: liveEmotion.anxietyLevel,
            interviewAvgScore: liveEmotion.interviewAvgScore,
            interviewCount: liveEmotion.interviewCount,
            roadmapMatchPct: liveEmotion.roadmapMatchPct,
            roadmapMilestonePct: liveEmotion.roadmapMilestonePct,
          },
          pastQaHistory: relevantPastQa,
        }),
      });
      const json = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(json.error || 'Yanıt alınamadı.');
      }

      const replyText =
        typeof json.reply === 'string' && json.reply.trim()
          ? json.reply
          : 'Yanıt alınamadı, lütfen tekrar deneyin.';

      const assistantMsg: AIChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        text: replyText,
        mode: activeModeToUse,
        suggestedAction:
          json.hasSuggestedAction && json.actionContent
            ? {
                type: json.actionType || 'summary',
                label: json.actionLabel || "CV'me Uygula",
                content: json.actionContent,
              }
            : undefined,
        events: Array.isArray(json.events) ? json.events : undefined,
        trendComparison:
          json.trendComparison && typeof json.trendComparison === 'object'
            ? json.trendComparison
            : undefined,
      };
      setChatMessages((prev) => [...prev, assistantMsg]);

      // Automatically record in-scope strategic career Q&A pairs for future recall
      if (
        !json.isOutOfScopeOrPsychReferral &&
        !isRecallIntentQuery(textToSend) &&
        textToSend.length >= 6 &&
        replyText.length >= 20
      ) {
        const newEntry = createGarmQAEntry({
          question: textToSend,
          answer: replyText,
          mode: activeModeToUse,
        });
        setQaHistory((prev) => {
          const deduped = prev.filter(
            (existing) =>
              existing.question.toLowerCase() !== newEntry.question.toLowerCase()
          );
          return [newEntry, ...deduped].slice(0, 60);
        });
      }

      if (assistantMsg.trendComparison) {
        setShowTrendVisualPanel(true);
      }

      const shouldAutoSpeak =
        forceSpeakReply ||
        voiceAutoReply ||
        Boolean(json.autoSpeakRecommended) ||
        Boolean(assistantMsg.trendComparison);

      if (isMountedRef.current && shouldAutoSpeak) {
        void speakGarmMessage(
          assistantMsg.id,
          assistantMsg.text,
          liveEmotion.resolvedTone
        );
      }
    } catch (err: unknown) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-err`,
          role: 'assistant',
          text:
            err instanceof Error
              ? `Hata: ${err.message}`
              : 'Sunucuyla iletişim kurulurken bir sorun oluştu.',
        },
      ]);
    } finally {
      if (isMountedRef.current) {
        setChatLoading(false);
      }
    }
  };

  const startVoiceRecording = async () => {
    if (isRecording || isTranscribing || chatLoading) return;
    setVoiceError(null);
    stopGarmSpeech();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoiceError(
        'Tarayıcınız mikrofon kaydını desteklemiyor. Mesajınızı yazarak Voka ile sohbet edebilirsiniz.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!isMountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      cancelRecordRef.current = false;

      const supportedMime = getSupportedRecordingMimeType();
      let recorder: MediaRecorder;
      try {
        recorder = supportedMime
          ? new MediaRecorder(stream, { mimeType: supportedMime })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const wasCancelled = cancelRecordRef.current;
        const recordedType = recorder.mimeType || supportedMime || 'audio/webm';
        const chunks = [...audioChunksRef.current];
        audioChunksRef.current = [];
        mediaRecorderRef.current = null;
        cleanupRecordingHardware();

        if (wasCancelled || !isMountedRef.current) return;

        const audioBlob = new Blob(chunks, { type: recordedType });
        if (audioBlob.size < 350) {
          setVoiceError(
            'Ses kaydı çok kısa kaldı. Mikrofon butonuna basıp konuşmanızı tamamladıktan sonra gönderin.'
          );
          return;
        }

        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(audioBlob);
          const safeMime = normalizeAudioMimeType(recordedType);
          const res = await byokFetch('/api/ai/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType: safeMime }),
          });
          const json = await parseJsonSafe(res);
          if (!res.ok) {
            throw new Error(json.error || 'Ses kaydı çözümlenemedi.');
          }
          const transcript = typeof json.text === 'string' ? json.text.trim() : '';
          if (!transcript) {
            setVoiceError(
              'Konuşma algılanamadı. Mikrofonunuzu kontrol edip tekrar deneyin.'
            );
            return;
          }
          if (isMountedRef.current) {
            await sendChatRef.current(transcript, undefined, true);
          }
        } catch (err: unknown) {
          if (isMountedRef.current) {
            setVoiceError(
              err instanceof Error
                ? err.message
                : 'Ses metne çevrilirken bir hata oluştu.'
            );
          }
        } finally {
          if (isMountedRef.current) {
            setIsTranscribing(false);
          }
        }
      };

      recorder.onerror = () => {
        cancelRecordRef.current = true;
        cleanupRecordingHardware();
        if (isMountedRef.current) {
          setVoiceError('Ses kaydı sırasında beklenmeyen bir hata oluştu.');
        }
      };

      // Real-time microphone volume analyser
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtxCtor) {
          const ctx = new AudioCtxCtor();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const tickLevel = () => {
            if (!audioCtxRef.current || !isMountedRef.current) return;
            analyser.getByteTimeDomainData(dataArray);
            let sumSq = 0;
            for (let i = 0; i < dataArray.length; i++) {
              const v = (dataArray[i] - 128) / 128;
              sumSq += v * v;
            }
            const rms = Math.sqrt(sumSq / dataArray.length);
            setMicLevel(Math.min(100, Math.round(rms * 280)));
            rafIdRef.current = window.requestAnimationFrame(tickLevel);
          };
          rafIdRef.current = window.requestAnimationFrame(tickLevel);
        }
      } catch {
        // Analyser is optional; recording still works cleanly
      }

      try {
        recorder.start(250);
      } catch {
        recorder.start();
      }
      setIsRecording(true);
      setRecordingSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 59) {
            // Auto-stop at 60s to keep requests fast and reliable
            if (
              mediaRecorderRef.current &&
              mediaRecorderRef.current.state === 'recording'
            ) {
              try {
                mediaRecorderRef.current.requestData();
              } catch {
                // Ignore if unsupported
              }
              mediaRecorderRef.current.stop();
            }
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err: unknown) {
      cleanupRecordingHardware();
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setVoiceError(
          'Mikrofon izni reddedildi. Voka ile sesli konuşmak için tarayıcı adres çubuğundan mikrofon izni verin.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setVoiceError(
          'Cihazınızda aktif bir mikrofon bulunamadı. Lütfen mikrofon bağlantınızı kontrol edin.'
        );
      } else {
        setVoiceError('Mikrofon başlatılamadı. Lütfen izinleri kontrol edip tekrar deneyin.');
      }
    }
  };

  sendChatRef.current = handleSendChatMessage;

  const stopAndSendVoiceRecording = () => {
    cancelRecordRef.current = false;
    primeGarmAudioElement();
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      try {
        mediaRecorderRef.current.requestData();
      } catch {
        // Ignore if unsupported
      }
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecordingHardware();
    }
  };

  const cancelVoiceRecording = () => {
    cancelRecordRef.current = true;
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecordingHardware();
    }
  };

  const applyChatSuggestion = (
    action: NonNullable<AIChatMessage['suggestedAction']>
  ) => {
    if (action.type === 'summary') {
      onChangeData((prev) => ({ ...prev, summary: action.content }));
    } else if (action.type === 'experience_bullet') {
      onChangeData((prev) => {
        if (prev.experience.length === 0) {
          return {
            ...prev,
            experience: [
              {
                id: `exp-${Date.now()}`,
                company: 'Kurum / Proje',
                role: 'Stajyer',
                type: 'Staj',
                startDate: '2025',
                endDate: '2026',
                location: 'Türkiye',
                description: action.content,
              },
            ],
          };
        }
        const first = prev.experience[0];
        return {
          ...prev,
          experience: [
            {
              ...first,
              description: `${first.description}\n${action.content}`.trim(),
            },
            ...prev.experience.slice(1),
          ],
        };
      });
    } else if (action.type === 'project_bullet') {
      onChangeData((prev) => {
        if (prev.projects.length === 0) {
          return {
            ...prev,
            projects: [
              {
                id: `proj-${Date.now()}`,
                name: 'Yeni Proje',
                role: 'Geliştirici',
                technologies: '',
                link: '',
                date: '2026',
                description: action.content,
              },
            ],
          };
        }
        const first = prev.projects[0];
        return {
          ...prev,
          projects: [
            {
              ...first,
              description: `${first.description}\n${action.content}`.trim(),
            },
            ...prev.projects.slice(1),
          ],
        };
      });
    } else if (action.type === 'skills') {
      const items = action.content
        .split(/[,•\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      onChangeData((prev) => ({
        ...prev,
        skills: [
          ...prev.skills,
          {
            id: `sk-${Date.now()}`,
            category: 'AI Önerilen Beceriler',
            items,
          },
        ],
      }));
    }
  };

  const interviewSectors = EDITOR_INTERVIEW_SECTORS;

  const sectorQuickProfessions = useMemo(
    () =>
      INTERVIEW_JOB_PRESETS.filter(
        (preset) => preset.sectorLabel === interviewSector
      ),
    [interviewSector]
  );

  const handleGenerateInterviewQuestion = async (resetHistory = false) => {
    if (interviewLoading) return;
    setInterviewLoading(true);
    setInterviewError(null);

    const activeHistory = resetHistory ? [] : interviewTurns;
    if (resetHistory) {
      setInterviewTurns([]);
    }

    const controller = new AbortController();
    const timerId = window.setTimeout(() => controller.abort(), 55000);

    try {
      const compactCvData: CVData = {
        ...data,
        personal: { ...data.personal, photoUrl: '' },
      };
      const res = await byokFetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          action: 'generate_question',
          sector: interviewSector,
          careerGoal:
            interviewGoal.trim() ||
            data.personal.title ||
            'Stajyer / Yeni Mezun Adayı',
          questionFocus: interviewFocus,
          cvData: compactCvData,
          cvLanguage,
          history: activeHistory
            .slice(-6)
            .map((t) => ({ role: t.role, text: t.text })),
        }),
      });
      const json = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(json.error || 'Mülakat sorusu hazırlanamadı.');
      }

      const newTurn: InterviewChatTurn = {
        id: `int-q-${Date.now()}`,
        role: 'interviewer',
        text: json.question,
        questionCategory: json.questionCategory || 'Sektörel & Deneyim Sorusu',
        questionHint: json.questionHint || '',
      };

      setInterviewTurns((prev) =>
        resetHistory ? [newTurn] : [...prev, newTurn]
      );
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setInterviewError(
          'Mülakat sorusu hazırlanırken süre aşıldı. Lütfen tekrar deneyin.'
        );
      } else {
        setInterviewError(
          err instanceof Error
            ? err.message
            : 'Mülakat sorusu oluşturulurken bir hata oluştu.'
        );
      }
    } finally {
      window.clearTimeout(timerId);
      setInterviewLoading(false);
    }
  };

  const handleEvaluateInterviewAnswer = async () => {
    const answerText = interviewAnswerInput.trim();
    if (!answerText || interviewLoading) return;

    const lastQuestionTurn = [...interviewTurns]
      .reverse()
      .find((t) => t.role === 'interviewer');

    if (!lastQuestionTurn) {
      await handleGenerateInterviewQuestion(false);
      return;
    }

    const candidateTurnId = `int-a-${Date.now()}`;
    const candidateTurn: InterviewChatTurn = {
      id: candidateTurnId,
      role: 'candidate',
      text: answerText,
    };

    const updatedTurns = [...interviewTurns, candidateTurn];
    setInterviewTurns(updatedTurns);
    setInterviewAnswerInput('');
    setInterviewLoading(true);
    setInterviewError(null);

    const controller = new AbortController();
    const timerId = window.setTimeout(() => controller.abort(), 55000);

    try {
      const compactCvData: CVData = {
        ...data,
        personal: { ...data.personal, photoUrl: '' },
      };
      const res = await byokFetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          action: 'evaluate_answer',
          sector: interviewSector,
          careerGoal:
            interviewGoal.trim() ||
            data.personal.title ||
            'Stajyer / Yeni Mezun Adayı',
          questionFocus: interviewFocus,
          currentQuestion: lastQuestionTurn.text,
          userAnswer: answerText,
          cvData: compactCvData,
          cvLanguage,
          history: updatedTurns
            .slice(-6)
            .map((t) => ({ role: t.role, text: t.text })),
        }),
      });

      const json = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(json.error || 'Mülakat cevabı analiz edilemedi.');
      }

      if (typeof json.evaluation?.score === 'number') {
        recordInterviewScore({
          score: json.evaluation.score,
          verdictLabel: json.evaluation.verdictLabel,
          sector: interviewSector,
        });
      }

      setInterviewTurns((prev) => {
        const withEval = prev.map((t) =>
          t.id === candidateTurnId
            ? {
                ...t,
                evaluation: json.evaluation,
              }
            : t
        );

        if (json.nextQuestion) {
          withEval.push({
            id: `int-q-${Date.now()}-next`,
            role: 'interviewer',
            text: json.nextQuestion,
            questionCategory:
              json.nextQuestionCategory || 'Takip Mülakat Sorusu',
            questionHint: json.nextQuestionHint || '',
          });
        }
        return withEval;
      });
    } catch (err: unknown) {
      // Roll back the un-evaluated optimistic bubble and restore user's answer so retry is effortless
      setInterviewTurns((prev) => prev.filter((t) => t.id !== candidateTurnId));
      setInterviewAnswerInput(answerText);
      if (err instanceof DOMException && err.name === 'AbortError') {
        setInterviewError(
          'Yanıt değerlendirmesi zaman aşımına uğradı. Cevabınız metin kutusunda korundu, tekrar gönderebilirsiniz.'
        );
      } else {
        setInterviewError(
          err instanceof Error
            ? err.message
            : 'Cevap analizi sırasında bir hata oluştu. Cevabınız korundu, tekrar deneyin.'
        );
      }
    } finally {
      window.clearTimeout(timerId);
      setInterviewLoading(false);
    }
  };

  const layoutOptions: { id: LayoutSkeleton; label: string; desc: string }[] = [
    {
      id: 'art-arch-capsule',
      label: 'Sanatsal: Kemerli Kapsül',
      desc: 'Koyu kemer kubbe & rozet başlıklar',
    },
    {
      id: 'art-medallion-band',
      label: 'Sanatsal: Yüzen Madalyon',
      desc: 'Pastel üst bant & haleli portre',
    },
    {
      id: 'art-chevron-banner',
      label: 'Sanatsal: V-Şevron & Kum',
      desc: 'Geometrik V başlık & sıcak yan sütun',
    },
    {
      id: 'art-bauhaus-ribbon',
      label: 'Sanatsal: Bauhaus Şerit',
      desc: 'Canlı yatay şerit & koyu sağ kolon',
    },
    {
      id: 'art-wave-dome',
      label: 'Sanatsal: Dalga Kubbesi',
      desc: 'Kavisli SVG dalga & nokta beceriler',
    },
    {
      id: 'art-diagonal-slash',
      label: 'Sanatsal: Diyagonal Kesim',
      desc: 'Avangart kesim & 01-04 dizin',
    },
    {
      id: 'art-atelier-frame',
      label: 'Sanatsal: Müze Çerçevesi',
      desc: 'Çift ince çerçeve & kemerli portre',
    },
    {
      id: 'art-split-duotone',
      label: 'Sanatsal: İsviçre Duotone',
      desc: 'Kavisli koyu hero kart & tam sütun',
    },
    {
      id: 'art-blush-curve',
      label: 'İmza: Kavisli Portre',
      desc: 'Yumuşak zemin & kavisli sol üst portre',
    },
    {
      id: 'art-diagonal-hex',
      label: 'İmza: Diyagonal Altıgen',
      desc: 'Çift diyagonal şerit & altıgen portre',
    },
    {
      id: 'art-ribbon-arrow',
      label: 'İmza: Kurdele Ok',
      desc: 'Açılı koyu panel & katlı ok başlık',
    },
    {
      id: 'art-pill-timeline',
      label: 'İmza: Sekmeli Zaman Çizgisi',
      desc: 'Kenara yaslı koyu sekmeler & dikey çizgi',
    },
    {
      id: 'art-crescent-ribbon',
      label: 'İmza: Hilal Şeritler',
      desc: 'Koyu yan kolon & kavisli hilal başlıklar',
    },
    {
      id: 'art-pill-outline',
      label: 'İmza: Kapsül Çerçeve',
      desc: 'Kemerli portre zemini & çerçeveli kapsüller',
    },
    {
      id: 'art-olive-wedge',
      label: 'İmza: Açılı Kama',
      desc: 'İki tonlu açılı üst bant & çift halkalı portre',
    },
    {
      id: 'art-teal-arches',
      label: 'İmza: Kemerli Kartlar',
      desc: 'Geniş koyu sol alan & sağda kavisli kartlar',
    },
    {
      id: 'art-editorial-masthead',
      label: 'İmza: Serif Dergi Başlığı',
      desc: 'Çift çizgili serif başlık & sağ portre kartı',
    },
    {
      id: 'art-organic-blobs',
      label: 'İmza: Organik Formlar',
      desc: 'Üç köşeli pastel organik SVG lekeler',
    },
    {
      id: 'art-corner-wave',
      label: 'İmza: Köşe Dalgası',
      desc: 'Degrade köşe dalgası & sağ dairesel portre',
    },
    {
      id: 'art-dual-timeline',
      label: 'İmza: Çift Zaman Çizgisi',
      desc: 'Minimal köşe dalgaları & çift dikey çizgi',
    },
    {
      id: 'art-executive-strip',
      label: 'İmza: Yönetici Şeridi',
      desc: 'Tam genişlik üst başlık & koyu iletişim şeridi',
    },
    {
      id: 'art-floating-banner',
      label: 'İmza: Yüzen Başlık Kartı',
      desc: 'Koyu panel üstüne binen beyaz çerçeveli kart',
    },
    {
      id: 'sidebar-left',
      label: 'Sol Yan Panel',
      desc: 'İletişim ve beceriler solda',
    },
    {
      id: 'sidebar-right',
      label: 'Sağ Yan Panel',
      desc: 'Deneyim solda, beceriler sağda',
    },
    {
      id: 'classic-single',
      label: 'Tek Sütun ATS',
      desc: 'Yukarıdan aşağıya klasik akış',
    },
    {
      id: 'editorial-banner',
      label: 'Üst Bantlı Modern',
      desc: 'Renkli üst başlık ve 2 sütun',
    },
    {
      id: 'two-column-grid',
      label: 'İki Sütunlu Izgara',
      desc: 'Dengeli akademik/teknik ızgara',
    },
    {
      id: 'timeline-modern',
      label: 'Kronolojik Çizgi',
      desc: 'Zaman çizgili deneyim vurgusu',
    },
  ];

  const languageLevelPresets: {
    score: number;
    labelTr: string;
    labelEn: string;
  }[] = [
    { score: 1, labelTr: 'Başlangıç (A1-A2)', labelEn: 'Beginner (A1-A2)' },
    { score: 2, labelTr: 'Orta (B1)', labelEn: 'Intermediate (B1)' },
    { score: 3, labelTr: 'Üst Orta (B2)', labelEn: 'Upper-Intermediate (B2)' },
    { score: 4, labelTr: 'İleri Seviye (C1)', labelEn: 'Advanced (C1)' },
    { score: 5, labelTr: 'Ana Dil / Yetkin (C2)', labelEn: 'Native / Fluent (C2)' },
  ];

  return (
    <div className="studio-editor-surface flex flex-col h-full bg-white dark:bg-zinc-900 border-r border-slate-200/90 dark:border-zinc-800 transition-colors">
      {/* Minimalist Eye-Friendly 4-Tab Bar */}
      <div className="p-2 bg-slate-50/90 dark:bg-zinc-950/90 border-b border-slate-200/80 dark:border-zinc-800 shrink-0 space-y-2">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/60 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveTab('content')}
            className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'content'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            İçerik
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('design')}
            className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'design'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Stil
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('coach')}
            className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'coach'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            AI &amp; Mülakat
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sections')}
            className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'sections'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Sıra &amp; Dil
          </button>
        </div>

        {/* Smart Menu & Section Search Box + CV Reset / Restore Controls */}
        <div className="relative space-y-1.5">
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={menuSearchQuery}
                onChange={(e) => setMenuSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setMenuSearchQuery('');
                  } else if (e.key === 'ArrowDown' && menuSearchResults.length > 0) {
                    e.preventDefault();
                    setActiveSearchIndex((i) => (i + 1) % menuSearchResults.length);
                  } else if (e.key === 'ArrowUp' && menuSearchResults.length > 0) {
                    e.preventDefault();
                    setActiveSearchIndex(
                      (i) => (i - 1 + menuSearchResults.length) % menuSearchResults.length
                    );
                  } else if (e.key === 'Enter' && menuSearchResults.length > 0) {
                    e.preventDefault();
                    const picked =
                      menuSearchResults[activeSearchIndex] || menuSearchResults[0];
                    if (picked) handleSelectMenuSearchItem(picked);
                  }
                }}
                placeholder="Menü veya bölüm ara (örn: eğitim, mülakat, renk, pdf, sıfırla)..."
                aria-label="Menü ve CV bölümü ara"
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-700 focus:outline-none focus:border-blue-500 transition-colors"
              />
              {menuSearchQuery && (
                <button
                  type="button"
                  onClick={() => setMenuSearchQuery('')}
                  aria-label="Aramayı temizle"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {onResetCVData && (
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen((prev) => !prev)}
                title="Tüm CV bilgilerini sıfırla (önceki veriler yedeklenir)"
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isResetConfirmOpen
                    ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                    : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-800'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Sıfırla</span>
              </button>
            )}

            {onRestoreCVData && (
              <button
                type="button"
                onClick={() => {
                  setIsResetConfirmOpen(false);
                  onRestoreCVData();
                }}
                disabled={!canRestoreCVData}
                title={restoreButtonLabel}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  hasResetBackup
                    ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                    : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Geri Getir</span>
              </button>
            )}
          </div>

          {/* Inline Safe Confirmation Bar for CV Reset */}
          {isResetConfirmOpen && onResetCVData && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-[11px]">
              <span className="text-rose-800 dark:text-rose-200 font-medium">
                CV bilgileri sıfırlansın mı? İstediğinizde <strong>Geri Getir</strong> ile kurtarabilirsiniz.
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsResetConfirmOpen(false);
                    onResetCVData();
                  }}
                  className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer transition-colors"
                >
                  Evet, Sıfırla
                </button>
                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="px-2 py-1 rounded-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 font-medium cursor-pointer"
                >
                  İptal
                </button>
              </div>
            </div>
          )}

          {/* Smart Search Instant Dropdown Results */}
          {menuSearchQuery.trim() && (
            <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-lg overflow-hidden divide-y divide-slate-100 dark:divide-zinc-800 max-h-72 overflow-y-auto">
              {menuSearchResults.length > 0 ? (
                menuSearchResults.map((item, idx) => {
                  const isHighlighted = idx === activeSearchIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveSearchIndex(idx)}
                      onClick={() => handleSelectMenuSearchItem(item)}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-blue-50 dark:bg-blue-950/50'
                          : 'hover:bg-slate-50 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                          <span className="truncate">{item.label}</span>
                          <span className="text-[10px] font-medium text-slate-400 dark:text-zinc-500 shrink-0">
                            · {item.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {item.description}
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                          isHighlighted
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-300 dark:text-zinc-600'
                        }`}
                      />
                    </button>
                  );
                })
              ) : (
                <div className="px-3 py-3 text-xs text-slate-500 dark:text-zinc-400">
                  &ldquo;{menuSearchQuery}&rdquo; ile eşleşen bir menü veya bölüm bulunamadı. Örnek: <strong>eğitim</strong>, <strong>mülakat</strong>, <strong>renk</strong>, <strong>ats</strong>, <strong>pdf</strong>, <strong>sıfırla</strong>.
                </div>
              )}
            </div>
          )}

          {/* Minimalist Horizontal Section Quick-Jump Strip (Content Tab Only) */}
          {activeTab === 'content' && !menuSearchQuery.trim() && (
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 pt-0.5">
              {QUICK_CONTENT_JUMPS.map((jump) => (
                <button
                  key={jump.headingMatch}
                  type="button"
                  onClick={() =>
                    jumpToSidebarSection('content', jump.headingMatch)
                  }
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-600 dark:text-zinc-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50/80 dark:hover:bg-blue-950/40 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {jump.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div ref={scrollBodyRef} className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* TAB 1: CONTENT EDITOR */}
        {activeTab === 'content' && (
          <div className="space-y-7">
            {/* 1. Personal Info + Photo Cropper */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  1. Kişisel Bilgiler & Profil Fotoğrafı
                </h3>
                <button
                  onClick={onOpenPhotoCropper}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Crop className="w-3.5 h-3.5" />
                  Fotoğraf Yükle & Kırp
                </button>
              </div>

              {data.personal.photoUrl && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3">
                    <img
                      src={data.personal.photoUrl}
                      alt="Profil"
                      referrerPolicy="no-referrer"
                      className={`w-11 h-11 object-cover border border-blue-500 ${
                        theme.photoShape === 'circle'
                          ? 'rounded-full'
                          : theme.photoShape === 'rounded'
                          ? 'rounded-lg'
                          : 'rounded-none'
                      }`}
                    />
                    <div className="space-y-0.5">
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={data.personal.showPhoto}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              personal: {
                                ...prev.personal,
                                showPhoto: e.target.checked,
                              },
                            }))
                          }
                        />
                        Fotoğrafı CV&apos;de Göster
                      </label>
                      <button
                        onClick={onOpenPhotoCropper}
                        className="text-[11px] text-blue-600 hover:underline font-medium"
                      >
                        Yeniden Kırp veya Değiştir
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: {
                          ...prev.personal,
                          photoUrl: undefined,
                          showPhoto: false,
                        },
                      }))
                    }
                    className="text-xs text-red-600 hover:underline"
                  >
                    Kaldır
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Ad Soyad
                  </label>
                  <input
                    type="text"
                    value={data.personal.fullName}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, fullName: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Unvan / Hedef Rol
                  </label>
                  <input
                    type="text"
                    value={data.personal.title}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, title: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    E-posta
                  </label>
                  <input
                    type="email"
                    value={data.personal.email}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, email: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Telefon
                  </label>
                  <input
                    type="text"
                    value={data.personal.phone}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, phone: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Şehir / Konum
                  </label>
                  <input
                    type="text"
                    value={data.personal.location}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, location: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    LinkedIn
                  </label>
                  <input
                    type="text"
                    value={data.personal.linkedin}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, linkedin: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    GitHub / Behance
                  </label>
                  <input
                    type="text"
                    value={data.personal.github}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, github: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Portfolyo / Web Sitesi
                  </label>
                  <input
                    type="text"
                    value={data.personal.website}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, website: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </section>

            {/* 2. Profile Summary + "Ne Yazmalıyım?" + AI */}
            <section className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  2. Profil Özeti (Hakkımda)
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      onOpenPhraseHelper({
                        section: 'summary',
                        sectionTitle: 'Profil Özeti (Hakkımda)',
                        onSelect: (text) =>
                          onChangeData((prev) => ({ ...prev, summary: text })),
                      })
                    }
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Ne Yazmalıyım?
                  </button>
                  <button
                    onClick={() =>
                      onOpenAIRewrite({
                        initialText: data.summary,
                        fieldLabel: 'Profil Özeti',
                        onApply: (newText) =>
                          onChangeData((prev) => ({ ...prev, summary: newText })),
                      })
                    }
                    className="px-2.5 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    AI ile Düzelt
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                value={data.summary}
                onChange={(e) =>
                  onChangeData((prev) => ({ ...prev, summary: e.target.value }))
                }
                placeholder="Kendinizi, bölümünüzü ve kariyer/staj hedefinizi 2-3 cümleyle özetleyin..."
                className="w-full p-3 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 leading-relaxed"
              />
            </section>

            {/* 3. Education (with Drag-and-Drop + Arrows) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    3. Eğitim Bilgileri
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Sürükleyerek veya oklarla sırasını değiştirebilirsiniz
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      education: [
                        ...prev.education,
                        {
                          id: `edu-${Date.now()}`,
                          school: 'Üniversite / Lise Adı',
                          degree: 'Lisans',
                          department: 'Bölüm Adı',
                          startDate: '2023',
                          endDate: '2027',
                          gpa: '',
                          location: '',
                          coursework: '',
                          achievements: '',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Eğitim Ekle
                </button>
              </div>

              {data.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  draggable
                  onDragStart={() => handleDragStart('education', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('education', idx)}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 transition-shadow hover:shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Eğitim #{idx + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            education: reorderList(prev.education, idx, idx - 1),
                          }))
                        }
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                        title="Yukarı Taşı"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            education: reorderList(prev.education, idx, idx + 1),
                          }))
                        }
                        disabled={idx === data.education.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                        title="Aşağı Taşı"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            education: prev.education.filter(
                              (i) => i.id !== edu.id
                            ),
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Üniversite / Okul Adı"
                      value={edu.school}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, school: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Bölüm (Örn: Bilgisayar Mühendisliği)"
                      value={edu.department}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, department: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Derece (Lisans, Ön Lisans, Lise)"
                      value={edu.degree}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, degree: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Not Ortalaması / GPA (Örn: 3.45 / 4.00)"
                      value={edu.gpa}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, gpa: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Başlangıç Tarihi"
                      value={edu.startDate}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, startDate: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Bitiş / Beklenen Mezuniyet"
                      value={edu.endDate}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, endDate: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Öne Çıkan Dersler (Veri Yapıları, İstatistik vb.)"
                    value={edu.coursework}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        education: prev.education.map((item) =>
                          item.id === edu.id
                            ? { ...item, coursework: e.target.value }
                            : item
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Burs / Onur Dereceleri (Örn: Yüksek Onur Öğrencisi)"
                    value={edu.achievements}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        education: prev.education.map((item) =>
                          item.id === edu.id
                            ? { ...item, achievements: e.target.value }
                            : item
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 4. Experience & Internships (Drag & Drop + "Ne Yazmalıyım?" + AI) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    4. Deneyim & Stajlar
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Sürükle-bırak ile sıralayın, &ldquo;Ne Yazmalıyım?&rdquo; ile hazır cümle seçin
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      experience: [
                        ...prev.experience,
                        {
                          id: `exp-${Date.now()}`,
                          company: 'Kurum / Şirket Adı',
                          role: 'Stajyer / Pozisyon',
                          type: 'Staj',
                          startDate: 'Temmuz 2025',
                          endDate: 'Eylül 2025',
                          location: 'İstanbul',
                          description:
                            '• Yaptığınız çalışmaları ve elde ettiğiniz sonuçları maddeler halinde yazın.',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Deneyim Ekle
                </button>
              </div>

              {/* Quick Launch Banner for Sector-Specific AI Interview Prep based on Entered Experiences */}
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-50 via-blue-50 to-slate-50 border border-indigo-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Briefcase className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-indigo-950 truncate">
                      Tecrübelerinize Özel Sektörel AI Mülakat Hazırlığı
                    </div>
                    <div className="text-[10px] text-indigo-700 truncate">
                      Girdiğiniz {data.experience.length} iş/staj tecrübesi ve hedefinizle özel mülakat soruları çözün
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setInterviewGoal(data.personal.title || 'Stajyer / Yeni Mezun Adayı');
                    setActiveTab('coach');
                    if (interviewTurns.length === 0) {
                      handleGenerateInterviewQuestion(true);
                    }
                  }}
                  className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  Mülakata Başla
                </button>
              </div>

              {data.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  draggable
                  onDragStart={() => handleDragStart('experience', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('experience', idx)}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Deneyim #{idx + 1}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        onClick={() =>
                          onOpenPhraseHelper({
                            section: 'experience',
                            sectionTitle: `${exp.company} (${exp.role})`,
                            onSelect: (text, mode) =>
                              onChangeData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? {
                                        ...item,
                                        description:
                                          mode === 'append' && item.description.trim()
                                            ? `${item.description.trim()}\n${text}`
                                            : text,
                                      }
                                    : item
                                ),
                              })),
                          })
                        }
                        className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold rounded-md flex items-center gap-1"
                      >
                        <BookOpen className="w-3 h-3" />
                        Ne Yazmalıyım?
                      </button>
                      <button
                        onClick={() =>
                          onOpenAIRewrite({
                            initialText: exp.description,
                            fieldLabel: `${exp.company} - ${exp.role}`,
                            onApply: (newText) =>
                              onChangeData((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, description: newText }
                                    : item
                                ),
                              })),
                          })
                        }
                        className="px-2 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 text-[11px] font-semibold rounded-md flex items-center gap-1"
                      >
                        <Wand2 className="w-3 h-3" />
                        AI ile Güçlendir
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: reorderList(prev.experience, idx, idx - 1),
                          }))
                        }
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: reorderList(prev.experience, idx, idx + 1),
                          }))
                        }
                        disabled={idx === data.experience.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: prev.experience.filter(
                              (i) => i.id !== exp.id
                            ),
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Şirket / Kurum Adı"
                      value={exp.company}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, company: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Rol (Örn: Yazılım Stajyeri)"
                      value={exp.role}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, role: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Tür (Yaz Stajı, Yarı Zamanlı vb.)"
                      value={exp.type}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, type: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Şehir / Uzaktan"
                      value={exp.location}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, location: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Başlangıç Tarihi"
                      value={exp.startDate}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, startDate: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Bitiş Tarihi"
                      value={exp.endDate}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, endDate: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Görev ve başarılarınız..."
                    value={exp.description}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        experience: prev.experience.map((item) =>
                          item.id === exp.id
                            ? { ...item, description: e.target.value }
                            : item
                        ),
                      }))
                    }
                    className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 5. Projects (Drag & Drop + "Ne Yazmalıyım?" + AI) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  5. Akademik & Kişisel Projeler
                </h3>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      projects: [
                        ...prev.projects,
                        {
                          id: `proj-${Date.now()}`,
                          name: 'Proje Adı',
                          role: 'Geliştirici / Araştırmacı',
                          technologies: 'Kullanılan Araçlar / Teknolojiler',
                          link: '',
                          date: '2025',
                          description:
                            '• Projenin amacını ve sizin katkınızı açıklayın.',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Proje Ekle
                </button>
              </div>

              {data.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  draggable
                  onDragStart={() => handleDragStart('projects', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('projects', idx)}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Proje #{idx + 1}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        onClick={() =>
                          onOpenPhraseHelper({
                            section: 'projects',
                            sectionTitle: proj.name,
                            onSelect: (text, mode) =>
                              onChangeData((prev) => ({
                                ...prev,
                                projects: prev.projects.map((item) =>
                                  item.id === proj.id
                                    ? {
                                        ...item,
                                        description:
                                          mode === 'append' && item.description.trim()
                                            ? `${item.description.trim()}\n${text}`
                                            : text,
                                      }
                                    : item
                                ),
                              })),
                          })
                        }
                        className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold rounded-md flex items-center gap-1"
                      >
                        <BookOpen className="w-3 h-3" />
                        Ne Yazmalıyım?
                      </button>
                      <button
                        onClick={() =>
                          onOpenAIRewrite({
                            initialText: proj.description,
                            fieldLabel: proj.name,
                            onApply: (newText) =>
                              onChangeData((prev) => ({
                                ...prev,
                                projects: prev.projects.map((item) =>
                                  item.id === proj.id
                                    ? { ...item, description: newText }
                                    : item
                                ),
                              })),
                          })
                        }
                        className="px-2 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 text-[11px] font-semibold rounded-md flex items-center gap-1"
                      >
                        <Wand2 className="w-3 h-3" />
                        AI ile Düzelt
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: reorderList(prev.projects, idx, idx - 1),
                          }))
                        }
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: reorderList(prev.projects, idx, idx + 1),
                          }))
                        }
                        disabled={idx === data.projects.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: prev.projects.filter(
                              (i) => i.id !== proj.id
                            ),
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Proje Adı"
                      value={proj.name}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, name: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Rolünüz (Örn: Takım Lideri)"
                      value={proj.role}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, role: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Teknolojiler / Yöntemler"
                      value={proj.technologies}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, technologies: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Tarih (Örn: Bahar 2025)"
                      value={proj.date}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, date: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Proje Bağlantısı (GitHub / Behance / Canlı Link)"
                    value={proj.link}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((item) =>
                          item.id === proj.id
                            ? { ...item, link: e.target.value }
                            : item
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                  <textarea
                    rows={3}
                    placeholder="Proje açıklaması..."
                    value={proj.description}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((item) =>
                          item.id === proj.id
                            ? { ...item, description: e.target.value }
                            : item
                        ),
                      }))
                    }
                    className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 6. Certificates & Courses (20+ Certificate Pool + Certificate-Focused CV Mode) */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    6. Sertifikalar & Kurslar (20+ Sertifika Havuzu & Seçici)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Tüm sertifikalarınızı yükleyin, en önemlilerini seçip CV&apos;de ön plana çıkarın
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={onOpenCertificateScanner}
                    className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Sertifika Yükle (Tekli / Toplu AI)
                  </button>
                  <button
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        certificates: [
                          {
                            id: `cert-${Date.now()}`,
                            name: 'Yeni Sertifika / Kurs Adı',
                            issuer: 'Coursera / Udemy / BTK',
                            date: '2026',
                            included: true,
                            featured: true,
                          },
                          ...prev.certificates,
                        ],
                      }))
                    }
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Manuel Ekle
                  </button>
                </div>
              </div>

              {/* Certificate Prominence & Pool Manager Panel */}
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900">
                    Havuzda {data.certificates.length} Sertifika · CV&apos;de Gösterilen:{' '}
                    <span className="text-blue-700">
                      {
                        data.certificates.filter((c) => c.included !== false)
                          .length
                      }
                    </span>{' '}
                    · Öne Çıkarılan:{' '}
                    <span className="text-orange-600">
                      {
                        data.certificates.filter(
                          (c) => c.included !== false && c.featured
                        ).length
                      }
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onChangeTheme((prev) => ({
                        ...prev,
                        certificatePlacement: 'main-grid',
                      }));
                      onChangeData((prev) => {
                        const withoutCerts = prev.sectionOrder.filter(
                          (s) => s !== 'certificates'
                        );
                        const eduIdx = withoutCerts.indexOf('education');
                        const insertIdx = eduIdx >= 0 ? eduIdx + 1 : 1;
                        const nextOrder = [
                          ...withoutCerts.slice(0, insertIdx),
                          'certificates' as SectionKey,
                          ...withoutCerts.slice(insertIdx),
                        ];
                        return {
                          ...prev,
                          sectionOrder: nextOrder,
                          visibleSections: {
                            ...prev.visibleSections,
                            certificates: true,
                          },
                        };
                      });
                    }}
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold rounded-lg transition-colors"
                  >
                    Sertifikaları Ön Plana Al (Sertifika Ağırlıklı CV)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      CV Üzerinde Sertifika Yerleşimi (A4 Sığdırma)
                    </label>
                    <select
                      value={theme.certificatePlacement || 'main-grid'}
                      onChange={(e) =>
                        onChangeTheme((prev) => ({
                          ...prev,
                          certificatePlacement: e.target
                            .value as CVTheme['certificatePlacement'],
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-medium"
                    >
                      <option value="main-grid">
                        Ana Bölüm · 2 Sütunlu Geniş Izgara (Çoklu Sertifika İçin İdeal)
                      </option>
                      <option value="main-list">
                        Ana Bölüm · Tam Genişlik Liste
                      </option>
                      <option value="sidebar">
                        Yan Panel · Kompakt Görünüm
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] font-semibold text-slate-600">
                      Hızlı Seçim (20 Sertifika Arasından):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c) => ({
                              ...c,
                              included: true,
                            })),
                          }))
                        }
                        className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold rounded-lg"
                      >
                        Tümünü Göster
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c) => ({
                              ...c,
                              included: Boolean(c.featured),
                            })),
                          }))
                        }
                        className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-orange-700 text-[11px] font-semibold rounded-lg"
                      >
                        Sadece Öne Çıkanlar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c, i) => ({
                              ...c,
                              included: i < 10,
                            })),
                          }))
                        }
                        className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-blue-700 text-[11px] font-semibold rounded-lg"
                      >
                        İlk 10 Sertifika
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {data.certificates.map((cert: CertificateItem, idx: number) => {
                const isIncluded = cert.included !== false;
                const isFeatured = Boolean(cert.featured);
                return (
                  <div
                    key={cert.id}
                    draggable
                    onDragStart={() => handleDragStart('certificates', idx)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDropOnList('certificates', idx)}
                    className={`p-3.5 rounded-xl border space-y-2.5 transition-colors ${
                      !isIncluded
                        ? 'bg-slate-100/60 border-slate-200 opacity-60'
                        : isFeatured
                        ? 'bg-blue-50/40 border-blue-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                        <GripVertical className="w-4 h-4" />
                        <span className="text-xs font-bold text-slate-800">
                          Sertifika #{idx + 1}
                        </span>
                        {!isIncluded && (
                          <span className="text-[11px] font-medium text-slate-500">
                            (CV&apos;de Gizli - Havuzda Kayıtlı)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((c) =>
                                c.id === cert.id
                                  ? {
                                      ...c,
                                      featured: !c.featured,
                                      included: !c.featured ? true : c.included,
                                    }
                                  : c
                              ),
                            }))
                          }
                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                            isFeatured
                              ? 'bg-orange-500 text-white border-orange-500'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                          }`}
                          title="Öne çıkarılan sertifikalar CV'de en üstte ve vurgulu gösterilir"
                        >
                          {isFeatured ? 'Öne Çıkarıldı' : 'Öne Çıkar'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((c) =>
                                c.id === cert.id
                                  ? { ...c, included: !isIncluded }
                                  : c
                              ),
                            }))
                          }
                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1 transition-colors ${
                            isIncluded
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                          title="Sertifikayı silmeden CV'de gösterin veya gizleyin"
                        >
                          {isIncluded ? (
                            <>
                              <Eye className="w-3 h-3" />
                              CV&apos;de Açık
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" />
                              Gizli
                            </>
                          )}
                        </button>

                        <button
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: reorderList(
                                prev.certificates,
                                idx,
                                idx - 1
                              ),
                            }))
                          }
                          disabled={idx === 0}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: reorderList(
                                prev.certificates,
                                idx,
                                idx + 1
                              ),
                            }))
                          }
                          disabled={idx === data.certificates.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: prev.certificates.filter(
                                (c) => c.id !== cert.id
                              ),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={cert.name}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c) =>
                              c.id === cert.id
                                ? { ...c, name: e.target.value }
                                : c
                            ),
                          }))
                        }
                        placeholder="Sertifika Adı"
                        className="md:col-span-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-medium"
                      />
                      <input
                        type="text"
                        value={cert.issuer}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c) =>
                              c.id === cert.id
                                ? { ...c, issuer: e.target.value }
                                : c
                            ),
                          }))
                        }
                        placeholder="Veren Kurum (Coursera, Udemy, BTK vb.)"
                        className="md:col-span-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={cert.date}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c) =>
                              c.id === cert.id
                                ? { ...c, date: e.target.value }
                                : c
                            ),
                          }))
                        }
                        placeholder="Tarih (Örn: 2025)"
                        className="md:col-span-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                );
              })}
            </section>

            {/* 7. Volunteering & NGOs (Gönüllülük Çalışmaları & Kulüpler) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    7. Gönüllülük Çalışmaları (STK) & Öğrenci Kulüpleri
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    TEGV, TEMA, LÖSEV, Kızılay ve üniversite topluluklarındaki rolleriniz
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      activities: [
                        ...prev.activities,
                        {
                          id: `act-${Date.now()}`,
                          organization: 'STK / Öğrenci Kulübü Adı',
                          role: 'Gönüllü / Koordinatör',
                          date: '2025 – Günümüz',
                          description:
                            '• Topluluk içinde üstlendiğiniz sosyal sorumluluk ve organizasyon görevlerini yazın.',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Gönüllülük Ekle
                </button>
              </div>
              {data.activities.map((act, idx) => (
                <div
                  key={act.id}
                  draggable
                  onDragStart={() => handleDragStart('activities', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('activities', idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Gönüllülük / Kulüp #{idx + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          onOpenPhraseHelper({
                            section: 'activities',
                            sectionTitle: act.organization,
                            onSelect: (text, mode) =>
                              onChangeData((prev) => ({
                                ...prev,
                                activities: prev.activities.map((a) =>
                                  a.id === act.id
                                    ? {
                                        ...a,
                                        description:
                                          mode === 'append' && a.description.trim()
                                            ? `${a.description.trim()}\n${text}`
                                            : text,
                                      }
                                    : a
                                ),
                              })),
                          })
                        }
                        className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold rounded-md flex items-center gap-1"
                      >
                        <BookOpen className="w-3 h-3" />
                        Ne Yazmalıyım?
                      </button>
                      <button
                        onClick={() =>
                          onOpenAIRewrite({
                            initialText: act.description,
                            fieldLabel: act.organization,
                            onApply: (newText) =>
                              onChangeData((prev) => ({
                                ...prev,
                                activities: prev.activities.map((a) =>
                                  a.id === act.id
                                    ? { ...a, description: newText }
                                    : a
                                ),
                              })),
                          })
                        }
                        className="px-2 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 text-[11px] font-semibold rounded-md flex items-center gap-1"
                      >
                        <Wand2 className="w-3 h-3" />
                        AI
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            activities: reorderList(prev.activities, idx, idx - 1),
                          }))
                        }
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            activities: reorderList(prev.activities, idx, idx + 1),
                          }))
                        }
                        disabled={idx === data.activities.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            activities: prev.activities.filter(
                              (a) => a.id !== act.id
                            ),
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={act.organization}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          activities: prev.activities.map((a) =>
                            a.id === act.id
                              ? { ...a, organization: e.target.value }
                              : a
                          ),
                        }))
                      }
                      placeholder="STK / Kulüp Adı"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={act.role}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          activities: prev.activities.map((a) =>
                            a.id === act.id ? { ...a, role: e.target.value } : a
                          ),
                        }))
                      }
                      placeholder="Rolünüz (Gönüllü Eğitmen vb.)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={act.date}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          activities: prev.activities.map((a) =>
                            a.id === act.id ? { ...a, date: e.target.value } : a
                          ),
                        }))
                      }
                      placeholder="Tarih"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={act.description}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        activities: prev.activities.map((a) =>
                          a.id === act.id
                            ? { ...a, description: e.target.value }
                            : a
                        ),
                      }))
                    }
                    placeholder="Sosyal sorumluluk veya topluluk katkınız..."
                    className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 8. Foreign Languages (Seviye Göstergeli — Başlangıç, Orta, İleri, Ana Dil) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    8. Yabancı Diller (Görsel Seviye Göstergeli)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Başlangıç, Orta, İleri veya Ana Dil kademesini seçin
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      languages: [
                        ...prev.languages,
                        {
                          id: `lang-${Date.now()}`,
                          language: 'İspanyolca',
                          proficiency: 'Başlangıç (A1-A2)',
                          levelScore: 1,
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Dil Ekle
                </button>
              </div>

              {data.languages.map((lang, idx) => (
                <div
                  key={lang.id}
                  draggable
                  onDragStart={() => handleDragStart('languages', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('languages', idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                    <input
                      type="text"
                      value={lang.language}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          languages: prev.languages.map((l) =>
                            l.id === lang.id
                              ? { ...l, language: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="Yabancı Dil"
                      className="w-1/3 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-medium"
                    />
                    <select
                      value={lang.levelScore ?? 3}
                      onChange={(e) => {
                        const score = Number(e.target.value);
                        const preset = languageLevelPresets.find(
                          (p) => p.score === score
                        );
                        onChangeData((prev) => ({
                          ...prev,
                          languages: prev.languages.map((l) =>
                            l.id === lang.id
                              ? {
                                  ...l,
                                  levelScore: score,
                                  proficiency: preset
                                    ? cvLanguage === 'en'
                                      ? preset.labelEn
                                      : preset.labelTr
                                    : l.proficiency,
                                }
                              : l
                          ),
                        }));
                      }}
                      className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      {languageLevelPresets.map((p) => (
                        <option key={p.score} value={p.score}>
                          {cvLanguage === 'en' ? p.labelEn : p.labelTr}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          languages: prev.languages.filter(
                            (l) => l.id !== lang.id
                          ),
                        }))
                      }
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </section>

            {/* 9. Skills */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  9. Teknik & Kişisel Beceri Grupları
                </h3>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      skills: [
                        ...prev.skills,
                        {
                          id: `sk-${Date.now()}`,
                          category: 'Yeni Beceri Grubu',
                          items: ['Beceri 1', 'Beceri 2'],
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Grup Ekle
                </button>
              </div>

              {data.skills.map((group, idx) => (
                <div
                  key={group.id}
                  draggable
                  onDragStart={() => handleDragStart('skills', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('skills', idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                    <input
                      type="text"
                      value={group.category}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          skills: prev.skills.map((g) =>
                            g.id === group.id
                              ? { ...g, category: e.target.value }
                              : g
                          ),
                        }))
                      }
                      placeholder="Kategori (Örn: Programlama Dilleri)"
                      className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg"
                    />
                    <button
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          skills: prev.skills.filter((g) => g.id !== group.id),
                        }))
                      }
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={group.items.join(', ')}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        skills: prev.skills.map((g) =>
                          g.id === group.id
                            ? {
                                ...g,
                                items: e.target.value
                                  .split(',')
                                  .map((s) => s.trim()),
                              }
                            : g
                        ),
                      }))
                    }
                    placeholder="Becerileri virgülle ayırarak yazın (Örn: Python, SQL, Git)"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 10. Awards, Honors & Grants */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    10. Ödüller, Başarılar &amp; Burslar
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Sektör ödülleri, satış dereceleri, yarışma başarıları ve burslar
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      visibleSections: { ...prev.visibleSections, awards: true },
                      awards: [
                        ...(prev.awards || []),
                        {
                          id: `awd-${Date.now()}`,
                          title: 'Ödül / Başarı Başlığı',
                          issuer: 'Veren Kurum',
                          date: '2025',
                          description: '',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Ödül Ekle
                </button>
              </div>
              {(data.awards || []).map((aw, idx) => (
                <div
                  key={aw.id}
                  draggable
                  onDragStart={() => handleDragStart('awards', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('awards', idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Ödül / Başarı #{idx + 1}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          awards: (prev.awards || []).filter((item) => item.id !== aw.id),
                        }))
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={aw.title}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          awards: (prev.awards || []).map((item) =>
                            item.id === aw.id ? { ...item, title: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Ödül / Derece Adı"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={aw.issuer}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          awards: (prev.awards || []).map((item) =>
                            item.id === aw.id ? { ...item, issuer: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Veren Kurum / Organizasyon"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={aw.date}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          awards: (prev.awards || []).map((item) =>
                            item.id === aw.id ? { ...item, date: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Yıl / Tarih"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={aw.description}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        awards: (prev.awards || []).map((item) =>
                          item.id === aw.id ? { ...item, description: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="Kısa açıklama (opsiyonel)..."
                    className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 11. Publications, Patents & Presentations */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    11. Yayınlar, Patentler &amp; Sunumlar
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Makaleler, hukuk/tıp yayınları, kongre bildirileri, patentler ve konuşmalar
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      visibleSections: { ...prev.visibleSections, publications: true },
                      publications: [
                        ...(prev.publications || []),
                        {
                          id: `pub-${Date.now()}`,
                          title: 'Yayın / Patent / Sunum Başlığı',
                          publisher: 'Dergi / Kongre / Kurum',
                          date: '2025',
                          link: '',
                          description: '',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Yayın Ekle
                </button>
              </div>
              {(data.publications || []).map((pub, idx) => (
                <div
                  key={pub.id}
                  draggable
                  onDragStart={() => handleDragStart('publications', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('publications', idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Yayın / Patent #{idx + 1}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          publications: (prev.publications || []).filter(
                            (item) => item.id !== pub.id
                          ),
                        }))
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={pub.title}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          publications: (prev.publications || []).map((item) =>
                            item.id === pub.id ? { ...item, title: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Başlık"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={pub.publisher}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          publications: (prev.publications || []).map((item) =>
                            item.id === pub.id ? { ...item, publisher: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Yayın Yeri (Dergi, Kongre, Baro, Patent No)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={pub.date}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          publications: (prev.publications || []).map((item) =>
                            item.id === pub.id ? { ...item, date: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Tarih (Örn: 2024)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={pub.link || ''}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          publications: (prev.publications || []).map((item) =>
                            item.id === pub.id ? { ...item, link: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="DOI / Bağlantı (Opsiyonel)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={pub.description}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        publications: (prev.publications || []).map((item) =>
                          item.id === pub.id ? { ...item, description: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="Özet / rolünüz (ör. Birinci yazar, konuşmacı)..."
                    className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 12. Custom / Industry-Specific Sections */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    12. Özel / Sektörel Bölümler
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Her mesleğe uygun ek bloklar (Klinik Rotasyon, Baro, Ehliyet/SRC, Askerlik vb.)
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      visibleSections: { ...prev.visibleSections, customSections: true },
                      customSections: [
                        ...(prev.customSections || []),
                        {
                          id: `csec-${Date.now()}`,
                          heading: 'Özel Bölüm Başlığı',
                          subtitle: '',
                          date: '',
                          description: '• Sektörünüze özel ek bilgileri buraya yazın.',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Bölüm Ekle
                </button>
              </div>

              {/* Quick 1-click industry preset blocks */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    label: '+ Klinik Rotasyon',
                    heading: 'Klinik Rotasyonlar & Sicil',
                    subtitle: 'Tabip / Hemşirelik Odası · Diploma Tescilli',
                    date: 'Aktif',
                    description: '• Yoğun Bakım, Acil Servis ve Poliklinik aktif nöbet / rotasyon deneyimi.',
                  },
                  {
                    label: '+ Baro & Uzmanlık',
                    heading: 'Baro Kaydı & Mesleki Üyelikler',
                    subtitle: 'İstanbul Barosu · Avukatlık Ruhsatı',
                    date: 'Aktif',
                    description: '• Ticaret Hukuku, KVKK ve Sözleşmeler Komisyonu üyeliği.',
                  },
                  {
                    label: '+ Ehliyet, SRC & İSG',
                    heading: 'Belgeler & Saha Uygunluğu',
                    subtitle: 'B Sınıfı Ehliyet · SRC / MYK / İSG Belgesi',
                    date: 'Güncel',
                    description: '• Aktif araç kullanımı, şehir içi/dışı seyahat ve vardiya sistemine tam uygunluk.',
                  },
                  {
                    label: '+ Askerlik & Seyahat',
                    heading: 'Çalışma & Seyahat Durumu',
                    subtitle: 'Askerlik Tamamlandı · Seyahat Engeli Yok',
                    date: 'Güncel',
                    description: '• Yurt içi ve yurt dışı proje, fuar ve müşteri ziyaretlerine uygun.',
                  },
                  {
                    label: '+ Hobiler & İlgi Alanları',
                    heading: 'İlgi Alanları & Kişisel Gelişim',
                    subtitle: '',
                    date: '',
                    description: '• Fotoğrafçılık, doğa yürüyüşü, mentorluk ve sektörel kulüp etkinlikleri.',
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        visibleSections: { ...prev.visibleSections, customSections: true },
                        customSections: [
                          ...(prev.customSections || []),
                          {
                            id: `csec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                            heading: preset.heading,
                            subtitle: preset.subtitle,
                            date: preset.date,
                            description: preset.description,
                          },
                        ],
                      }))
                    }
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 rounded-md transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {(data.customSections || []).map((cs, idx) => (
                <div
                  key={cs.id}
                  draggable
                  onDragStart={() => handleDragStart('customSections', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('customSections', idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Özel Blok #{idx + 1}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          customSections: (prev.customSections || []).filter(
                            (item) => item.id !== cs.id
                          ),
                        }))
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={cs.heading}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          customSections: (prev.customSections || []).map((item) =>
                            item.id === cs.id ? { ...item, heading: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Başlık (Örn: Baro Kaydı, Ehliyetler)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={cs.subtitle || ''}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          customSections: (prev.customSections || []).map((item) =>
                            item.id === cs.id ? { ...item, subtitle: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Alt Başlık / Kurum (Opsiyonel)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={cs.date || ''}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          customSections: (prev.customSections || []).map((item) =>
                            item.id === cs.id ? { ...item, date: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Tarih / Durum"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={cs.description}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        customSections: (prev.customSections || []).map((item) =>
                          item.id === cs.id ? { ...item, description: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="İçerik detayları..."
                    className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </section>

            {/* 13. References */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    13. Referanslar
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Yöneticileriniz, akademik danışmanlarınız veya kurumsal referanslarınız
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChangeData((prev) => ({
                      ...prev,
                      visibleSections: { ...prev.visibleSections, references: true },
                      references: [
                        ...(prev.references || []),
                        {
                          id: `ref-${Date.now()}`,
                          name: 'Ad Soyad',
                          title: 'Ünvan / Pozisyon',
                          organization: 'Kurum / Şirket',
                          contact: 'Talep halinde iletilecektir',
                          relation: '',
                        },
                      ],
                    }))
                  }
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Referans Ekle
                </button>
              </div>
              {(data.references || []).map((refItem, idx) => (
                <div
                  key={refItem.id}
                  draggable
                  onDragStart={() => handleDragStart('references', idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDropOnList('references', idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 cursor-grab text-slate-500">
                      <GripVertical className="w-4 h-4" />
                      <span className="text-xs font-bold text-slate-700">
                        Referans #{idx + 1}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          references: (prev.references || []).filter(
                            (item) => item.id !== refItem.id
                          ),
                        }))
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={refItem.name}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          references: (prev.references || []).map((item) =>
                            item.id === refItem.id ? { ...item, name: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Referans Ad Soyad"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={refItem.title}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          references: (prev.references || []).map((item) =>
                            item.id === refItem.id ? { ...item, title: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Ünvan (Örn: Direktör, Prof. Dr.)"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={refItem.organization}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          references: (prev.references || []).map((item) =>
                            item.id === refItem.id
                              ? { ...item, organization: e.target.value }
                              : item
                          ),
                        }))
                      }
                      placeholder="Kurum / Şirket"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={refItem.contact}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          references: (prev.references || []).map((item) =>
                            item.id === refItem.id
                              ? { ...item, contact: e.target.value }
                              : item
                          ),
                        }))
                      }
                      placeholder="E-posta / Telefon veya 'Talep halinde'"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* TAB 2: DESIGN, COLOR & LAYOUT CUSTOMIZATION */}
        {activeTab === 'design' && (
          <div className="space-y-7">
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-slate-900">
                  Hızlı Şablon Değiştir ({TEMPLATE_PRESETS.length + customTemplates.length} Şablon)
                </label>
                {onOpenCustomTemplateBuilder && (
                  <button
                    onClick={onOpenCustomTemplateBuilder}
                    className="px-2.5 py-1 bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-semibold rounded-lg flex items-center gap-1 transition-colors"
                  >
                    <Wand2 className="w-3 h-3" />
                    Şablon Yap
                  </button>
                )}
              </div>
              <select
                value={activeTemplateId}
                onChange={(e) => {
                  const allList = [...customTemplates, ...TEMPLATE_PRESETS];
                  const found = allList.find((t) => t.id === e.target.value);
                  if (found) onApplyPresetTheme(found);
                }}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-blue-600"
              >
                {customTemplates.length > 0 && (
                  <optgroup label="Kendi Oluşturduğum Özel Şablonlar">
                    {customTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        ★ {t.name} — {t.categoryLabel}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Her Sektör İçin Hazır CV & İş Modelleri">
                  {TEMPLATE_PRESETS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} — {t.categoryLabel}
                    </option>
                  ))}
                </optgroup>
              </select>
            </section>

            {/* Curated Color Palettes */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900">
                Hazır Renk Paletleri (12 Profesyonel Tema)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_PALETTES.map((pal) => (
                  <button
                    key={pal.id}
                    onClick={() =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        primaryColor: pal.primaryColor,
                        accentColor: pal.accentColor,
                        sidebarBgColor: pal.sidebarBgColor,
                        textColor: pal.textColor,
                      }))
                    }
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-blue-500 flex items-center gap-2.5 text-left transition-colors"
                  >
                    <div className="flex items-center shrink-0">
                      <span
                        className="w-4 h-4 rounded-l-full"
                        style={{ backgroundColor: pal.primaryColor }}
                      />
                      <span
                        className="w-4 h-4 rounded-r-full"
                        style={{ backgroundColor: pal.accentColor }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-800 truncate">
                      {pal.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Custom Fine-Grained Color Pickers */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900">
                Özel Renk Seçiciler
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <label className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-slate-700">
                    Ana Başlık Rengi
                  </span>
                  <input
                    type="color"
                    value={theme.primaryColor}
                    onChange={(e) =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        primaryColor: e.target.value,
                      }))
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                </label>
                <label className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-slate-700">
                    Vurgu Rengi
                  </span>
                  <input
                    type="color"
                    value={theme.accentColor}
                    onChange={(e) =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        accentColor: e.target.value,
                      }))
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                </label>
                <label className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-slate-700">
                    Yan Panel Zemini
                  </span>
                  <input
                    type="color"
                    value={theme.sidebarBgColor}
                    onChange={(e) =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        sidebarBgColor: e.target.value,
                      }))
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                </label>
                <label className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-slate-700">
                    Metin Rengi
                  </span>
                  <input
                    type="color"
                    value={theme.textColor}
                    onChange={(e) =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        textColor: e.target.value,
                      }))
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                </label>
              </div>
            </section>

            {/* Structural Layout Skeletons */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900">
                Sayfa Mizanpajı (6 İskelet)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {layoutOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() =>
                      onChangeTheme((prev) => ({ ...prev, layout: opt.id }))
                    }
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      theme.layout === opt.id
                        ? 'border-blue-600 bg-blue-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">
                      {opt.label}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {opt.desc}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Font Pairings */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900">
                Yazı Tipi Eşleşmesi (8 Tipografi Seti)
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {FONT_PAIRINGS.map((fp) => (
                  <button
                    key={fp.id}
                    onClick={() =>
                      onChangeTheme((prev) => ({ ...prev, fontPairing: fp.id }))
                    }
                    className={`p-3 rounded-xl border flex items-center justify-between text-left transition-colors ${
                      theme.fontPairing === fp.id
                        ? 'border-blue-600 bg-blue-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div
                        className="text-xs font-bold text-slate-900"
                        style={{ fontFamily: fp.headingFont }}
                      >
                        {fp.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {fp.subtitle}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      Aa Bb
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Typography & Spacing Sliders */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900">
                  Boyut, Satır Aralığı ve Sayfa Boşluğu
                </h3>
                {onAutoBalanceLayout && (
                  <button
                    type="button"
                    onClick={onAutoBalanceLayout}
                    title="CV içeriğini sayfalara daha homojen dağıtmak için satır arası boşlukları ve yazı boyutunu hafifçe optimize et"
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/80 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <AlignVerticalSpaceAround className="w-3.5 h-3.5" />
                    <span>Sayfa Düzenini Otomatik Dengele</span>
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Yazı Boyutu Ölçeği</span>
                  <span className="font-mono font-semibold tabular-nums">
                    %{Math.round(theme.fontSizeScale * 100)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.85}
                  max={1.15}
                  step={0.02}
                  value={theme.fontSizeScale}
                  onChange={(e) =>
                    onChangeTheme((prev) => ({
                      ...prev,
                      fontSizeScale: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full accent-blue-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Satır Aralığı</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {theme.lineHeightScale.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1.25}
                  max={1.65}
                  step={0.03}
                  value={theme.lineHeightScale}
                  onChange={(e) =>
                    onChangeTheme((prev) => ({
                      ...prev,
                      lineHeightScale: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full accent-blue-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Sayfa Kenar Boşluğu</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {theme.pagePaddingMm} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={22}
                  step={1}
                  value={theme.pagePaddingMm}
                  onChange={(e) =>
                    onChangeTheme((prev) => ({
                      ...prev,
                      pagePaddingMm: parseInt(e.target.value, 10),
                    }))
                  }
                  className="w-full accent-blue-600"
                />
              </div>
            </section>

            {/* Divider, Skill & Language Display Styles */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900">
                Bölüm, Beceri & Dil Gösterim Stilleri
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Başlık Altı Ayraç
                  </label>
                  <select
                    value={theme.dividerStyle}
                    onChange={(e) =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        dividerStyle: e.target.value as CVTheme['dividerStyle'],
                      }))
                    }
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="line">İnce Çizgi</option>
                    <option value="thick">Kalın Vurgu Çizgisi</option>
                    <option value="boxed">Renkli Kutu Başlık</option>
                    <option value="dotted">Noktalı Ayraç</option>
                    <option value="subtle">Çizgisiz Minimal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Beceri Gösterim Stili
                  </label>
                  <select
                    value={theme.skillDisplayStyle}
                    onChange={(e) =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        skillDisplayStyle: e.target
                          .value as CVTheme['skillDisplayStyle'],
                      }))
                    }
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="structured-tags">Vurgulu Bloklar</option>
                    <option value="inline-dots">Noktalı Satır İçi (ATS)</option>
                    <option value="clean-list">Maddeli Liste</option>
                    <option value="grid-bars">Yetkinlik Çubukları</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Yabancı Dil Seviye Çubuğu
                  </label>
                  <select
                    value={theme.languageDisplayStyle || 'bar'}
                    onChange={(e) =>
                      onChangeTheme((prev) => ({
                        ...prev,
                        languageDisplayStyle: e.target
                          .value as CVTheme['languageDisplayStyle'],
                      }))
                    }
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="bar">Doluluk Çubuğu</option>
                    <option value="dots">5 Kademeli Nokta</option>
                    <option value="text">Sadece Seviye Metni</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 5. QR Kodlu Dijital Portfolyo / LinkedIn / GitHub Bloğu */}
            <section className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-blue-600" />
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">
                      QR Kodlu Dijital Portfolyo Bloğu
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      LinkedIn, GitHub veya portfolyo linkinizi CV&apos;ye taranabilir QR kod olarak ekleyin
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChangeTheme((prev) => {
                      const current = prev.qrCode || {
                        enabled: false,
                        url:
                          data.personal.linkedin ||
                          data.personal.github ||
                          data.personal.website ||
                          'https://linkedin.com/in/',
                        label: 'Dijital Portfolyo',
                        position: 'footer-corner' as const,
                        sizePx: 64,
                      };
                      return {
                        ...prev,
                        qrCode: {
                          ...current,
                          enabled: !current.enabled,
                          url:
                            current.url ||
                            data.personal.linkedin ||
                            data.personal.github ||
                            data.personal.website ||
                            'https://linkedin.com/in/',
                        },
                      };
                    })
                  }
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    theme.qrCode?.enabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  {theme.qrCode?.enabled ? 'Açık' : 'Kapalı'}
                </button>
              </div>

              {theme.qrCode?.enabled && (
                <div className="space-y-2.5 pt-2 border-t border-slate-200">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-600">
                        QR Hedef Bağlantısı (URL)
                      </label>
                      <div className="flex items-center gap-1">
                        {data.personal.linkedin && (
                          <button
                            type="button"
                            onClick={() =>
                              onChangeTheme((prev) => ({
                                ...prev,
                                qrCode: {
                                  ...(prev.qrCode || {
                                    enabled: true,
                                    label: 'LinkedIn',
                                    position: 'footer-corner',
                                    sizePx: 64,
                                  }),
                                  url: data.personal.linkedin,
                                  label: 'LinkedIn',
                                },
                              }))
                            }
                            className="px-1.5 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-700 rounded hover:bg-blue-100"
                          >
                            LinkedIn
                          </button>
                        )}
                        {data.personal.github && (
                          <button
                            type="button"
                            onClick={() =>
                              onChangeTheme((prev) => ({
                                ...prev,
                                qrCode: {
                                  ...(prev.qrCode || {
                                    enabled: true,
                                    label: 'GitHub',
                                    position: 'footer-corner',
                                    sizePx: 64,
                                  }),
                                  url: data.personal.github,
                                  label: 'GitHub',
                                },
                              }))
                            }
                            className="px-1.5 py-0.5 text-[10px] font-semibold bg-slate-200 text-slate-800 rounded hover:bg-slate-300"
                          >
                            GitHub
                          </button>
                        )}
                        {data.personal.website && (
                          <button
                            type="button"
                            onClick={() =>
                              onChangeTheme((prev) => ({
                                ...prev,
                                qrCode: {
                                  ...(prev.qrCode || {
                                    enabled: true,
                                    label: 'Portfolyo',
                                    position: 'footer-corner',
                                    sizePx: 64,
                                  }),
                                  url: data.personal.website,
                                  label: 'Portfolyo',
                                },
                              }))
                            }
                            className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 rounded hover:bg-emerald-100"
                          >
                            Web
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      type="text"
                      value={theme.qrCode.url}
                      onChange={(e) =>
                        onChangeTheme((prev) => ({
                          ...prev,
                          qrCode: {
                            ...(prev.qrCode || {
                              enabled: true,
                              label: 'Dijital Portfolyo',
                              position: 'footer-corner',
                              sizePx: 64,
                            }),
                            url: e.target.value,
                          },
                        }))
                      }
                      placeholder="https://linkedin.com/in/kullanici"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        QR Alt Etiketi
                      </label>
                      <input
                        type="text"
                        value={theme.qrCode.label}
                        onChange={(e) =>
                          onChangeTheme((prev) => ({
                            ...prev,
                            qrCode: {
                              ...(prev.qrCode || {
                                enabled: true,
                                url: '',
                                position: 'footer-corner',
                                sizePx: 64,
                              }),
                              label: e.target.value,
                            },
                          }))
                        }
                        placeholder="Portfolyom / LinkedIn"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Sayfa Konumu
                      </label>
                      <select
                        value={theme.qrCode.position}
                        onChange={(e) =>
                          onChangeTheme((prev) => ({
                            ...prev,
                            qrCode: {
                              ...(prev.qrCode || {
                                enabled: true,
                                url: '',
                                label: 'Portfolyo',
                                sizePx: 64,
                              }),
                              position: e.target.value as
                                | 'header-right'
                                | 'sidebar-bottom'
                                | 'footer-corner',
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="header-right">Üst Başlık Sağ Köşe</option>
                        <option value="sidebar-bottom">Yan Panel Altı</option>
                        <option value="footer-corner">Sayfa Alt Sağ Köşe</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                      <span>QR Kod Boyutu</span>
                      <span className="font-mono font-semibold">
                        {theme.qrCode.sizePx || 64} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={48}
                      max={92}
                      step={2}
                      value={theme.qrCode.sizePx || 64}
                      onChange={(e) =>
                        onChangeTheme((prev) => ({
                          ...prev,
                          qrCode: {
                            ...(prev.qrCode || {
                              enabled: true,
                              url: '',
                              label: 'Portfolyo',
                              position: 'footer-corner',
                            }),
                            sizePx: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: AI MOCK INTERVIEW SIMULATOR & UNLIMITED AI CAREER COACH */}
        {activeTab === 'coach' && (
          <div className="space-y-6">
            {/* 0. KARİYER GELİŞİM HARİTASI & EKSİK BECERİ GÖRSELLEŞTİRMESİ LAUNCH CARD */}
            {onOpenCareerRoadmap && (
              <section className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-400/40 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-300 text-[10px] font-bold">
                      <Target className="w-3 h-3" />
                      İş Hedefi vs. Mevcut CV Karşılaştırması
                    </div>
                    <h3 className="text-xs font-extrabold text-white">
                      Kariyer Gelişim Haritası & Eksik Beceri Analizi
                    </h3>
                    <p className="text-[11px] text-indigo-200 leading-relaxed">
                      Hedeflediğiniz iş pozisyonu ile mevcut CV’nizi karşılaştırır; eksik kalan becerileri tamamlamanız için 3 aşamalı görsel yol haritası, online kurs, sertifika ve etkinlik önerileri sunar.
                    </p>
                  </div>
                </div>
                <button
                  onClick={onOpenCareerRoadmap}
                  className="w-full py-2 px-3 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Görsel Kariyer Gelişim Haritasını Aç
                </button>
              </section>
            )}

            {/* 0.5. İLAN EŞLEŞTİRME & ATS ANAHTAR KELİME OPTİMİZASYONU LAUNCH CARD */}
            {onOpenJobMatcher && (
              <section className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-950 via-slate-900 to-emerald-950 text-white border border-emerald-400/40 shadow-xs space-y-2.5">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/40 text-emerald-300 text-[10px] font-bold">
                    <Wand2 className="w-3 h-3" />
                    İlan Metnine Göre Tek Tıkla CV Optimizasyonu
                  </div>
                  <h3 className="text-xs font-extrabold text-white">
                    AI İş İlanı Eşleştirme & ATS Anahtar Kelime Modülü
                  </h3>
                  <p className="text-[11px] text-blue-100 leading-relaxed">
                    Başvurmak istediğiniz iş ilanının metnini yapıştırın; yapay zeka ilandaki kritik anahtar kelimeleri tespit edip mevcut CV ünvanınızı, profil özetinizi ve becerilerinizi ilana göre optimize etsin.
                  </p>
                </div>
                <button
                  onClick={onOpenJobMatcher}
                  className="w-full py-2 px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  İş İlanı Yapıştır & CV’mi Optimize Et
                </button>
              </section>
            )}

            {/* 0.6. MÜLAKAT HAZIRLIK (5 ZORLU SORU & CEVAPLAMA İPUÇLARI) LAUNCH CARD */}
            {onOpenInterviewPrep && (
              <section className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-950 via-rose-950 to-slate-900 text-white border border-rose-400/40 shadow-xs space-y-2.5">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-400/20 border border-rose-300/40 text-rose-200 text-[10px] font-bold">
                    <Target className="w-3 h-3" />
                    CV + İş İlanı Bazlı 5 Zorlu Soru
                  </div>
                  <h3 className="text-xs font-extrabold text-white">
                    Mülakat Hazırlık — 5 Zorlu Soru & Cevaplama İpuçları
                  </h3>
                  <p className="text-[11px] text-rose-100 leading-relaxed">
                    CV&apos;nizi hedeflediğiniz iş ilanıyla çapraz analiz ederek 5 zorlu mülakat sorusu, STAR cevaplama taktikleri, kaçınılacak tuzaklar ve örnek cevap taslakları üretir.
                  </p>
                </div>
                <button
                  onClick={onOpenInterviewPrep}
                  className="w-full py-2 px-3 bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Mülakat Hazırlık Modülünü Aç
                </button>
              </section>
            )}

            {/* 0.7. HIZLI KARİYER PAKETİ ARAÇLARI (Sektörel Analiz, Ön Yazı, ATS Radarı, PDF/Word İçe Aktar, Kanban) */}
            {(onOpenSectorAnalysis ||
              onOpenCoverLetter ||
              onOpenATSRadar ||
              onOpenImportCV ||
              onOpenKanban) && (
              <section className="grid grid-cols-2 gap-2">
                {onOpenSectorAnalysis && (
                  <button
                    type="button"
                    onClick={onOpenSectorAnalysis}
                    className="col-span-2 p-3 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/50 border border-cyan-200 dark:border-cyan-800/70 text-left space-y-1 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-cyan-800 dark:text-cyan-300 font-bold text-xs">
                      <span className="flex items-center gap-1.5">
                        <Radar className="w-3.5 h-3.5" />
                        Sektörel Yetkinlik Analizi (Radar Grafiği)
                      </span>
                      <span className="text-[10px] font-medium text-cyan-700 dark:text-cyan-400">
                        CV vs Piyasa
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-600 dark:text-zinc-400 leading-snug">
                      6 eksenli radar grafiğiyle CV yetkinliklerinizi güncel piyasa trendleriyle kıyaslayın ve eksik becerileri simüle edin
                    </p>
                  </button>
                )}
                {onOpenCoverLetter && (
                  <button
                    type="button"
                    onClick={onOpenCoverLetter}
                    className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-left space-y-1 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-blue-700 font-bold text-xs">
                      <Mail className="w-3.5 h-3.5" />
                      Ön Yazı &amp; E-posta
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-snug">
                      A4 PDF Cover Letter + İK e-postası + LinkedIn DM üret
                    </p>
                  </button>
                )}
                {onOpenATSRadar && (
                  <button
                    type="button"
                    onClick={onOpenATSRadar}
                    className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left space-y-1 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-1 text-emerald-700 font-bold text-xs">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        ATS Radarı
                      </span>
                      {typeof atsScore === 'number' && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                          {atsScore}/100
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-snug">
                      Pasif fiil, metrik &amp; hata taraması + tek tıkla düzelt
                    </p>
                  </button>
                )}
                {onOpenImportCV && (
                  <button
                    type="button"
                    onClick={onOpenImportCV}
                    className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left space-y-1 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs">
                      <FileUp className="w-3.5 h-3.5" />
                      PDF / Word CV Yükle
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-snug">
                      Eski CV&apos;ni AI ile okuyup 106 şablondan birine aktar
                    </p>
                  </button>
                )}
                {onOpenKanban && (
                  <button
                    type="button"
                    onClick={onOpenKanban}
                    className="p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-left space-y-1 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-indigo-700 font-bold text-xs">
                      <Briefcase className="w-3.5 h-3.5" />
                      Başvuru Panosu
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-snug">
                      Kanban panosuyla iş/staj ve mülakatlarını takip et
                    </p>
                  </button>
                )}
                {onOpenHRTemplates && (
                  <button
                    type="button"
                    onClick={onOpenHRTemplates}
                    className="col-span-2 p-3 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-left space-y-1 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-teal-800 font-bold text-xs">
                      <Send className="w-3.5 h-3.5" />
                      İK Mail &amp; LinkedIn Taslakları (5 Senaryo)
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-snug">
                      Teşekkür, erteleme, LinkedIn bağlantısı, ret cevabı ve takip mailleri — CV&apos;nden otomatik kişiselleştirilir
                    </p>
                  </button>
                )}
              </section>
            )}

            {/* 1. SEKTÖREL AI MÜLAKAT SİMÜLASYONU & CEVAP ANALİZİ */}
            <section className="rounded-2xl border-2 border-indigo-200 bg-white overflow-hidden flex flex-col shadow-xs">
              <div className="p-3.5 bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 text-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center shrink-0">
                      <Briefcase className="w-4 h-4 text-indigo-300" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                        Sektörel AI Mülakat Simülasyonu & Cevap Analizi
                      </h3>
                      <p className="text-[11px] text-indigo-200">
                        İş/staj tecrübelerinize ve kariyer hedefinize göre özel mülakat soruları hazırlar, cevaplarınızı puanlayıp ideal cevabı gösterir
                      </p>
                    </div>
                  </div>
                </div>

                {/* Active CV Experiences & Goal Context Badge */}
                <div className="px-2.5 py-1.5 rounded-lg bg-indigo-950/80 border border-indigo-800/80 flex flex-wrap items-center justify-between gap-1.5 text-[10px] text-indigo-200">
                  <span className="font-semibold flex items-center gap-1">
                    <Target className="w-3 h-3 text-amber-400 shrink-0" />
                    Baz Alınan CV Verisi: {data.experience.length} İş/Staj Tecrübesi, {data.projects.length} Proje
                  </span>
                  {data.experience.length > 0 && (
                    <span className="text-indigo-300 truncate max-w-[200px]">
                      ({data.experience.map((e) => e.company).join(', ')})
                    </span>
                  )}
                </div>

                {/* Sector & Career Goal Controls */}
                <div className="space-y-2 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">
                      Hedef Sektör Seçimi
                    </label>
                    <select
                      value={interviewSector}
                      onChange={(e) => setInterviewSector(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-900/90 text-white border border-indigo-700 rounded-lg focus:outline-none focus:border-indigo-400"
                    >
                      {interviewSectors.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                        Hedef Pozisyon / Kariyer Hedefiniz
                      </label>
                      {data.personal.title &&
                        interviewGoal !== data.personal.title && (
                          <button
                            onClick={() =>
                              setInterviewGoal(data.personal.title)
                            }
                            className="text-[10px] text-amber-300 hover:text-amber-200 underline"
                          >
                            CV Ünvanından Al
                          </button>
                        )}
                    </div>
                    <input
                      type="text"
                      value={interviewGoal}
                      onChange={(e) => setInterviewGoal(e.target.value)}
                      placeholder="Örn: Doktor, Avukat, Mimar, Öğretmen, Full-Stack Geliştirici, Aşçı..."
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-900/90 text-white border border-indigo-700 rounded-lg focus:outline-none focus:border-indigo-400"
                    />
                    {sectorQuickProfessions.length > 0 && (
                      <div className="mt-1.5 space-y-1">
                        <div className="text-[10px] text-indigo-300/90 font-semibold">
                          Bu sektördeki hızlı meslekler ({sectorQuickProfessions.length}):
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {sectorQuickProfessions.map((preset) => {
                            const isSelected = interviewGoal === preset.label;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => setInterviewGoal(preset.label)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-amber-400 text-slate-950'
                                    : 'bg-slate-800/90 hover:bg-indigo-800 text-indigo-100 border border-indigo-700/70'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Question Focus Selector */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">
                      Mülakat Soru Odağı
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'karma', label: 'Karma (Tecrübe + Sektör)' },
                        {
                          id: 'deneyim_teknik',
                          label: 'İş/Staj & Teknik Derinlik',
                        },
                        {
                          id: 'davranissal_star',
                          label: 'STAR Davranışsal & Kriz',
                        },
                        {
                          id: 'sektorel_vaka',
                          label: 'Sektörel Vaka (Case Study)',
                        },
                      ].map((focusOpt) => (
                        <button
                          key={focusOpt.id}
                          onClick={() =>
                            setInterviewFocus(
                              focusOpt.id as typeof interviewFocus
                            )
                          }
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold text-left transition-colors ${
                            interviewFocus === focusOpt.id
                              ? 'bg-indigo-600 text-white border border-indigo-400'
                              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {focusOpt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Start / New Question Action Bar */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() =>
                      handleGenerateInterviewQuestion(
                        interviewTurns.length === 0
                      )
                    }
                    disabled={interviewLoading}
                    className="flex-1 py-2 px-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    {interviewLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {interviewTurns.length === 0
                      ? 'Tecrübelerime Özel Mülakatı Başlat'
                      : 'Yeni Özel Mülakat Sorusu Sor'}
                  </button>
                  {interviewTurns.length > 0 && (
                    <button
                      onClick={() => handleGenerateInterviewQuestion(true)}
                      disabled={interviewLoading}
                      title="Mülakatı Baştan Başlat"
                      className="py-2 px-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Sıfırla
                    </button>
                  )}
                </div>
              </div>

              {interviewError && (
                <div className="px-3 py-2 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs">
                  {interviewError}
                </div>
              )}

              {/* Interview Conversation & Answer Evaluations */}
              <div className="p-3.5 space-y-3.5 max-h-[460px] overflow-y-auto bg-slate-50">
                {interviewTurns.length === 0 && !interviewLoading && (
                  <div className="p-4 rounded-xl bg-white border border-slate-200 text-center space-y-2">
                    <div className="text-xs font-bold text-slate-800">
                      CV’nizdeki İş/Staj Tecrübelerine Özel Mülakat Simülasyonu
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Yukarıdan hedef sektörünüzü ve pozisyonunuzu seçip{' '}
                      <strong>&ldquo;Tecrübelerime Özel Mülakatı Başlat&rdquo;</strong>{' '}
                      butonuna tıklayın. Yapay zeka CV’nizdeki gerçek şirket, rol ve projelerinize referans vererek mülakat sorusu soracak ve verdiğiniz her cevabı detaylı analiz edecektir.
                    </p>
                  </div>
                )}

                {interviewTurns.map((turn, idx) => (
                  <div key={turn.id} className="space-y-2.5">
                    {turn.role === 'interviewer' ? (
                      <div className="p-3.5 rounded-xl bg-white border border-indigo-200 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                            {turn.questionCategory || 'Sektörel Mülakat Sorusu'}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            Soru #{Math.ceil((idx + 1) / 2)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                          {turn.text}
                        </p>
                        {turn.questionHint && (
                          <div className="p-2.5 rounded-lg bg-amber-50/90 border border-amber-200 text-[11px] text-amber-950 leading-relaxed">
                            <strong className="font-bold text-amber-900">
                              İpucu (STAR Tekniği):
                            </strong>{' '}
                            {turn.questionHint}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {/* Candidate's Submitted Answer */}
                        <div className="p-3 rounded-xl bg-indigo-600 text-white ml-5 text-xs leading-relaxed">
                          <div className="text-[10px] font-bold text-indigo-200 mb-1">
                            Sizin Cevabınız:
                          </div>
                          <p className="whitespace-pre-line">{turn.text}</p>
                        </div>

                        {/* Detailed AI Answer Analysis Card */}
                        {turn.evaluation && (
                          <div className="p-3.5 rounded-xl bg-white border-2 border-emerald-200 shadow-xs space-y-3">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  AI Cevap Analizi & Sektörel Değerlendirme
                                </div>
                                <div className="text-xs font-extrabold text-slate-900">
                                  {turn.evaluation.verdictLabel}
                                </div>
                              </div>
                              <div
                                className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                                  turn.evaluation.score >= 75
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : turn.evaluation.score >= 50
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {turn.evaluation.score} / 100
                              </div>
                            </div>

                            {/* Strengths */}
                            {turn.evaluation.strengths.length > 0 && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  Cevabınızdaki Güçlü Yönler
                                </div>
                                <ul className="space-y-1 pl-4 list-disc text-[11px] text-slate-700">
                                  {turn.evaluation.strengths.map((s, sIdx) => (
                                    <li key={sIdx}>{s}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Missing / Improvements */}
                            {turn.evaluation.improvements.length > 0 && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold text-amber-800">
                                  Geliştirilmesi Gereken / Eksik Kalan Noktalar
                                </div>
                                <ul className="space-y-1 pl-4 list-disc text-[11px] text-slate-700">
                                  {turn.evaluation.improvements.map(
                                    (imp, iIdx) => (
                                      <li key={iIdx}>{imp}</li>
                                    )
                                  )}
                                </ul>
                              </div>
                            )}

                            {/* Ideal Model Answer Based on Candidate's CV */}
                            {turn.evaluation.idealAnswerExample && (
                              <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 space-y-1">
                                <div className="text-[11px] font-extrabold text-emerald-950">
                                  CV Tecrübelerinize Göre Örnek İdeal Cevap (STAR Formatı):
                                </div>
                                <p className="text-[11px] text-emerald-900 leading-relaxed whitespace-pre-line">
                                  {turn.evaluation.idealAnswerExample}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {interviewLoading && (
                  <div className="p-3 rounded-xl bg-white border border-indigo-100 text-xs text-indigo-700 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-600 shrink-0" />
                    <span>
                      Yapay zeka mülakat uzmanınız CV tecrübelerinizi ve cevabınızı analiz ediyor...
                    </span>
                  </div>
                )}
              </div>

              {/* Candidate Answer Input Area */}
              <div className="p-3 bg-white border-t border-slate-200 space-y-2">
                <textarea
                  rows={3}
                  value={interviewAnswerInput}
                  onChange={(e) => setInterviewAnswerInput(e.target.value)}
                  disabled={interviewLoading}
                  placeholder={
                    interviewTurns.length === 0
                      ? 'Önce yukarıdan "Tecrübelerime Özel Mülakatı Başlat" butonuna tıklayın...'
                      : 'Mülakat sorusuna cevabınızı buraya yazın (Yaptığınız işi, kullandığınız yöntemi ve elde ettiğiniz sonucu anlatın)...'
                  }
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 focus:bg-white leading-relaxed"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-500">
                    Cevabınız STAR tekniği ve seçilen sektör kriterlerine göre analiz edilir
                  </span>
                  <button
                    onClick={handleEvaluateInterviewAnswer}
                    disabled={
                      interviewLoading ||
                      !interviewAnswerInput.trim() ||
                      interviewTurns.length === 0
                    }
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Cevabı Gönder & Analiz Et
                  </button>
                </div>
              </div>
            </section>

            {/* 2. Voka — Voice & Text AI Career Assistant */}
            <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 overflow-hidden flex flex-col">
              <div className="p-3.5 bg-slate-900 text-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquarePlus className="w-4 h-4 text-orange-400 shrink-0" />
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold tracking-tight truncate">
                        Voka — Sesli &amp; Yazılı Kariyer Asistanı
                      </h3>
                      <p className="text-[11px] text-slate-300">
                        CV oluşturma, objektif İK yorumu, kariyer stratejisi ve sesli sohbet
                      </p>
                    </div>
                  </div>

                  {/* Voice Controls: Auto-Speak Toggle + Active Speech Stop */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {(speakingMsgId || loadingTtsMsgId) && (
                      <button
                        type="button"
                        onClick={stopGarmSpeech}
                        title="Voka’nın sesli yanıtını durdur"
                        className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      >
                        <Square className="w-2.5 h-2.5 fill-current" />
                        Sustur
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const nextVal = !voiceAutoReply;
                        setVoiceAutoReply(nextVal);
                        if (!nextVal) stopGarmSpeech();
                      }}
                      title={
                        voiceAutoReply
                          ? 'Otomatik sesli yanıt açık — kapatmak için tıklayın'
                          : 'Otomatik sesli yanıt kapalı — açmak için tıklayın'
                      }
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        voiceAutoReply
                          ? 'bg-emerald-600/90 hover:bg-emerald-500 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      {voiceAutoReply ? (
                        <Volume2 className="w-3 h-3" />
                      ) : (
                        <VolumeX className="w-3 h-3" />
                      )}
                      {voiceAutoReply ? 'Ses Açık' : 'Ses Kapalı'}
                    </button>
                  </div>
                </div>

                {/* Garm Voice Tone Selector Row */}
                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-300 border-t border-slate-800">
                  <span className="truncate">Ses Karakteri</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {(
                      [
                        { id: 'Fenrir', label: 'Derin' },
                        { id: 'Charon', label: 'Sakin' },
                        { id: 'Kore', label: 'Net' },
                        { id: 'Puck', label: 'Dinamik' },
                      ] as const
                    ).map((tone) => (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => {
                          if (garmVoiceTone !== tone.id) {
                            stopGarmSpeech();
                            setGarmVoiceTone(tone.id);
                          }
                        }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          garmVoiceTone === tone.id
                            ? 'bg-orange-500 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {tone.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Garm Emotional Tone ('Duygusal Ton') Mode Row */}
                <div className="space-y-1.5 pt-1.5 border-t border-slate-800">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                    <span className="font-semibold text-white whitespace-nowrap shrink-0">
                      Duygusal Ton
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {(
                        [
                          { id: 'auto', label: 'Otomatik' },
                          { id: 'soft', label: 'Yumuşak' },
                          { id: 'balanced', label: 'Dengeli' },
                          { id: 'energetic', label: 'Enerjik' },
                        ] as const
                      ).map((modeOpt) => (
                        <button
                          key={modeOpt.id}
                          type="button"
                          onClick={() => {
                            if (emotionalTonePref !== modeOpt.id) {
                              stopGarmSpeech();
                              setEmotionalTonePref(modeOpt.id);
                            }
                          }}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            emotionalTonePref === modeOpt.id
                              ? 'bg-indigo-500 text-white'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {modeOpt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Interview & Roadmap Anxiety Analysis Readout (Clean Unboxed Metadata) */}
                  <div className="text-[10px] text-slate-300 leading-relaxed space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                      <span
                        className={`font-semibold ${
                          emotionalAnalysis.resolvedTone === 'soft'
                            ? 'text-sky-300'
                            : emotionalAnalysis.resolvedTone === 'energetic'
                            ? 'text-emerald-300'
                            : 'text-amber-300'
                        }`}
                      >
                        {emotionalAnalysis.resolvedToneLabel}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span>
                        Mülakat:{' '}
                        {emotionalAnalysis.interviewAvgScore !== null
                          ? `${emotionalAnalysis.interviewAvgScore}/100`
                          : 'Kayıt yok'}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span>Harita Uyumu: %{emotionalAnalysis.roadmapMatchPct}</span>
                      {emotionalAnalysis.roadmapMilestonePct > 0 && (
                        <>
                          <span aria-hidden="true" className="text-slate-500">
                            ·
                          </span>
                          <span>
                            Adım: %{emotionalAnalysis.roadmapMilestonePct}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-slate-400">
                      {emotionalAnalysis.reasonSummary}
                    </p>
                  </div>
                </div>

                {/* 4 Chat Mode Selector Buttons */}
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    onClick={() => setChatMode('cv_helper')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-left transition-colors cursor-pointer ${
                      chatMode === 'cv_helper'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    1. CV Oluşturma Yardımı
                  </button>
                  <button
                    onClick={() => setChatMode('objective_critique')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-left transition-colors cursor-pointer ${
                      chatMode === 'objective_critique'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    2. Objektif CV Yorumu
                  </button>
                  <button
                    onClick={() => setChatMode('career_venting')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-left transition-colors cursor-pointer ${
                      chatMode === 'career_venting'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    3. Kariyer Stratejisi
                  </button>
                  <button
                    onClick={() => setChatMode('live_events')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-left transition-colors cursor-pointer ${
                      chatMode === 'live_events'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    4. Kaydı Açık Etkinlikler
                  </button>
                  <button
                    onClick={() => {
                      setChatMode('trend_compare');
                      setShowTrendVisualPanel(true);
                    }}
                    className={`col-span-2 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      chatMode === 'trend_compare'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      5. Sektörel Trend Karşılaştırma (CV vs Piyasa)
                    </span>
                    <span className="text-[10px] text-slate-300 font-normal">
                      Radar &amp; Sesli Yanıt
                    </span>
                  </button>
                </div>
              </div>

              {/* Career-Focused & Ethical AI Notice */}
              <div className="px-3 py-2 bg-blue-50/80 dark:bg-zinc-900 border-b border-blue-100 dark:border-zinc-800 text-[11px] text-slate-700 dark:text-zinc-300">
                <strong className="text-slate-900 dark:text-zinc-100">Voka · Kariyer Odaklı &amp; Etik Asistan:</strong>{' '}
                CV, staj, iş başvurusu, mülakat ve kariyer yolculuğunuzda yazılı veya sesli olarak etik ilkeler çerçevesinde yanınızdayız.
              </div>

              {/* Quick Prompt Starters */}
              <div className="p-2.5 bg-slate-100 dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap gap-1.5">
                <button
                  onClick={() =>
                    handleSendChatMessage(
                      'İşimle ilgili hangi yetkinlikler şu an piyasada en çok aranıyor?',
                      'trend_compare',
                      true
                    )
                  }
                  className="px-2.5 py-1 bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 text-white border border-slate-900 dark:border-blue-500 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <TrendingUp className="w-3 h-3 text-emerald-300" />
                  Sektörel Trend Karşılaştır (Sesli)
                </button>
                <button
                  onClick={() =>
                    handleSendChatMessage(
                      'Mevcut CV’mi bir İK uzmanı gözüyle tamamen objektif ve gerçekçi şekilde eleştirir misin? Eksiklerim ve klişe kalan yerler neler?',
                      'objective_critique'
                    )
                  }
                  className="px-2.5 py-1 bg-white dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 rounded-lg text-[11px] font-medium cursor-pointer"
                >
                  Objektif CV Yorumu Yap
                </button>
                <button
                  onClick={() =>
                    handleSendChatMessage(
                      'Bölümüme ve hedefime uygun şu anda kaydı açık olan bootcamp, hackathon ve kariyer etkinliklerinin linklerini gönderir misin?',
                      'live_events'
                    )
                  }
                  className="px-2.5 py-1 bg-white dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 rounded-lg text-[11px] font-medium cursor-pointer"
                >
                  Kaydı Açık Etkinlik Linkleri Gönder
                </button>
                <button
                  onClick={() =>
                    handleSendChatMessage(
                      'Mevcut CV’me göre staj ve ilk iş başvurularında rekabet gücümü artırmak için somut bir kariyer stratejisi ve başvuru planı oluşturur musun?',
                      'career_venting'
                    )
                  }
                  className="px-2.5 py-1 bg-white dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 rounded-lg text-[11px] font-medium cursor-pointer"
                >
                  Kariyer Stratejisi & Planı
                </button>
                <button
                  onClick={() =>
                    handleSendChatMessage(
                      'Deneyimim az, bu CV ile ilk staj başvurusu için güçlü bir Hakkımda özeti yazar mısın?',
                      'cv_helper'
                    )
                  }
                  className="px-2.5 py-1 bg-white dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 rounded-lg text-[11px] font-medium cursor-pointer"
                >
                  Staj Özeti Yazdır
                </button>
                <button
                  onClick={() => {
                    const latest = qaHistory[0];
                    const recallPrompt = latest
                      ? `Daha önce "${latest.topic}" konusunda ("${latest.question.slice(0, 75)}") ne konuşmuştuk? Temel önerilerini hatırlatıp güncel CV'me göre sıradaki adımı söyler misin?`
                      : 'Daha önce bu konuda ne konuşmuştuk? Önceki stratejik kariyer konuşmalarımızı hatırlatır mısın?';
                    void handleSendChatMessage(
                      recallPrompt,
                      latest?.mode || 'career_venting'
                    );
                  }}
                  className="px-2.5 py-1 bg-white dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-zinc-800 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/70 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <History className="w-3 h-3" />
                  Daha Önce Ne Konuşmuştuk?
                </button>
              </div>

              {/* Interactive Sectoral Trend Comparison Panel (Radar Chart + Missing Skills Table) */}
              <div
                ref={trendPanelRef}
                className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60"
              >
                <button
                  type="button"
                  onClick={() => setShowTrendVisualPanel((prev) => !prev)}
                  className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 dark:hover:bg-zinc-900/70 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-zinc-100 min-w-0">
                    <Radar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="truncate">
                      Sektörel Trend Karşılaştırma (Radar &amp; Eksik Beceriler)
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-zinc-400 shrink-0">
                    {latestTrendComparison ? 'Canlı Veri' : 'Anlık CV'}
                    {showTrendVisualPanel ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
                {showTrendVisualPanel && (
                  <div className="px-2.5 pb-2.5">
                    <GarmSectorTrendPanel
                      cvData={data}
                      latestTrendComparison={latestTrendComparison}
                      isAnalyzing={chatLoading && chatMode === 'trend_compare'}
                      isSpeaking={speakingMsgId === 'sector-trend-panel-audio'}
                      isLoadingTts={loadingTtsMsgId === 'sector-trend-panel-audio'}
                      activeEmotionalTone={emotionalAnalysis.resolvedTone}
                      onRunLiveComparison={(targetRoleLabel) => {
                        void handleSendChatMessage(
                          `${targetRoleLabel} pozisyonu için işimle ilgili hangi yetkinlikler şu an piyasada en çok aranıyor? CV'mdeki yetkinliklerle ve hedef pozisyon gereksinimleriyle kıyasla.`,
                          'trend_compare',
                          true
                        );
                      }}
                      onSpeakSummary={(summaryText) => {
                        void speakGarmMessage(
                          'sector-trend-panel-audio',
                          summaryText,
                          emotionalAnalysis.resolvedTone
                        );
                      }}
                      onStopSpeaking={stopGarmSpeech}
                      onAddSkillToCV={(skillName) =>
                        applyChatSuggestion({
                          type: 'skills',
                          label: skillName,
                          content: skillName,
                        })
                      }
                    />
                  </div>
                )}
              </div>

              {/* Strategic Career Q&A History Panel (Recall & Memory) */}
              <div className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60">
                <button
                  type="button"
                  onClick={() => setShowQAHistoryPanel((prev) => !prev)}
                  className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 dark:hover:bg-zinc-900/70 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-zinc-100 min-w-0">
                    <History className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span className="truncate">
                      Soru &amp; Cevap Geçmişi (Stratejik Kariyer Hafızası)
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-zinc-400 shrink-0 font-mono tabular-nums">
                    {qaHistory.length} kayıt
                    {showQAHistoryPanel ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
                {showQAHistoryPanel && (
                  <div className="px-2.5 pb-2.5">
                    <GarmQAHistoryPanel
                      items={qaHistory}
                      speakingMsgId={speakingMsgId}
                      loadingTtsMsgId={loadingTtsMsgId}
                      isChatLoading={chatLoading}
                      onRecallItem={(item) => {
                        void handleSendChatMessage(
                          `Daha önce "${item.topic}" konusunda "${item.question}" diye sormuştum; bu konuda ne konuşmuştuk? Özetleyip güncel CV'me göre sıradaki adımı hatırlatır mısın?`,
                          item.mode
                        );
                      }}
                      onRecallTopicQuery={(topicQuery) => {
                        const prompt = topicQuery
                          ? `Daha önce "${topicQuery}" konusunda ne konuşmuştuk? Geçmiş önerilerimizi hatırlatır mısın?`
                          : 'Daha önce bu konuda ne konuşmuştuk? Geçmiş stratejik kariyer sorularımızı ve temel önerilerini özetler misin?';
                        void handleSendChatMessage(prompt, 'career_venting');
                      }}
                      onTogglePin={(id) =>
                        setQaHistory((prev) =>
                          prev.map((item) =>
                            item.id === id
                              ? { ...item, pinned: !item.pinned }
                              : item
                          )
                        )
                      }
                      onDeleteItem={(id) =>
                        setQaHistory((prev) =>
                          prev.filter((item) => item.id !== id)
                        )
                      }
                      onClearAll={() => setQaHistory([])}
                      onSpeakAnswer={(ttsId, answerText) =>
                        void speakGarmMessage(
                          ttsId,
                          answerText,
                          emotionalAnalysis.resolvedTone
                        )
                      }
                    />
                  </div>
                )}
              </div>

              {/* Messages Container */}
              <div className="p-3.5 space-y-3 max-h-96 overflow-y-auto bg-white dark:bg-zinc-900">
                {chatMessages.map((msg) => {
                  const isThisSpeaking = speakingMsgId === msg.id;
                  const isThisLoadingTts = loadingTtsMsgId === msg.id;
                  return (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-xl text-xs leading-relaxed space-y-2.5 ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white ml-6'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 mr-2'
                      }`}
                    >
                      {msg.role === 'assistant' && (() => {
                        const toneMeta =
                          TONE_INDICATOR_META[emotionalAnalysis.resolvedTone];
                        return (
                          <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-200/70 dark:border-zinc-700/70">
                            <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                              Voka
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                title={`Aktif ses tonu: ${emotionalAnalysis.resolvedToneLabel} — ${emotionalAnalysis.reasonSummary}`}
                                className={`inline-flex items-center gap-1 text-[10px] font-semibold ${toneMeta.textClass}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="inline-flex items-end gap-[1.5px] h-3"
                                >
                                  {toneMeta.barHeights.map((hClass, bIdx) => (
                                    <span
                                      key={bIdx}
                                      className={`w-[2px] rounded-full ${toneMeta.barClass} ${hClass} ${
                                        isThisSpeaking ? 'animate-pulse' : ''
                                      }`}
                                    />
                                  ))}
                                </span>
                                <span>{toneMeta.shortLabel}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => speakGarmMessage(msg.id, msg.text)}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  isThisSpeaking
                                    ? 'bg-rose-600 text-white hover:bg-rose-500'
                                    : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 hover:border-blue-500'
                                }`}
                              >
                                {isThisLoadingTts ? (
                                  <>
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    Ses hazırlanıyor...
                                  </>
                                ) : isThisSpeaking ? (
                                  <>
                                    <Square className="w-2.5 h-2.5 fill-current" />
                                    Durdur
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3 h-3" />
                                    Dinle
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      <p className="whitespace-pre-line">{msg.text}</p>

                      {/* Sectoral Trend Comparison Card (CV vs Live Market Demand) */}
                      {msg.trendComparison && (
                        <div className="pt-2.5 border-t border-slate-200 dark:border-zinc-700 space-y-2.5">
                          <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900 dark:text-zinc-100">
                                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                  <span className="truncate">
                                    Sektörel Trend: {msg.trendComparison.sectorTitle}
                                  </span>
                                </div>
                                {msg.trendComparison.summary && (
                                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 mt-0.5 leading-snug">
                                    {msg.trendComparison.summary}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-col items-end gap-1 shrink-0 tabular-nums">
                                <div className="text-right">
                                  <div className="text-xs font-extrabold text-slate-900 dark:text-zinc-100">
                                    %{msg.trendComparison.marketMatchPercent}
                                  </div>
                                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                                    Piyasa Uyumu
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowTrendVisualPanel(true);
                                    trendPanelRef.current?.scrollIntoView({
                                      behavior: 'smooth',
                                      block: 'nearest',
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                >
                                  <Radar className="w-3 h-3" />
                                  Radar &amp; Tablo
                                </button>
                              </div>
                            </div>

                            {/* Alignment Progress Bar */}
                            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  msg.trendComparison.marketMatchPercent >= 70
                                    ? 'bg-emerald-500'
                                    : msg.trendComparison.marketMatchPercent >= 45
                                    ? 'bg-amber-500'
                                    : 'bg-blue-600'
                                }`}
                                style={{
                                  width: `${Math.max(
                                    6,
                                    Math.min(100, msg.trendComparison.marketMatchPercent)
                                  )}%`,
                                }}
                              />
                            </div>

                            {/* Market Skill Demand Comparison List */}
                            {msg.trendComparison.trendingSkills.length > 0 && (
                              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                                {msg.trendComparison.trendingSkills.map(
                                  (item, tIdx) => (
                                    <div
                                      key={`${item.skill}-${tIdx}`}
                                      className="py-2 first:pt-1 last:pb-0 space-y-1"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                          <span
                                            aria-hidden="true"
                                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                              item.inUserCV
                                                ? 'bg-emerald-500'
                                                : 'bg-amber-500'
                                            }`}
                                          />
                                          <span className="text-[11px] font-semibold text-slate-800 dark:text-zinc-100 truncate">
                                            {item.skill}
                                          </span>
                                          <span className="text-[10px] text-slate-400 dark:text-zinc-500 shrink-0">
                                            · {item.demandLevel}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                                          <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
                                            {item.demandScore}/100
                                          </span>
                                          {item.inUserCV ? (
                                            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                                              CV’de Var
                                            </span>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                applyChatSuggestion({
                                                  type: 'skills',
                                                  label: item.skill,
                                                  content: item.skill,
                                                })
                                              }
                                              className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-600 hover:text-white text-blue-700 dark:text-blue-300 text-[10px] font-semibold transition-colors cursor-pointer"
                                            >
                                              + Ekle
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                      <div className="h-1 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                                        <div
                                          className={`h-full rounded-full ${
                                            item.inUserCV
                                              ? 'bg-emerald-500/80'
                                              : 'bg-amber-500/80'
                                          }`}
                                          style={{
                                            width: `${Math.min(
                                              100,
                                              Math.max(10, item.demandScore)
                                            )}%`,
                                          }}
                                        />
                                      </div>
                                      {item.marketNote && (
                                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-snug">
                                          {item.marketNote}
                                        </p>
                                      )}
                                    </div>
                                  )
                                )}
                              </div>
                            )}

                            {/* Grounded Web Sources (when available) */}
                            {msg.trendComparison.sources &&
                              msg.trendComparison.sources.length > 0 && (
                                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 dark:text-zinc-400">
                                  <span className="font-semibold text-slate-600 dark:text-zinc-300">
                                    Piyasa Kaynakları:
                                  </span>
                                  {msg.trendComparison.sources.map((src, sIdx) => {
                                    const safeHref = sanitizeExternalUrl(src.url);
                                    if (!safeHref) return null;
                                    return (
                                      <a
                                        key={sIdx}
                                        href={safeHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5 max-w-[180px] truncate"
                                      >
                                        <span className="truncate">{src.title}</span>
                                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                      </a>
                                    );
                                  })}
                                </div>
                              )}
                          </div>
                        </div>
                      )}

                      {msg.suggestedAction && (
                        <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-700 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                            Önerilen CV Metni Hazır
                          </span>
                          <button
                            onClick={() =>
                              applyChatSuggestion(msg.suggestedAction!)
                            }
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold rounded-lg cursor-pointer"
                          >
                            {msg.suggestedAction.label}
                          </button>
                        </div>
                      )}

                      {/* Open Registration Career Event Links inside Chat */}
                      {msg.events && msg.events.length > 0 && (
                        <div className="pt-2.5 border-t border-slate-200 dark:border-zinc-700 space-y-2">
                          <div className="text-[11px] font-bold text-slate-900 dark:text-zinc-100 flex items-center justify-between">
                            <span>Kaydı Açık Etkinlik &amp; Başvuru Linkleri</span>
                            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                              Kayıt Açık
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {msg.events.map((ev, eIdx) => {
                              const safeEventUrl = sanitizeExternalUrl(ev.url);
                              if (!safeEventUrl) return null;
                              return (
                              <a
                                key={eIdx}
                                href={safeEventUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-blue-500 transition-colors group"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-[11px] font-bold text-blue-700 dark:text-blue-400 group-hover:underline">
                                    {ev.title}
                                  </span>
                                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5" />
                                </div>
                                <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 mt-0.5">
                                  {ev.organizer} · {ev.category} ·{' '}
                                  <span className="text-emerald-600 dark:text-emerald-400">
                                    {ev.status}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-zinc-300 mt-1 line-clamp-2">
                                  {ev.description}
                                </p>
                              </a>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {isTranscribing && (
                  <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 text-xs flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
                    Voka sesinizi metne dönüştürüyor...
                  </div>
                )}
                {chatLoading && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-xs flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    Voka yanıtınızı ve kariyer önerilerini hazırlıyor...
                  </div>
                )}
                <div ref={chatMessagesEndRef} />
              </div>

              {/* Voice Error Banner (Dismissible) */}
              {voiceError && (
                <div className="px-3 py-2 bg-rose-50 dark:bg-rose-950/60 border-t border-rose-200 dark:border-rose-900 text-[11px] text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
                  <span>{voiceError}</span>
                  <button
                    type="button"
                    onClick={() => setVoiceError(null)}
                    aria-label="Uyarıyı kapat"
                    className="p-0.5 hover:text-rose-900 dark:hover:text-rose-100 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Live Recording Bar OR Text + Mic Input Row */}
              {isRecording ? (
                <div className="p-2.5 bg-slate-900 text-white border-t border-slate-800 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-xs font-semibold text-rose-400 whitespace-nowrap shrink-0">
                      Voka Dinliyor
                    </span>
                    <span
                      title={`Yanıt ses tonu: ${emotionalAnalysis.resolvedToneLabel}`}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-800 text-[10px] font-semibold text-slate-200 whitespace-nowrap shrink-0"
                    >
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full ${
                          TONE_INDICATOR_META[emotionalAnalysis.resolvedTone].dotClass
                        }`}
                      />
                      {TONE_INDICATOR_META[emotionalAnalysis.resolvedTone].shortLabel}
                    </span>
                    <span className="font-mono text-xs text-slate-200 tabular-nums shrink-0">
                      {formatDurationSeconds(recordingSeconds)}
                    </span>
                    {/* Real-time Audio Input Level Meter */}
                    <div
                      aria-hidden="true"
                      className="flex-1 h-2 rounded-full bg-slate-700 overflow-hidden max-w-[100px]"
                    >
                      <div
                        className="h-full bg-orange-400 rounded-full transition-all duration-75"
                        style={{ width: `${Math.max(8, micLevel)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={cancelVoiceRecording}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      İptal
                    </button>
                    <button
                      type="button"
                      onClick={stopAndSendVoiceRecording}
                      className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Voka’ya Gönder
                    </button>
                  </div>
                </div>
              ) : (() => {
                const toneMeta =
                  TONE_INDICATOR_META[emotionalAnalysis.resolvedTone];
                const cycleToneMode = () => {
                  const order: EmotionalTonePreference[] = [
                    'soft',
                    'balanced',
                    'energetic',
                    'auto',
                  ];
                  const nextIdx =
                    (order.indexOf(emotionalTonePref) + 1) % order.length;
                  stopGarmSpeech();
                  setEmotionalTonePref(order[nextIdx]);
                };
                return (
                <div className="p-2.5 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    disabled={chatLoading || isTranscribing}
                    title={`Voka ile sesli konuş (Aktif ton: ${emotionalAnalysis.resolvedToneLabel})`}
                    aria-label="Voka ile sesli konuş"
                    className="p-2 bg-slate-900 dark:bg-zinc-800 hover:bg-blue-600 dark:hover:bg-blue-600 disabled:opacity-50 text-white rounded-lg flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  {/* Compact Visual Voice Tone Indicator next to Voka's Speak Button */}
                  <button
                    type="button"
                    onClick={cycleToneMode}
                    title={`Voka ses tonu: ${emotionalAnalysis.resolvedToneLabel}${
                      emotionalTonePref === 'auto' ? ' (Otomatik)' : ' (Manuel)'
                    }. Değiştirmek için tıklayın. ${emotionalAnalysis.reasonSummary}`}
                    aria-label={`Voka ses tonu modu: ${toneMeta.shortLabel}`}
                    className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:brightness-95 dark:hover:brightness-110 ${toneMeta.bgClass} ${toneMeta.textClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex items-end gap-[2px] h-3.5"
                    >
                      {toneMeta.barHeights.map((hClass, bIdx) => (
                        <span
                          key={bIdx}
                          className={`w-[2px] rounded-full transition-all ${toneMeta.barClass} ${hClass} ${
                            speakingMsgId ? 'animate-pulse' : ''
                          }`}
                        />
                      ))}
                    </span>
                    <span>{toneMeta.shortLabel}</span>
                  </button>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendChatMessage();
                    }}
                    placeholder={
                      chatMode === 'trend_compare'
                        ? 'Örn: İşimle ilgili hangi yetkinlikler şu an piyasada en çok aranıyor?'
                        : chatMode === 'career_venting'
                        ? 'Voka’ya kariyer stratejisi veya gelecek planını sor...'
                        : chatMode === 'live_events'
                        ? 'Voka’dan hangi alanda kaydı açık etkinlik arıyorsun?'
                        : chatMode === 'objective_critique'
                        ? 'Voka CV’nin hangi bölümünü objektif yorumlasın?'
                        : 'Voka’ya yaz veya mikrofona basıp sesli konuş...'
                    }
                    className="flex-1 px-3 py-2 text-xs bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 border border-slate-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendChatMessage()}
                    disabled={chatLoading || isTranscribing || !chatInput.trim()}
                    className="px-3 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Gönder
                  </button>
                </div>
                );
              })()}
            </section>

            {/* Full CV Objective AI Audit Card */}
            <section className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-orange-400">
                  Objektif İK Gözüyle CV Analizi & Etkinlik Yönlendirmesi
                </span>
              </div>
              <h3 className="text-sm font-bold">
                Oluşturulan CV Hakkında Objektif Yorum & Kariyer Tavsiyesi Al
              </h3>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                CV&apos;nizi boş övgüler olmadan gerçek bir işe alım uzmanı gözüyle puanlar, eksikleri söyler ve alanınıza uygun kaydı açık etkinlik linklerini listeler.
              </p>
              <button
                onClick={runFullCareerCoach}
                disabled={coachLoading}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                {coachLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Objektif CV Yorumu Hazırlanıyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Objektif CV Yorumu ve Etkinlik Linklerini Getir
                  </>
                )}
              </button>
            </section>

            {coachError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {coachError}
              </div>
            )}

            {coachReview && (
              <section className="space-y-4">
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-blue-700">
                      Objektif İK Değerlendirmesi
                    </span>
                    {typeof coachReview.objectiveScore === 'number' && (
                      <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono text-xs font-bold">
                        İK Puanı: {coachReview.objectiveScore}/100
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {coachReview.readinessLabel}
                  </div>
                  {coachReview.objectiveVerdict && (
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {coachReview.objectiveVerdict}
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="text-xs font-bold text-emerald-900">
                    Güçlü Yönleriniz
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {coachReview.strengths.map((s, idx) => (
                      <li key={idx}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 space-y-2">
                  <div className="text-xs font-bold text-amber-900">
                    Objektif Eksikler & Geliştirilmesi Gerekenler
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {coachReview.improvements.map((imp, idx) => (
                      <li key={idx}>• {imp}</li>
                    ))}
                  </ul>
                </div>

                {coachReview.actionableSteps &&
                  coachReview.actionableSteps.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-900">
                        Kariyeriniz İçin Hemen Uygulayabileceğiniz Tavsiyeler
                      </div>
                      <ul className="space-y-1 text-xs text-slate-700">
                        {coachReview.actionableSteps.map((step, idx) => (
                          <li key={idx}>
                            {idx + 1}. {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {coachReview.recommendedEvents &&
                  coachReview.recommendedEvents.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Şu Anda Kaydı Açık Etkinlik & Program Linkleri
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          Aktif Başvurular
                        </span>
                      </div>
                      <div className="space-y-2">
                        {coachReview.recommendedEvents.map((ev, idx) => {
                          const safeEventUrl = sanitizeExternalUrl(ev.url);
                          if (!safeEventUrl) return null;
                          return (
                          <a
                            key={idx}
                            href={safeEventUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-500 transition-colors group"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-blue-700 group-hover:underline">
                                {ev.title}
                              </span>
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5" />
                            </div>
                            <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                              {ev.organizer} · {ev.category} ·{' '}
                              <span className="text-emerald-600 font-semibold">
                                {ev.status}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 mt-1">
                              {ev.description}
                            </p>
                          </a>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {coachReview.suggestedSummary && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">
                        Önerilen Yeni Profil Özeti
                      </span>
                      <button
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            summary: coachReview.suggestedSummary,
                          }))
                        }
                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold rounded-lg"
                      >
                        Özete Uygula
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {coachReview.suggestedSummary}
                    </p>
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* TAB 4: DRAG-AND-DROP SECTION ORDER, VISIBILITY & LANGUAGE */}
        {activeTab === 'sections' && (
          <div className="space-y-6">
            {/* CV Document Language & One-Click AI Translation */}
            <section className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  CV Belge Dili & Otomatik Çeviri
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onChangeLanguage('tr')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                    cvLanguage === 'tr'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Türkçe Başlıklar (TR)
                </button>
                <button
                  onClick={() => onChangeLanguage('en')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                    cvLanguage === 'en'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  English Headings (EN)
                </button>
              </div>

              <button
                onClick={() =>
                  onTranslateFullCV(cvLanguage === 'tr' ? 'en' : 'tr')
                }
                disabled={isTranslating}
                className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Tüm CV İçeriği Çevriliyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Tüm CV Metinlerini{' '}
                    {cvLanguage === 'tr' ? 'İngilizceye (EN)' : 'Türkçeye (TR)'}{' '}
                    Çevir
                  </>
                )}
              </button>
            </section>

            {/* Drag-and-Drop Section Order & Visibility Manager */}
            <section className="space-y-3">
              <div>
                <h3 className="text-xs font-bold text-slate-900">
                  Sürükle-Bırak Bölüm Sıralaması ve Görünürlük
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Bölümleri fareyle tutup sürükleyerek veya oklarla sıralayın; istemediğiniz
                  bölümleri göz ikonuyla gizleyin.
                </p>
              </div>

              <div className="space-y-2">
                {data.sectionOrder.map((secKey, idx) => {
                  const isVisible = data.visibleSections[secKey];
                  return (
                    <div
                      key={secKey}
                      draggable
                      onDragStart={() => handleDragStart('sectionOrder', idx)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDropOnList('sectionOrder', idx)}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-grab ${
                        isVisible
                          ? 'bg-white border-slate-200 hover:border-blue-400'
                          : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <GripVertical className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-800">
                          {SECTION_LABELS[cvLanguage][secKey]}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              sectionOrder: reorderList(
                                prev.sectionOrder,
                                idx,
                                idx - 1
                              ),
                            }))
                          }
                          disabled={idx === 0}
                          className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded"
                          title="Yukarı Taşı"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              sectionOrder: reorderList(
                                prev.sectionOrder,
                                idx,
                                idx + 1
                              ),
                            }))
                          }
                          disabled={idx === data.sectionOrder.length - 1}
                          className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded"
                          title="Aşağı Taşı"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleSection(secKey)}
                          className={`p-1.5 rounded ${
                            isVisible
                              ? 'text-blue-600 hover:bg-blue-50'
                              : 'text-slate-400 hover:bg-slate-200'
                          }`}
                          title={isVisible ? 'Bölümü Gizle' : 'Bölümü Göster'}
                        >
                          {isVisible ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() =>
                  onChangeData((prev) => ({
                    ...prev,
                    sectionOrder: [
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
                    ],
                    visibleSections: {
                      summary: true,
                      education: true,
                      experience: true,
                      projects: true,
                      skills: true,
                      languages: true,
                      certificates: true,
                      activities: true,
                      awards: Boolean(prev.awards && prev.awards.length > 0),
                      publications: Boolean(prev.publications && prev.publications.length > 0),
                      customSections: Boolean(
                        prev.customSections && prev.customSections.length > 0
                      ),
                      references: Boolean(prev.references && prev.references.length > 0),
                    },
                  }))
                }
                className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Varsayılan Bölüm Sırasına Dön
              </button>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
