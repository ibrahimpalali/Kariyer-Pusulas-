import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Layers,
  Lightbulb,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  Target,
  Volume2,
  Wand2,
} from 'lucide-react';
import { CVData, CVLanguage } from '../types/cv';
import {
  DEFAULT_INTERVIEWER_VOICE_SETTINGS,
  InterviewerVoiceSettings,
} from '../types/voiceSettings';
import { copyTextSafe, parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import { recordInterviewPrepActivity } from '../utils/emotionalTone';
import {
  extractStreamingJsonFieldAll,
  extractStreamingJsonString,
  postInterviewStream,
} from '../utils/streamInterviewApi';

export interface PoolSkillItem {
  name: string;
  category: string;
  importance: string;
  inUserCV: boolean;
}

export interface BestAnswerTipsData {
  summaryStrategy: string;
  keyPoints: string[];
  cvBridgeHint: string;
  powerKeywords: string[];
  commonMistake: string;
  modelAnswerOpening: string;
  personalizedRevision?: string;
  followUpQuestions?: string[];
  starBreakdown?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
}

export interface QuestionPoolItem {
  id: string;
  skill: string;
  skillCategory: string;
  difficulty: string;
  questionType: string;
  question: string;
  interviewerIntent: string;
  bestAnswerTips: BestAnswerTipsData;
}

interface PoolResponsePayload {
  roleTitle: string;
  poolSummary: string;
  extractedSkills: PoolSkillItem[];
  questions: QuestionPoolItem[];
  generatedAt: string;
  error?: string;
}

interface DeepenTipsResponse extends BestAnswerTipsData {
  error?: string;
}

interface InterviewQuestionPoolPanelProps {
  jobPostingText: string;
  cvData: CVData;
  cvLanguage: CVLanguage;
  voiceSettings?: InterviewerVoiceSettings;
}

const DIFFICULTY_OPTIONS = ['Tümü', 'Temel', 'Orta', 'İleri', 'Kritik'] as const;

export const InterviewQuestionPoolPanel: React.FC<
  InterviewQuestionPoolPanelProps
> = ({
  jobPostingText,
  cvData,
  cvLanguage,
  voiceSettings = DEFAULT_INTERVIEWER_VOICE_SETTINGS,
}) => {
  const [roleTitle, setRoleTitle] = useState<string>('');
  const [poolSummary, setPoolSummary] = useState<string>('');
  const [extractedSkills, setExtractedSkills] = useState<PoolSkillItem[]>([]);
  const [questions, setQuestions] = useState<QuestionPoolItem[]>([]);
  const [generatedForJob, setGeneratedForJob] = useState<string>('');

  const [selectedSkill, setSelectedSkill] = useState<string>('Tümü');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyBookmarked, setOnlyBookmarked] = useState<boolean>(false);

  const [expandedTipsId, setExpandedTipsId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>(
    {}
  );
  const [practicedIds, setPracticedIds] = useState<Record<string, boolean>>({});
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isLoadingPool, setIsLoadingPool] = useState<boolean>(false);
  const [isAppending, setIsAppending] = useState<boolean>(false);
  const [poolStreamStatus, setPoolStreamStatus] = useState<string>('');
  const [poolStreamRaw, setPoolStreamRaw] = useState<string>('');
  const [deepeningId, setDeepeningId] = useState<string | null>(null);
  const [deepenStreamStatus, setDeepenStreamStatus] = useState<string>('');
  const [deepenStreamRaw, setDeepenStreamRaw] = useState<string>('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasAutoLoadedRef = useRef<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlsRef = useRef<string[]>([]);
  const copyTimerRef = useRef<number | null>(null);

  const stopQuestionAudio = () => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
    }
    setSpeakingId(null);
  };

  useEffect(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.playbackRate = voiceSettings.speakingRate;
    }
  }, [voiceSettings.speakingRate]);

  useEffect(() => {
    return () => {
      stopQuestionAudio();
      blobUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
      blobUrlsRef.current = [];
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleSpeakQuestion = async (item: QuestionPoolItem) => {
    if (speakingId === item.id) {
      stopQuestionAudio();
      return;
    }
    stopQuestionAudio();
    setErrorMsg(null);
    setLoadingAudioId(item.id);

    try {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.muted = false;
    } catch {
      // ignore
    }

    try {
      const res = await byokFetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: item.question,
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
      blobUrlsRef.current.push(objectUrl);

      const audio = audioRef.current || new Audio();
      audioRef.current = audio;
      audio.pause();
      audio.src = objectUrl;
      audio.currentTime = 0;
      audio.playbackRate = voiceSettings.speakingRate;
      if ('preservesPitch' in audio) {
        (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch =
          true;
      }
      audio.onended = () => setSpeakingId(null);
      audio.onerror = () => setSpeakingId(null);

      setLoadingAudioId(null);
      setSpeakingId(item.id);
      await audio.play();
    } catch (err: unknown) {
      setLoadingAudioId(null);
      setSpeakingId(null);
      setErrorMsg(
        err instanceof Error ? err.message : 'Soru seslendirilirken hata oluştu.'
      );
    }
  };

  const isJobChanged =
    Boolean(generatedForJob) &&
    generatedForJob.trim() !== jobPostingText.trim();

  const handleGeneratePool = useCallback(
    async (mode: 'replace' | 'append' = 'replace', targetSkill = '') => {
      const cleanJob = jobPostingText.trim();
      if (!cleanJob) {
        setErrorMsg('Soru havuzu oluşturmak için yukarıya bir iş ilanı girin.');
        return;
      }

      if (mode === 'replace') {
        setIsLoadingPool(true);
      } else {
        setIsAppending(true);
      }
      setErrorMsg(null);
      setPoolStreamStatus(
        mode === 'append'
          ? targetSkill
            ? `Voka "${targetSkill}" becerisi için yeni sorular ekliyor...`
            : 'Voka soru havuzuna yeni sorular ekliyor...'
          : 'Voka iş ilanındaki becerileri ayrıştırıp soru havuzunu oluşturuyor...'
      );
      setPoolStreamRaw('');

      try {
        const compactCvData: CVData = {
          ...cvData,
          personal: { ...cvData.personal, photoUrl: '' },
        };
        const json = await postInterviewStream<PoolResponsePayload>(
          '/api/ai/interview-question-pool',
          {
            action: 'generate_pool',
            jobPostingText: cleanJob,
            cvData: compactCvData,
            cvLanguage,
            focusSkill: targetSkill,
            existingQuestions:
              mode === 'append' ? questions.map((q) => q.question) : [],
          },
          {
            onStatus: (message) => setPoolStreamStatus(message),
            onChunk: (_delta, accumulated) => setPoolStreamRaw(accumulated),
          },
          38000
        );

        if (mode === 'replace') {
          setRoleTitle(json.roleTitle || 'Hedef Pozisyon');
          setPoolSummary(json.poolSummary || '');
          setExtractedSkills(json.extractedSkills || []);
          setQuestions(json.questions || []);
          setGeneratedForJob(cleanJob);
          setSelectedSkill('Tümü');
          setSelectedDifficulty('Tümü');
          setOnlyBookmarked(false);
          setExpandedTipsId(json.questions?.[0]?.id || null);
        } else {
          const incomingQuestions = json.questions || [];
          setQuestions((prev) => [...prev, ...incomingQuestions]);
          if (incomingQuestions[0]?.id) {
            setExpandedTipsId(incomingQuestions[0].id);
          }
          if (json.extractedSkills?.length) {
            setExtractedSkills((prev) => {
              const existingNames = new Set(
                prev.map((s) => s.name.toLowerCase())
              );
              const additions = json.extractedSkills.filter(
                (s) => !existingNames.has(s.name.toLowerCase())
              );
              return [...prev, ...additions];
            });
          }
        }

        recordInterviewPrepActivity();
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Mülakat soru havuzu üretilirken bir hata oluştu.'
        );
      } finally {
        setIsLoadingPool(false);
        setIsAppending(false);
        setPoolStreamStatus('');
        setPoolStreamRaw('');
      }
    },
    [cvData, cvLanguage, jobPostingText, questions]
  );

  // Auto-generate pool on first mount when a job posting is already selected
  useEffect(() => {
    if (!hasAutoLoadedRef.current && jobPostingText.trim().length > 20) {
      hasAutoLoadedRef.current = true;
      void handleGeneratePool('replace');
    }
  }, [handleGeneratePool, jobPostingText]);

  const handleDeepenTips = async (item: QuestionPoolItem) => {
    if (deepeningId) return;
    setDeepeningId(item.id);
    setErrorMsg(null);
    setDeepenStreamStatus(
      'Voka kişiselleştirilmiş cevap stratejini ve STAR planını yazıyor...'
    );
    setDeepenStreamRaw('');

    try {
      const compactCvData: CVData = {
        ...cvData,
        personal: { ...cvData.personal, photoUrl: '' },
      };
      const json = await postInterviewStream<DeepenTipsResponse>(
        '/api/ai/interview-question-pool',
        {
          action: 'deepen_tips',
          jobPostingText: jobPostingText.trim(),
          cvData: compactCvData,
          cvLanguage,
          question: item.question,
          skill: item.skill,
          candidateDraft: draftAnswers[item.id] || '',
        },
        {
          onStatus: (message) => setDeepenStreamStatus(message),
          onChunk: (_delta, accumulated) => setDeepenStreamRaw(accumulated),
        },
        35000
      );

      setQuestions((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                bestAnswerTips: {
                  summaryStrategy:
                    json.summaryStrategy || q.bestAnswerTips.summaryStrategy,
                  keyPoints:
                    json.keyPoints?.length > 0
                      ? json.keyPoints
                      : q.bestAnswerTips.keyPoints,
                  cvBridgeHint:
                    json.cvBridgeHint || q.bestAnswerTips.cvBridgeHint,
                  powerKeywords:
                    json.powerKeywords?.length > 0
                      ? json.powerKeywords
                      : q.bestAnswerTips.powerKeywords,
                  commonMistake:
                    json.commonMistake || q.bestAnswerTips.commonMistake,
                  modelAnswerOpening:
                    json.modelAnswerOpening ||
                    q.bestAnswerTips.modelAnswerOpening,
                  personalizedRevision: json.personalizedRevision,
                  followUpQuestions: json.followUpQuestions,
                  starBreakdown: json.starBreakdown,
                },
              }
            : q
        )
      );
      setExpandedTipsId(item.id);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Cevap ipuçları güncellenirken bir hata oluştu.'
      );
    } finally {
      setDeepeningId(null);
      setDeepenStreamStatus('');
      setDeepenStreamRaw('');
    }
  };

  const handleCopyTips = (item: QuestionPoolItem) => {
    const tips = item.bestAnswerTips;
    const lines = [
      `BECERİ: ${item.skill} (${item.difficulty} · ${item.questionType})`,
      `SORU: ${item.question}`,
      '',
      `KAZANMA STRATEJİSİ:`,
      tips.summaryStrategy,
      '',
      `EN İYİ CEVAP İPUÇLARI:`,
      ...tips.keyPoints.map((pt, idx) => `${idx + 1}. ${pt}`),
      '',
      `CV BAĞLANTI KÖPRÜSÜ:`,
      tips.cvBridgeHint,
      '',
      `GÜÇLÜ AÇILIŞ CÜMLESİ:`,
      tips.modelAnswerOpening,
    ];
    if (tips.personalizedRevision) {
      lines.push('', 'KİŞİSELLEŞTİRİLMİŞ ÖRNEK CEVAP:', tips.personalizedRevision);
    }
    void copyTextSafe(lines.join('\n')).then((ok) => {
      if (!ok) return;
      setCopiedId(item.id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
        copyTimerRef.current = null;
      }, 2000);
    });
  };

  const skillCounts = useMemo(() => {
    const map: Record<string, number> = {};
    questions.forEach((q) => {
      map[q.skill] = (map[q.skill] || 0) + 1;
    });
    return map;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      if (selectedSkill !== 'Tümü' && item.skill !== selectedSkill) {
        return false;
      }
      if (
        selectedDifficulty !== 'Tümü' &&
        item.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      if (onlyBookmarked && !bookmarkedIds[item.id]) {
        return false;
      }
      if (qLower) {
        const haystack =
          `${item.question} ${item.skill} ${item.interviewerIntent} ${item.bestAnswerTips.summaryStrategy}`.toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }
      return true;
    });
  }, [
    questions,
    selectedSkill,
    selectedDifficulty,
    onlyBookmarked,
    bookmarkedIds,
    searchQuery,
  ]);

  const practicedCount = useMemo(
    () => questions.filter((q) => practicedIds[q.id]).length,
    [questions, practicedIds]
  );

  const bookmarkedCount = useMemo(
    () => questions.filter((q) => bookmarkedIds[q.id]).length,
    [questions, bookmarkedIds]
  );

  const difficultyTextClass = (diff: string) => {
    if (diff === 'Kritik') return 'text-rose-700 dark:text-rose-400 font-semibold';
    if (diff === 'İleri') return 'text-amber-700 dark:text-amber-400 font-semibold';
    if (diff === 'Orta') return 'text-blue-700 dark:text-blue-400 font-semibold';
    return 'text-emerald-700 dark:text-emerald-400 font-semibold';
  };

  return (
    <div className="space-y-5">
      {/* Job Posting Change Sync Notice */}
      {isJobChanged && !isLoadingPool && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong>İş ilanı değişti.</strong> Yukarıdaki yeni iş ilanındaki becerilere göre Mülakat Soru Havuzunu güncelleyebilirsiniz.
          </div>
          <button
            type="button"
            onClick={() => void handleGeneratePool('replace')}
            className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Yeni İlana Göre Havuzu Yenile
          </button>
        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Control & Skill Matrix Panel */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 tracking-tight">
              {roleTitle
                ? `${roleTitle} — Beceri Odaklı Mülakat Soru Havuzu`
                : 'Dinamik Beceri Tabanlı Mülakat Soru Havuzu'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              {poolSummary ||
                "Seçili iş ilanındaki teknik ve davranışsal beceriler otomatik ayrıştırılır; her beceri için gerçekçi sorular ve AI destekli En İyi Cevap İpuçları modülü oluşturulur."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleGeneratePool('replace')}
              disabled={isLoadingPool || isAppending || !jobPostingText.trim()}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLoadingPool ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Beceriler &amp; Havuz Üretiliyor...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  {questions.length > 0
                    ? 'Havuzu Yeniden Üret'
                    : 'Soru Havuzunu Oluştur'}
                </>
              )}
            </button>

            {questions.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  void handleGeneratePool(
                    'append',
                    selectedSkill === 'Tümü' ? '' : selectedSkill
                  )
                }
                disabled={isLoadingPool || isAppending}
                className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 disabled:opacity-50 text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAppending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Ekleniyor...
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    {selectedSkill === 'Tümü'
                      ? 'Havuza +4 Soru Ekle'
                      : `${selectedSkill} İçin +4 Soru`}
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Skill Filter Matrix */}
        {extractedSkills.length > 0 && (
          <div className="pt-3.5 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
              <span className="font-semibold text-slate-700 dark:text-zinc-300">
                İlandan Çıkarılan Becerilere Göre Filtrele
              </span>
              <div className="flex items-center gap-3 font-mono tabular-nums">
                <span>
                  Toplam Soru: <strong className="text-slate-900 dark:text-zinc-100">{questions.length}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Pratik: <strong className="text-emerald-700 dark:text-emerald-400">{practicedCount}/{questions.length}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Kayıtlı: <strong className="text-blue-700 dark:text-blue-400">{bookmarkedCount}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSkill('Tümü')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  selectedSkill === 'Tümü'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                }`}
              >
                Tüm Beceriler ({questions.length})
              </button>

              {extractedSkills.map((sk) => {
                const count = skillCounts[sk.name] || 0;
                const isActive = selectedSkill === sk.name;
                return (
                  <button
                    key={sk.name}
                    type="button"
                    onClick={() => setSelectedSkill(sk.name)}
                    title={`${sk.category} · Önem: ${sk.importance} · ${
                      sk.inUserCV ? "CV'nizde mevcut" : "CV'nizde eksik — özellikle hazırlanın"
                    }`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-600'
                    }`}
                  >
                    <span>{sk.name}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        isActive
                          ? 'text-blue-100'
                          : 'text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      ({count})
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        isActive
                          ? 'text-blue-100'
                          : sk.inUserCV
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {sk.inUserCV ? 'CV' : 'Eksik'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search + Difficulty + Bookmark Toolbar */}
        {questions.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[210px]">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Soru, beceri veya ipucu içinde ara..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-800 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                {DIFFICULTY_OPTIONS.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedDifficulty === diff
                        ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyBookmarked
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Kayıtlılar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Streaming Preview while Voka generates or appends Question Pool */}
      {(isLoadingPool || isAppending) && (() => {
        const liveRole = extractStreamingJsonString(poolStreamRaw, 'roleTitle');
        const liveSummary = extractStreamingJsonString(
          poolStreamRaw,
          'poolSummary'
        );
        const liveSkills = extractStreamingJsonFieldAll(poolStreamRaw, 'name');
        const liveQuestions = extractStreamingJsonFieldAll(
          poolStreamRaw,
          'question'
        );
        return (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-blue-200 dark:border-blue-900/70 p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
                <Loader2 className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
                <span>
                  {poolStreamStatus ||
                    'Voka mülakat soru havuzunu canlı olarak oluşturuyor...'}
                </span>
              </div>
              <span className="text-[11px] font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                {liveQuestions.length > 0
                  ? `${liveQuestions.length} soru akıyor`
                  : 'Canlı akış'}
              </span>
            </div>

            {(liveRole || liveSummary) && isLoadingPool && (
              <div className="space-y-1">
                {liveRole && (
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {liveRole}
                  </div>
                )}
                {liveSummary && (
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {liveSummary}
                    {liveQuestions.length === 0 && (
                      <span className="inline-block w-1.5 h-3.5 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                    )}
                  </p>
                )}
              </div>
            )}

            {liveSkills.length > 0 && isLoadingPool && (
              <div className="flex flex-wrap items-center gap-1.5">
                {liveSkills.slice(0, 8).map((sk, idx) => (
                  <span
                    key={`${sk}-${idx}`}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-900/60"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            )}

            {liveQuestions.length > 0 && (
              <div className="space-y-2 pt-1">
                {liveQuestions.map((qText, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800 flex items-start gap-2.5"
                  >
                    <span className="font-mono tabular-nums text-[11px] font-bold text-blue-600 dark:text-blue-400 pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-100 leading-snug">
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

      {/* Empty Initial State */}
      {!isLoadingPool && questions.length === 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 p-8 text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            İlana Özel Mülakat Soru Havuzunuz Hazır Bekliyor
          </h4>
          <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Yukarıdaki <strong>Soru Havuzunu Oluştur</strong> butonuna bastığınızda yapay zeka, seçili iş ilanındaki becerileri ayrıştırarak her biri için dinamik mülakat soruları ve <strong>En İyi Cevap İpuçları</strong> modülü oluşturur.
          </p>
        </div>
      )}

      {/* Filtered Empty State */}
      {!isLoadingPool &&
        questions.length > 0 &&
        filteredQuestions.length === 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-7 text-center space-y-2.5">
            <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
              Seçili filtrelere uyan soru bulunamadı.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedSkill('Tümü');
                  setSelectedDifficulty('Tümü');
                  setSearchQuery('');
                  setOnlyBookmarked(false);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-xs font-semibold text-slate-800 dark:text-zinc-100 cursor-pointer"
              >
                Filtreleri Temizle
              </button>
              {selectedSkill !== 'Tümü' && (
                <button
                  type="button"
                  onClick={() =>
                    void handleGeneratePool('append', selectedSkill)
                  }
                  disabled={isAppending}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {selectedSkill} İçin Soru Üret
                </button>
              )}
            </div>
          </div>
        )}

      {/* Question Pool List with Inline AI "En İyi Cevap İpuçları" Module */}
      {!isLoadingPool && filteredQuestions.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 divide-y divide-slate-200 dark:divide-zinc-800 overflow-hidden">
          {filteredQuestions.map((item, idx) => {
            const isExpanded = expandedTipsId === item.id;
            const isBookmarked = Boolean(bookmarkedIds[item.id]);
            const isPracticed = Boolean(practicedIds[item.id]);
            const isDeepening = deepeningId === item.id;
            const tips = item.bestAnswerTips;
            const skillMeta = extractedSkills.find(
              (s) => s.name.toLowerCase() === item.skill.toLowerCase()
            );

            return (
              <div key={item.id} className="transition-colors">
                {/* Question Row Header */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="font-mono tabular-nums text-xs font-bold text-slate-400 dark:text-zinc-500 pt-1 shrink-0 w-6">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      {/* Clean Unboxed Metadata Line */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-zinc-400">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          {item.skill}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.questionType}</span>
                        <span aria-hidden="true">·</span>
                        <span className={difficultyTextClass(item.difficulty)}>
                          Zorluk: {item.difficulty}
                        </span>
                        {skillMeta && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                skillMeta.inUserCV
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }
                            >
                              {skillMeta.inUserCV
                                ? "CV'nizde mevcut"
                                : "CV'de eksik beceri"}
                            </span>
                          </>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-snug">
                        {item.question}
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        <strong className="text-slate-700 dark:text-zinc-300">
                          Ölçülen Yetkinlik:
                        </strong>{' '}
                        {item.interviewerIntent}
                      </p>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center gap-1.5 shrink-0 pl-9 sm:pl-0">
                    <button
                      type="button"
                      onClick={() => void handleSpeakQuestion(item)}
                      disabled={loadingAudioId === item.id}
                      title={
                        speakingId === item.id
                          ? 'Seslendirmeyi durdur'
                          : 'Seçili AI mülakatçı sesiyle soruyu dinle'
                      }
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        speakingId === item.id
                          ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400'
                          : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400'
                      }`}
                    >
                      {loadingAudioId === item.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : speakingId === item.id ? (
                        <Square className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPracticedIds((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      title={
                        isPracticed
                          ? 'Pratik yapıldı işaretini kaldır'
                          : 'Pratik yapıldı olarak işaretle'
                      }
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        isPracticed
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                          : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setBookmarkedIds((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      title={isBookmarked ? 'Kayıttan çıkar' : 'Soruyu kaydet'}
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-400'
                          : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400'
                      }`}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedTipsId(isExpanded ? null : item.id)
                      }
                      className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        isExpanded
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-slate-800 dark:text-zinc-100 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>En İyi Cevap İpuçları</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded AI "En İyi Cevap İpuçları" Module */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-4 bg-slate-50/80 dark:bg-zinc-950/60 border-t border-slate-200/80 dark:border-zinc-800 space-y-5">
                    {/* Module Header + Copy Action */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          AI En İyi Cevap İpuçları Modülü — {item.skill}
                        </h5>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyTips(item)}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            Kopyalandı
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            İpuçlarını Kopyala
                          </>
                        )}
                      </button>
                    </div>

                    {/* Winning Strategy Summary */}
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                        Kazanma Stratejisi
                      </div>
                      <p className="text-xs sm:text-sm text-slate-900 dark:text-zinc-100 leading-relaxed font-medium">
                        {tips.summaryStrategy}
                      </p>
                    </div>

                    {/* Two-Column Structured Guidance (Flat hairline separation, zero nested card sandwiches) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t border-slate-200 dark:border-zinc-800">
                      {/* Must-Mention Key Points */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400">
                          Mutlaka Değinilmesi Gereken Noktalar
                        </div>
                        <ul className="space-y-2">
                          {tips.keyPoints.map((point, ptIdx) => (
                            <li
                              key={ptIdx}
                              className="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed flex items-start gap-2.5"
                            >
                              <span className="font-mono tabular-nums text-[11px] font-bold text-emerald-700 dark:text-emerald-400 pt-0.5 shrink-0">
                                {ptIdx + 1}.
                              </span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* CV Bridge + Power Keywords + Common Mistake */}
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-blue-800 dark:text-blue-400">
                            CV&apos;nizden Kurabileceğiniz Bağlantı
                          </div>
                          <p className="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed">
                            {tips.cvBridgeHint}
                          </p>
                        </div>

                        {tips.powerKeywords.length > 0 && (
                          <div className="space-y-1">
                            <div className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                              Öne Çıkarılacak Anahtar Terimler
                            </div>
                            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                              {tips.powerKeywords.join(' · ')}
                            </p>
                          </div>
                        )}

                        <div className="space-y-1">
                          <div className="text-xs font-bold text-rose-700 dark:text-rose-400">
                            Kaçınılması Gereken Kritik Hata
                          </div>
                          <p className="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed">
                            {tips.commonMistake}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Strong Spoken Opening Script */}
                    <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-1.5">
                      <div className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                        Önerilen Güçlü Açılış Cümlesi
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 dark:text-zinc-200 italic leading-relaxed">
                        &ldquo;{tips.modelAnswerOpening}&rdquo;
                      </p>
                    </div>

                    {/* Deepened STAR Breakdown & Personalized Revision (when generated) */}
                    {tips.starBreakdown && (
                      <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-3">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          CV&apos;nize Özel STAR Cevap Planı
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                          <div className="space-y-1">
                            <div className="font-bold text-blue-700 dark:text-blue-400">
                              S — Durum
                            </div>
                            <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                              {tips.starBreakdown.situation}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="font-bold text-indigo-700 dark:text-indigo-400">
                              T — Görev
                            </div>
                            <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                              {tips.starBreakdown.task}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="font-bold text-amber-700 dark:text-amber-400">
                              A — Eylem
                            </div>
                            <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                              {tips.starBreakdown.action}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="font-bold text-emerald-700 dark:text-emerald-400">
                              R — Sonuç
                            </div>
                            <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                              {tips.starBreakdown.result}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {tips.personalizedRevision && (
                      <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-1.5">
                        <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400">
                          AI Tarafından Güçlendirilmiş Kişisel Cevap Önerisi
                        </div>
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-zinc-100 leading-relaxed whitespace-pre-line">
                          {tips.personalizedRevision}
                        </p>
                      </div>
                    )}

                    {tips.followUpQuestions &&
                      tips.followUpQuestions.length > 0 && (
                        <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-1.5">
                          <div className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                            Gelebilecek Olası Takip Soruları
                          </div>
                          <ul className="space-y-1">
                            {tips.followUpQuestions.map((fq, fqIdx) => (
                              <li
                                key={fqIdx}
                                className="text-xs text-slate-600 dark:text-zinc-400"
                              >
                                {fqIdx + 1}. {fq}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {/* Live Streaming Preview while Voka deepens tips for this question */}
                    {isDeepening && (() => {
                      const liveStrategy = extractStreamingJsonString(
                        deepenStreamRaw,
                        'summaryStrategy'
                      );
                      const liveRevision = extractStreamingJsonString(
                        deepenStreamRaw,
                        'personalizedRevision'
                      );
                      return (
                        <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-blue-800 dark:text-blue-300">
                            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                            <span>
                              {deepenStreamStatus ||
                                'Voka kişiselleştirilmiş STAR cevabını yazıyor...'}
                            </span>
                          </div>
                          {liveStrategy && (
                            <p className="text-xs font-medium text-slate-800 dark:text-zinc-200 leading-relaxed">
                              {liveStrategy}
                              {!liveRevision && (
                                <span className="inline-block w-1.5 h-3 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                              )}
                            </p>
                          )}
                          {liveRevision && (
                            <p className="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed whitespace-pre-line pt-1.5 border-t border-blue-200/70 dark:border-blue-800/60">
                              {liveRevision}
                              <span className="inline-block w-1.5 h-3 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                            </p>
                          )}
                        </div>
                      );
                    })()}

                    {/* Candidate Draft + AI Deepen / Upgrade Control */}
                    <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 block">
                        Kendi Cevap Taslağını Yaz veya AI ile CV&apos;ne Özel STAR Planı Oluştur
                      </label>
                      <textarea
                        rows={2}
                        value={draftAnswers[item.id] || ''}
                        onChange={(e) =>
                          setDraftAnswers((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        placeholder="İsteğe bağlı: Bu soruya vereceğin kısa taslağı yaz; boş bırakırsan AI doğrudan CV'ne özel STAR cevap planı üretir..."
                        className="w-full p-3 text-xs rounded-xl bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-700 focus:outline-none focus:border-blue-600"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                          Yapay zeka cevabınızı STAR metoduna göre güçlendirir ve olası takip sorularını çıkarır.
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeepenTips(item)}
                          disabled={isDeepening}
                          className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isDeepening ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              AI İpuçları Derinleştiriliyor...
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-3.5 h-3.5" />
                              {draftAnswers[item.id]?.trim()
                                ? 'Taslağımı AI ile Güçlendir & STAR Çıkar'
                                : 'AI ile Detaylı STAR & Tam Cevap Üret'}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
