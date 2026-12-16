import React, { useEffect, useMemo, useRef, useState } from 'react';
import { copyTextSafe, parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import {
  extractStreamingJsonFieldAll,
  extractStreamingJsonString,
  postInterviewStream,
} from '../utils/streamInterviewApi';
import {
  AlertTriangle,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Layers,
  Lightbulb,
  Loader2,
  MessageSquareQuote,
  Mic,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Square,
  Target,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import {
  CVData,
  CVLanguage,
  InterviewPrepQuestion,
  InterviewPrepResult,
} from '../types/cv';
import {
  INTERVIEWER_PERSONAS,
  InterviewerVoiceSettings,
  loadInterviewerVoiceSettings,
  saveInterviewerVoiceSettings,
} from '../types/voiceSettings';
import { recordInterviewPrepActivity } from '../utils/emotionalTone';
import { VoiceMockInterviewPanel } from './VoiceMockInterviewPanel';
import { InterviewQuestionPoolPanel } from './InterviewQuestionPoolPanel';
import { InterviewerVoiceSettingsPanel } from './InterviewerVoiceSettingsPanel';
import {
  INTERVIEW_JOB_PRESETS,
  INTERVIEW_SECTORS,
  InterviewSectorId,
  findBestMatchingInterviewPreset,
  normalizeTrSearch,
} from '../data/interviewJobPresets';

export type InterviewModalTab = 'mock' | 'pool' | 'guide';

interface InterviewPrepModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData;
  cvLanguage: CVLanguage;
  initialTab?: InterviewModalTab;
}

export const InterviewPrepModal: React.FC<InterviewPrepModalProps> = ({
  isOpen,
  onClose,
  cvData,
  cvLanguage,
  initialTab = 'mock',
}) => {
  const [activeTab, setActiveTab] = useState<InterviewModalTab>(initialTab);
  const [voiceSettings, setVoiceSettings] = useState<InterviewerVoiceSettings>(
    () => loadInterviewerVoiceSettings()
  );
  const [isVoiceSettingsOpen, setIsVoiceSettingsOpen] =
    useState<boolean>(false);
  const [selectedSector, setSelectedSector] = useState<InterviewSectorId>('all');
  const [professionSearch, setProfessionSearch] = useState<string>('');
  const [hasUserEditedJobText, setHasUserEditedJobText] = useState<boolean>(false);
  const [jobPostingText, setJobPostingText] = useState<string>(() => {
    const matched = findBestMatchingInterviewPreset(
      cvData.personal.title,
      cvData.experience[0]?.role
    );
    return (matched || INTERVIEW_JOB_PRESETS[0]).text;
  });
  const [isJobCardCollapsed, setIsJobCardCollapsed] = useState<boolean>(false);
  const [result, setResult] = useState<InterviewPrepResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [streamStatus, setStreamStatus] = useState<string>('');
  const [streamRaw, setStreamRaw] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
  });
  const [practiceNotes, setPracticeNotes] = useState<Record<number, string>>(
    {}
  );
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [guideSpeakingId, setGuideSpeakingId] = useState<number | null>(null);
  const [guideLoadingAudioId, setGuideLoadingAudioId] = useState<number | null>(
    null
  );

  const guideAudioRef = useRef<HTMLAudioElement | null>(null);
  const guideBlobUrlsRef = useRef<string[]>([]);
  const copyTimerRef = useRef<number | null>(null);

  const stopGuideAudio = () => {
    if (guideAudioRef.current) {
      try {
        guideAudioRef.current.pause();
        guideAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
    }
    setGuideSpeakingId(null);
  };

  const handleVoiceSettingsChange = (next: InterviewerVoiceSettings) => {
    setVoiceSettings(next);
    saveInterviewerVoiceSettings(next);
  };

  useEffect(() => {
    if (guideAudioRef.current && !guideAudioRef.current.paused) {
      guideAudioRef.current.playbackRate = voiceSettings.speakingRate;
    }
  }, [voiceSettings.speakingRate]);

  const matchedCvPreset = useMemo(
    () =>
      findBestMatchingInterviewPreset(
        cvData.personal.title,
        cvData.experience[0]?.role
      ),
    [cvData.personal.title, cvData.experience]
  );

  const selectedPreset = useMemo(() => {
    const trimmed = jobPostingText.trim();
    return (
      INTERVIEW_JOB_PRESETS.find((preset) => preset.text.trim() === trimmed) ||
      null
    );
  }, [jobPostingText]);

  const sectorCounts = useMemo(() => {
    const counts: Record<InterviewSectorId, number> = {
      all: INTERVIEW_JOB_PRESETS.length,
      yazilim: 0,
      saglik: 0,
      muhendislik: 0,
      mimarlik: 0,
      hukuk: 0,
      finans: 0,
      satis: 0,
      pazarlama: 0,
      egitim: 0,
      uretim: 0,
      turizm: 0,
      ik: 0,
      tarim: 0,
      hizmet: 0,
      akademik: 0,
    };
    for (const preset of INTERVIEW_JOB_PRESETS) {
      counts[preset.sectorId] = (counts[preset.sectorId] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredPresets = useMemo(() => {
    const q = normalizeTrSearch(professionSearch);
    return INTERVIEW_JOB_PRESETS.filter((preset) => {
      if (selectedSector !== 'all' && preset.sectorId !== selectedSector) {
        return false;
      }
      if (!q) return true;
      const hay = normalizeTrSearch(
        `${preset.label} ${preset.sectorLabel} ${preset.keywords.join(' ')}`
      );
      return hay.includes(q);
    });
  }, [selectedSector, professionSearch]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      if (!hasUserEditedJobText && matchedCvPreset) {
        setJobPostingText(matchedCvPreset.text);
        setSelectedSector(matchedCvPreset.sectorId);
      }
    } else {
      stopGuideAudio();
    }
  }, [isOpen, initialTab, hasUserEditedJobText, matchedCvPreset]);

  useEffect(() => {
    return () => {
      stopGuideAudio();
      guideBlobUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
      guideBlobUrlsRef.current = [];
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleSpeakGuideQuestion = async (q: InterviewPrepQuestion, qId: number) => {
    if (guideSpeakingId === qId) {
      stopGuideAudio();
      return;
    }
    stopGuideAudio();
    setError(null);
    setGuideLoadingAudioId(qId);

    try {
      if (!guideAudioRef.current) {
        guideAudioRef.current = new Audio();
      }
      guideAudioRef.current.muted = false;
    } catch {
      // ignore
    }

    try {
      const res = await byokFetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: q.question,
          voiceName: voiceSettings.voiceName,
          tone: voiceSettings.tone,
          accent: voiceSettings.accent,
          persona: voiceSettings.persona,
          speakingRate: voiceSettings.speakingRate,
        }),
      });
      const json = await parseJsonResponseSafe<{
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      }>(res, 'Soru seslendirilemedi.');
      if (!res.ok || !json.audioBase64) {
        throw new Error(json.error || 'Soru seslendirilemedi.');
      }

      const binary = atob(json.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const objectUrl = URL.createObjectURL(
        new Blob([bytes], { type: json.mimeType || 'audio/wav' })
      );
      guideBlobUrlsRef.current.push(objectUrl);

      const audio = guideAudioRef.current || new Audio();
      guideAudioRef.current = audio;
      audio.pause();
      audio.src = objectUrl;
      audio.currentTime = 0;
      audio.playbackRate = voiceSettings.speakingRate;
      if ('preservesPitch' in audio) {
        (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch =
          true;
      }
      audio.onended = () => setGuideSpeakingId(null);
      audio.onerror = () => setGuideSpeakingId(null);

      setGuideLoadingAudioId(null);
      setGuideSpeakingId(qId);
      await audio.play();
    } catch (err: unknown) {
      setGuideLoadingAudioId(null);
      setGuideSpeakingId(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Soru seslendirilirken bir hata oluştu.'
      );
    }
  };

  const handleGenerateQuestions = async () => {
    if (!jobPostingText.trim() || loading) return;
    setLoading(true);
    setError(null);
    setStreamStatus('Voka hedef iş ilanını ve CV içeriğini analiz ediyor...');
    setStreamRaw('');

    try {
      const compactCvData: CVData = {
        ...cvData,
        personal: { ...cvData.personal, photoUrl: '' },
      };
      const data = await postInterviewStream<InterviewPrepResult>(
        '/api/ai/interview-prep',
        {
          jobPostingText,
          cvData: compactCvData,
          cvLanguage,
        },
        {
          onStatus: (message) => setStreamStatus(message),
          onChunk: (_delta, accumulated) => setStreamRaw(accumulated),
        },
        35000
      );
      setResult(data);
      setExpandedIds({ 1: true, 2: true, 3: true, 4: true, 5: true });
      recordInterviewPrepActivity();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Mülakat soruları üretilirken bir hata oluştu.'
      );
    } finally {
      setLoading(false);
      setStreamStatus('');
      setStreamRaw('');
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllExpanded = (expand: boolean) => {
    if (!result) return;
    const next: Record<number, boolean> = {};
    result.questions.forEach((q, idx) => {
      next[q.id || idx + 1] = expand;
    });
    setExpandedIds(next);
  };

  const handleCopyQuestionGuide = (q: InterviewPrepQuestion) => {
    const formatted = [
      `SORU ${q.id} (${q.category} · ${q.difficulty}):`,
      q.question,
      '',
      `NEDEN SORULUYOR?`,
      q.whyAsked,
      '',
      `CEVAPLAMA İPUÇLARI:`,
      ...q.answeringTips.map((t, i) => `${i + 1}. ${t}`),
      '',
      `ÖRNEK CEVAP TASLAĞI:`,
      q.sampleAnswerOutline,
    ].join('\n');

    void copyTextSafe(formatted).then((ok) => {
      if (!ok) return;
      setCopiedId(q.id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
        copyTimerRef.current = null;
      }, 2000);
    });
  };

  const difficultyStyles = (diff: string) => {
    if (diff === 'Kritik') {
      return 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70';
    }
    if (diff === 'Çok Zor') {
      return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70';
    }
    return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70';
  };

  const skillCount = cvData.skills.reduce(
    (sum, group) => sum + group.items.length,
    0
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-6xl rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[92vh] text-slate-900 dark:text-zinc-100">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-4 shrink-0 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center shrink-0">
              {activeTab === 'mock' ? (
                <Mic className="w-5 h-5 text-blue-300" />
              ) : activeTab === 'pool' ? (
                <Layers className="w-5 h-5 text-blue-300" />
              ) : (
                <MessageSquareQuote className="w-5 h-5 text-blue-300" />
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                {activeTab === 'mock'
                  ? 'Sesli Mock Mülakat — Canlı AI Mülakat Koçu'
                  : activeTab === 'pool'
                  ? 'Mülakat Soru Havuzu — Beceri Odaklı Sorular & En İyi Cevap İpuçları'
                  : 'Mülakat Hazırlık — 5 Zorlu Soru & Cevaplama Rehberi'}
              </h2>
              <p className="text-xs text-slate-300">
                {activeTab === 'mock'
                  ? "Seçtiğiniz iş ilanı ve CV içeriğinizle sesli komutlarla çalışan canlı mülakat pratiği ve anında puanlı geri bildirim."
                  : activeTab === 'pool'
                  ? "İş ilanındaki becerilere göre dinamik oluşturulan soru havuzu ve her soru için AI destekli En İyi Cevap İpuçları modülü."
                  : "CV'niz ve hedeflediğiniz iş ilanına özel 5 yüksek zorlukta mülakat sorusu, STAR taktikleri ve cevap ipuçları üretir."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Bar */}
        <div className="px-6 py-2.5 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 gap-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('mock')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'mock'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              Sesli Mock Mülakat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pool')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'pool'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Mülakat Soru Havuzu
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'guide'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MessageSquareQuote className="w-3.5 h-3.5" />
              5 Zorlu Soru &amp; Hazırlık Rehberi
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsVoiceSettingsOpen((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isVoiceSettingsOpen
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                  : 'bg-slate-50 dark:bg-zinc-800/80 hover:border-blue-500 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Ses Ayarları</span>
              <span className="opacity-50" aria-hidden="true">
                ·
              </span>
              <span className="text-[11px] font-medium opacity-85">
                {INTERVIEWER_PERSONAS.find(
                  (p) => p.id === voiceSettings.persona
                )?.label.split(' ')[0] || 'Koç'}
              </span>
              <span className="font-mono tabular-nums text-[11px] opacity-85">
                {voiceSettings.speakingRate.toFixed(2)}x
              </span>
            </button>

            <div className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono tabular-nums hidden sm:block">
              Aktif CV: <strong className="font-sans text-slate-800 dark:text-zinc-200">{cvData.personal.fullName || 'Aday'}</strong> · {cvData.experience.length} deneyim · {skillCount} beceri
            </div>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50 dark:bg-zinc-950/60">
          {/* Collapsible AI Interviewer Voice, Accent, Speed & Persona Settings Module */}
          {isVoiceSettingsOpen && (
            <InterviewerVoiceSettingsPanel
              settings={voiceSettings}
              onChange={handleVoiceSettingsChange}
              onClose={() => setIsVoiceSettingsOpen(false)}
            />
          )}
          {/* Job Posting Input & Live CV Context Card (Shared across Mock Interview, Question Pool & 5-Question Guide) */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Sektör &amp; Meslek Seçin veya İş İlanı Yapıştırın
                  </h3>
                  {selectedPreset && (
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                      {selectedPreset.label} · {selectedPreset.sectorLabel}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Mevcut CV&apos;niz (<strong>{cvData.personal.fullName || 'Aday'}</strong> · {cvData.experience.length} deneyim, {cvData.projects.length} proje, {skillCount} beceri) ile seçtiğiniz meslek ilanı karşılaştırılır.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {matchedCvPreset && selectedPreset?.id !== matchedCvPreset.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setJobPostingText(matchedCvPreset.text);
                      setSelectedSector(matchedCvPreset.sectorId);
                      setProfessionSearch('');
                      setHasUserEditedJobText(true);
                      setIsJobCardCollapsed(false);
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Wand2 className="w-3 h-3" />
                    CV Mesleğim: {matchedCvPreset.label}
                  </button>
                )}
                {(activeTab === 'mock' || activeTab === 'pool') && (
                  <button
                    type="button"
                    onClick={() => setIsJobCardCollapsed((v) => !v)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 flex items-center gap-1 cursor-pointer"
                  >
                    <span>{isJobCardCollapsed ? 'Meslek & İlanı Göster' : 'Daralt'}</span>
                    {isJobCardCollapsed ? (
                      <ChevronDown className="w-3 h-3" />
                    ) : (
                      <ChevronUp className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {(!isJobCardCollapsed || activeTab === 'guide') && (
              <>
                {/* Searchable All-Sector Profession Picker */}
                <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-950/60 p-3 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={professionSearch}
                        onChange={(e) => {
                          setProfessionSearch(e.target.value);
                          if (e.target.value.trim() && selectedSector !== 'all') {
                            setSelectedSector('all');
                          }
                        }}
                        placeholder="Meslek veya sektör ara (örn: doktor, avukat, mimar, öğretmen, satış, aşçı, CNC, hostes...)"
                        className="w-full pl-8 pr-8 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-700 focus:outline-none focus:border-blue-600"
                      />
                      {professionSearch && (
                        <button
                          type="button"
                          onClick={() => setProfessionSearch('')}
                          aria-label="Aramayı temizle"
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 shrink-0 tabular-nums">
                      {filteredPresets.length} / {INTERVIEW_JOB_PRESETS.length} meslek · {INTERVIEW_SECTORS.length - 1} sektör
                    </div>
                  </div>

                  {/* Sector Filter Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {INTERVIEW_SECTORS.map((sector) => {
                      const isActive = selectedSector === sector.id;
                      const count = sectorCounts[sector.id];
                      return (
                        <button
                          key={sector.id}
                          type="button"
                          onClick={() => setSelectedSector(sector.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap border transition-colors cursor-pointer flex items-center gap-1.5 ${
                            isActive
                              ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-slate-900 dark:border-zinc-100'
                              : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-slate-400 dark:hover:border-zinc-500'
                          }`}
                        >
                          <span>{sector.label}</span>
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              isActive
                                ? 'text-slate-300 dark:text-zinc-600'
                                : 'text-slate-400 dark:text-zinc-500'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Profession Buttons Grid */}
                  {filteredPresets.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                      {filteredPresets.map((preset) => {
                        const isSelected = selectedPreset?.id === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setJobPostingText(preset.text);
                              setHasUserEditedJobText(true);
                              setIsJobCardCollapsed(false);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer text-left ${
                              isSelected
                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                : 'bg-white dark:bg-zinc-900 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-slate-700 dark:text-zinc-200 hover:text-blue-700 dark:hover:text-blue-300 border-slate-200 dark:border-zinc-700'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-2 text-xs text-slate-500 dark:text-zinc-400 flex items-center justify-between gap-2">
                      <span>
                        &ldquo;{professionSearch}&rdquo; için hazır şablon bulunamadı. İlan metnini aşağıya doğrudan yapıştırabilir veya kendi pozisyonunuzu yazabilirsiniz.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setProfessionSearch('');
                          setSelectedSector('all');
                        }}
                        className="text-blue-600 dark:text-blue-400 font-semibold hover:underline shrink-0 cursor-pointer"
                      >
                        Tümünü Göster
                      </button>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <textarea
                    value={jobPostingText}
                    onChange={(e) => {
                      setJobPostingText(e.target.value);
                      setHasUserEditedJobText(true);
                    }}
                    rows={activeTab === 'guide' ? 5 : 4}
                    placeholder="Yukarıdan bir meslek seçebilir veya başvurmak istediğiniz iş ilanının pozisyon adını, aranan niteliklerini ve görev tanımını buraya yapıştırabilirsiniz..."
                    className="w-full p-3.5 text-xs sm:text-sm leading-relaxed rounded-xl bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-700 focus:outline-none focus:border-blue-600 resize-y"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const clip = await navigator.clipboard.readText();
                        if (clip) {
                          setJobPostingText(clip);
                          setHasUserEditedJobText(true);
                        }
                      } catch {
                        // clipboard permission denied
                      }
                    }}
                    className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    Panodan Yapıştır
                  </button>

                  {activeTab === 'guide' ? (
                    <button
                      type="button"
                      onClick={handleGenerateQuestions}
                      disabled={loading || !jobPostingText.trim()}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          5 Zorlu Mülakat Sorusu Hazırlanıyor...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          5 Zorlu Mülakat Sorusu &amp; İpuçları Üret
                        </>
                      )}
                    </button>
                  ) : activeTab === 'pool' ? (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Seçili ilandaki beceriler aşağıdaki dinamik Mülakat Soru Havuzuna otomatik aktarılır.
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Seçili iş ilanı ve CV içeriğiniz aşağıdaki Sesli Mock Mülakat oturumuna otomatik bağlanır.
                    </span>
                  )}
                </div>
              </>
            )}

            {activeTab === 'guide' && error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* TAB 1: Voice-Controlled Live Mock Interview */}
          {activeTab === 'mock' && (
            <VoiceMockInterviewPanel
              jobPostingText={jobPostingText}
              cvData={cvData}
              cvLanguage={cvLanguage}
              voiceSettings={voiceSettings}
              onOpenVoiceSettings={() => setIsVoiceSettingsOpen((prev) => !prev)}
            />
          )}

          {/* TAB 2: Dynamic Skill-Based Interview Question Pool & AI Best Answer Tips */}
          {activeTab === 'pool' && (
            <InterviewQuestionPoolPanel
              jobPostingText={jobPostingText}
              cvData={cvData}
              cvLanguage={cvLanguage}
              voiceSettings={voiceSettings}
            />
          )}

          {/* TAB 3: Empty State Hint */}
          {activeTab === 'guide' && !result && !loading && (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 p-8 text-center space-y-2.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Gerçek Mülakat Baskısına Hazır Olun
              </h4>
              <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
                Hedef iş ilanınızı yukarıya yapıştırıp butona bastığınızda yapay zeka, CV&apos;nizdeki deneyimler ile ilanın beklentilerini karşılaştırarak{' '}
                <strong>5 adet zorlu mülakat sorusu</strong>, her soru için{' '}
                <strong>cevaplama ipuçları</strong>, <strong>STAR çerçevesi</strong> ve{' '}
                <strong>örnek cevap taslağı</strong> oluşturur.
              </p>
            </div>
          )}

          {/* TAB 3: Live Streaming Preview while Voka generates 5 Tough Questions */}
          {activeTab === 'guide' && loading && (() => {
            const liveRoleSummary = extractStreamingJsonString(
              streamRaw,
              'targetRoleSummary'
            );
            const liveReadiness = extractStreamingJsonString(
              streamRaw,
              'readinessNote'
            );
            const liveQuestions = extractStreamingJsonFieldAll(
              streamRaw,
              'question'
            );
            return (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-blue-200 dark:border-blue-900/70 p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2.5">
                    <Loader2 className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                      {streamStatus || 'Voka 5 zorlu mülakat sorusunu canlı hazırlıyor...'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-blue-600 dark:text-blue-400 font-semibold shrink-0">
                    {liveQuestions.length > 0
                      ? `${Math.min(liveQuestions.length, 5)}/5 soru akıyor`
                      : 'Canlı akış'}
                  </span>
                </div>

                {liveRoleSummary && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Hedef Pozisyon Analizi
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {liveRoleSummary}
                      {!liveReadiness && (
                        <span className="inline-block w-1.5 h-3.5 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                      )}
                    </p>
                  </div>
                )}

                {liveReadiness && (
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {liveReadiness}
                    {liveQuestions.length === 0 && (
                      <span className="inline-block w-1.5 h-3.5 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                    )}
                  </p>
                )}

                {liveQuestions.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    {liveQuestions.slice(0, 5).map((qText, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800 flex items-start gap-3"
                      >
                        <span className="w-6 h-6 rounded-lg bg-blue-600 text-white text-[11px] font-mono font-bold flex items-center justify-center shrink-0">
                          0{idx + 1}
                        </span>
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-100 leading-snug">
                          {qText}
                          {idx === liveQuestions.length - 1 && (
                            <span className="inline-block w-1.5 h-3.5 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 2: Generated 5 Tough Questions & Coaching Guide */}
          {activeTab === 'guide' && !loading && result && (
            <div className="space-y-5">
              {/* Overview & Themes Banner */}
              <div className="bg-slate-900 dark:bg-zinc-900 text-white rounded-2xl p-5 border border-slate-800 dark:border-zinc-700 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-3xl">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                      Hedef Pozisyon Analizi
                    </div>
                    <h3 className="text-base font-extrabold text-white">
                      {result.targetRoleSummary}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {result.readinessNote}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleAllExpanded(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white transition-colors"
                    >
                      Tüm İpuçlarını Aç
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAllExpanded(false)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-slate-200 transition-colors"
                    >
                      Daralt
                    </button>
                  </div>
                </div>

                {result.keyThemes?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Mülakat Odak Temaları:
                    </span>
                    {result.keyThemes.map((theme, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-md bg-blue-500/20 border border-blue-400/30 text-[11px] font-semibold text-blue-200"
                      >
                        {theme}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* 5 Tough Questions List */}
              <div className="space-y-4">
                {result.questions.slice(0, 5).map((q, idx) => {
                  const qId = q.id || idx + 1;
                  const isExpanded = !!expandedIds[qId];

                  return (
                    <div
                      key={qId}
                      className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-2xs"
                    >
                      {/* Question Header */}
                      <div className="p-5 flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center shrink-0 font-mono">
                            0{idx + 1}
                          </div>
                          <div className="space-y-2 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wide">
                                {q.category}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${difficultyStyles(
                                  q.difficulty
                                )}`}
                              >
                                Zorluk: {q.difficulty}
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                              {q.question}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                              <strong className="text-slate-800 dark:text-zinc-200">
                                Neden Soruluyor?
                              </strong>{' '}
                              {q.whyAsked}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleSpeakGuideQuestion(q, qId)}
                            disabled={guideLoadingAudioId === qId}
                            title={
                              guideSpeakingId === qId
                                ? 'Seslendirmeyi durdur'
                                : 'Seçili AI mülakatçı sesiyle soruyu dinle'
                            }
                            className={`p-2 rounded-lg transition-colors cursor-pointer ${
                              guideSpeakingId === qId
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                : 'bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-slate-600 dark:text-zinc-300 hover:text-blue-700 dark:hover:text-blue-300'
                            }`}
                          >
                            {guideLoadingAudioId === qId ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : guideSpeakingId === qId ? (
                              <Square className="w-4 h-4" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyQuestionGuide(q)}
                            title="Soru ve İpuçlarını Kopyala"
                            className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition-colors"
                          >
                            {copiedId === qId ? (
                              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleExpand(qId)}
                            className="px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <span>{isExpanded ? 'Gizle' : 'İpuçları'}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Collapsible Answering Tips, STAR Blueprint, Pitfalls & Practice Area */}
                      {isExpanded && (
                        <div className="px-5 pb-5 pt-1 border-t border-slate-100 dark:border-zinc-800 space-y-4 bg-slate-50/70 dark:bg-zinc-950/40">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3">
                            {/* How to Answer Tips */}
                            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-200/80 dark:border-emerald-900/60 space-y-2.5">
                              <h5 className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                                <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                Nasıl Cevap Vermelisin? (Stratejik İpuçları)
                              </h5>
                              <ul className="space-y-2">
                                {q.answeringTips.map((tip, tIdx) => (
                                  <li
                                    key={tIdx}
                                    className="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed flex items-start gap-2"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Pitfalls to Avoid */}
                            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-rose-200/80 dark:border-rose-900/60 space-y-2.5">
                              <h5 className="text-xs font-extrabold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                                Kaçınılması Gereken Tuzaklar
                              </h5>
                              <ul className="space-y-2">
                                {q.avoidPitfalls.map((pitfall, pIdx) => (
                                  <li
                                    key={pIdx}
                                    className="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed flex items-start gap-2"
                                  >
                                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                                    <span>{pitfall}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* STAR Framework Grid */}
                          <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-2.5">
                            <h5 className="text-xs font-extrabold text-slate-800 dark:text-zinc-100">
                              CV&apos;ne Uyarlanmış STAR Cevap İskeleti
                            </h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700">
                                <div className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 uppercase mb-1">
                                  S — Durum
                                </div>
                                <p className="text-slate-700 dark:text-zinc-200 leading-snug">
                                  {q.starFramework.situation}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700">
                                <div className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase mb-1">
                                  T — Görev
                                </div>
                                <p className="text-slate-700 dark:text-zinc-200 leading-snug">
                                  {q.starFramework.task}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700">
                                <div className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase mb-1">
                                  A — Eylem
                                </div>
                                <p className="text-slate-700 dark:text-zinc-200 leading-snug">
                                  {q.starFramework.action}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700">
                                <div className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase mb-1">
                                  R — Ölçülebilir Sonuç
                                </div>
                                <p className="text-slate-700 dark:text-zinc-200 leading-snug">
                                  {q.starFramework.result}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Sample Strong Answer Outline */}
                          <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-1.5">
                            <div className="text-xs font-extrabold text-blue-900 dark:text-blue-300">
                              Örnek Güçlü Cevap Taslağı
                            </div>
                            <p className="text-xs text-slate-800 dark:text-zinc-200 leading-relaxed italic">
                              &ldquo;{q.sampleAnswerOutline}&rdquo;
                            </p>
                          </div>

                          {/* Optional Candidate Practice Scratchpad */}
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 block">
                              Kendi Cevabını Prova Et (İsteğe Bağlı Not Alanı)
                            </label>
                            <textarea
                              rows={2}
                              value={practiceNotes[qId] || ''}
                              onChange={(e) =>
                                setPracticeNotes((prev) => ({
                                  ...prev,
                                  [qId]: e.target.value,
                                }))
                              }
                              placeholder="Bu soruya mülakatta vereceğin cevabın anahtar cümlelerini buraya yazıp prova edebilirsin..."
                              className="w-full p-2.5 text-xs rounded-xl bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-700 focus:outline-none focus:border-blue-600"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
