import { AIChatMessage, CVData, InterviewChatTurn } from '../types/cv';
import {
  computeTargetRoleMatch,
  getTargetRoleById,
  inferTargetRoleId,
} from './careerMatch';

export type EmotionalTonePreference =
  | 'auto'
  | 'soft'
  | 'balanced'
  | 'energetic';

export type ResolvedEmotionalTone = 'soft' | 'balanced' | 'energetic';

export type AnxietyLevel = 'high' | 'moderate' | 'low';

export interface StoredInterviewResult {
  score: number;
  verdictLabel?: string;
  sector?: string;
  timestamp: number;
}

export interface StoredProgressSignals {
  interviewResults: StoredInterviewResult[];
  interviewPrepSessions: number;
  roadmapMilestonePct: number;
  roadmapCompletedCount: number;
  roadmapTotalCount: number;
  roadmapMatchPct: number | null;
  roadmapGrowthDelta: number;
  updatedAt: number;
}

export interface EmotionalToneAnalysis {
  preference: EmotionalTonePreference;
  resolvedTone: ResolvedEmotionalTone;
  recommendedTone: ResolvedEmotionalTone;
  anxietyLevel: AnxietyLevel;
  anxietyLabel: string;
  resolvedToneLabel: string;
  reasonSummary: string;
  interviewAvgScore: number | null;
  interviewCount: number;
  roadmapMatchPct: number;
  roadmapMilestonePct: number;
  roadmapGrowthDelta: number;
  anxietyCueDetected: boolean;
}

const PROGRESS_SIGNALS_KEY = 'cv_studio_garm_emotional_signals_v1';
const SIGNALS_EVENT_NAME = 'garm-progress-signals-updated';

const DEFAULT_SIGNALS: StoredProgressSignals = {
  interviewResults: [],
  interviewPrepSessions: 0,
  roadmapMilestonePct: 0,
  roadmapCompletedCount: 0,
  roadmapTotalCount: 0,
  roadmapMatchPct: null,
  roadmapGrowthDelta: 0,
  updatedAt: 0,
};

export function readStoredProgressSignals(): StoredProgressSignals {
  try {
    const raw = localStorage.getItem(PROGRESS_SIGNALS_KEY);
    if (!raw) return { ...DEFAULT_SIGNALS };
    const parsed = JSON.parse(raw) as Partial<StoredProgressSignals> | null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_SIGNALS };
    }
    return {
      interviewResults: Array.isArray(parsed.interviewResults)
        ? parsed.interviewResults.filter(
            (r) => r && typeof r.score === 'number' && !Number.isNaN(r.score)
          )
        : [],
      interviewPrepSessions:
        typeof parsed.interviewPrepSessions === 'number'
          ? parsed.interviewPrepSessions
          : 0,
      roadmapMilestonePct:
        typeof parsed.roadmapMilestonePct === 'number'
          ? parsed.roadmapMilestonePct
          : 0,
      roadmapCompletedCount:
        typeof parsed.roadmapCompletedCount === 'number'
          ? parsed.roadmapCompletedCount
          : 0,
      roadmapTotalCount:
        typeof parsed.roadmapTotalCount === 'number'
          ? parsed.roadmapTotalCount
          : 0,
      roadmapMatchPct:
        typeof parsed.roadmapMatchPct === 'number'
          ? parsed.roadmapMatchPct
          : null,
      roadmapGrowthDelta:
        typeof parsed.roadmapGrowthDelta === 'number'
          ? parsed.roadmapGrowthDelta
          : 0,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return { ...DEFAULT_SIGNALS };
  }
}

function writeStoredProgressSignals(next: StoredProgressSignals): void {
  try {
    localStorage.setItem(PROGRESS_SIGNALS_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SIGNALS_EVENT_NAME));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export function subscribeProgressSignals(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(SIGNALS_EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(SIGNALS_EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

export function recordInterviewScore(entry: {
  score: number;
  verdictLabel?: string;
  sector?: string;
}): void {
  if (typeof entry.score !== 'number' || Number.isNaN(entry.score)) return;
  const current = readStoredProgressSignals();
  const nextList = [
    ...current.interviewResults,
    {
      score: Math.min(100, Math.max(0, Math.round(entry.score))),
      verdictLabel: entry.verdictLabel,
      sector: entry.sector,
      timestamp: Date.now(),
    },
  ].slice(-20);

  writeStoredProgressSignals({
    ...current,
    interviewResults: nextList,
    updatedAt: Date.now(),
  });
}

export function recordInterviewPrepActivity(): void {
  const current = readStoredProgressSignals();
  writeStoredProgressSignals({
    ...current,
    interviewPrepSessions: current.interviewPrepSessions + 1,
    updatedAt: Date.now(),
  });
}

export function recordRoadmapProgress(payload: {
  roadmapMatchPct: number;
  roadmapMilestonePct: number;
  roadmapCompletedCount: number;
  roadmapTotalCount: number;
  roadmapGrowthDelta?: number;
}): void {
  const current = readStoredProgressSignals();
  writeStoredProgressSignals({
    ...current,
    roadmapMatchPct: Math.min(100, Math.max(0, Math.round(payload.roadmapMatchPct))),
    roadmapMilestonePct: Math.min(
      100,
      Math.max(0, Math.round(payload.roadmapMilestonePct))
    ),
    roadmapCompletedCount: payload.roadmapCompletedCount,
    roadmapTotalCount: payload.roadmapTotalCount,
    roadmapGrowthDelta:
      typeof payload.roadmapGrowthDelta === 'number'
        ? payload.roadmapGrowthDelta
        : current.roadmapGrowthDelta,
    updatedAt: Date.now(),
  });
}

const ANXIETY_KEYWORDS = [
  'kaygı',
  'kaygi',
  'endişe',
  'endise',
  'korkuyor',
  'korku',
  'stres',
  'gergin',
  'panik',
  'başaramam',
  'basaramam',
  'iş bulamam',
  'is bulamam',
  'yetersiz',
  'geç kaldım',
  'gec kaldim',
  'umutsuz',
  'bunal',
  'çekiniyorum',
  'cekiniyorum',
  'belirsiz',
  'heyecanlanıyorum',
  'heyecanlaniyorum',
  'reddedil',
  'moralim bozuk',
];

const HIGH_MOMENTUM_KEYWORDS = [
  'hazırım',
  'hazirim',
  'enerjik',
  'harika',
  'başardım',
  'basardim',
  'teklif aldım',
  'teklif aldim',
  'mülakata çağrıldım',
  'mulakata cagrildim',
  'süper',
  'super',
  'motive',
  'güveniyorum',
  'guveniyorum',
];

export const TONE_LABELS: Record<ResolvedEmotionalTone, string> = {
  soft: 'Yumuşak & Sakin',
  balanced: 'Dengeli Mentor',
  energetic: 'Enerjik & Motive Edici',
};

export function analyzeEmotionalTone(params: {
  preference: EmotionalTonePreference;
  cvData: CVData;
  interviewTurns: InterviewChatTurn[];
  chatMessages: AIChatMessage[];
  storedSignals: StoredProgressSignals;
}): EmotionalToneAnalysis {
  const { preference, cvData, interviewTurns, chatMessages, storedSignals } =
    params;

  // 1. Live Career Roadmap match (always computed from live CV + any saved roadmap snapshot)
  const inferredRoleId = inferTargetRoleId(
    cvData.personal.title || '',
    'Yazılım, Bilişim & Teknoloji'
  );
  const liveMatch = computeTargetRoleMatch(
    cvData,
    getTargetRoleById(inferredRoleId),
    cvData.personal.title || ''
  );

  const roadmapMatchPct = liveMatch.overallMatchPct;
  const roadmapMilestonePct = storedSignals.roadmapMilestonePct;
  const roadmapGrowthDelta = storedSignals.roadmapGrowthDelta;

  // 2. Past Interview Results (combine persisted scores + current session evaluated turns)
  const sessionScores = interviewTurns
    .filter((t) => t.role === 'candidate' && typeof t.evaluation?.score === 'number')
    .map((t) => t.evaluation!.score);

  const persistedScores = storedSignals.interviewResults.map((r) => r.score);
  // Avoid double-counting if session scores were already persisted by using max length
  const allScores =
    persistedScores.length >= sessionScores.length
      ? persistedScores
      : [...persistedScores, ...sessionScores.slice(persistedScores.length)];

  const interviewCount = allScores.length;
  const interviewAvgScore =
    interviewCount > 0
      ? Math.round(
          allScores.reduce((acc, n) => acc + n, 0) / interviewCount
        )
      : null;

  // 3. Recent user chat tone cues (last 3 user messages)
  const recentUserText = chatMessages
    .filter((m) => m.role === 'user')
    .slice(-3)
    .map((m) => m.text.toLocaleLowerCase('tr-TR'))
    .join(' ');

  const anxietyCueDetected = ANXIETY_KEYWORDS.some((kw) =>
    recentUserText.includes(kw)
  );
  const momentumCueDetected = HIGH_MOMENTUM_KEYWORDS.some((kw) =>
    recentUserText.includes(kw)
  );

  // 4. Compute composite anxiety score (0 = calm/high-momentum, 100 = high career anxiety)
  let anxietyScore = 40; // neutral baseline

  if (anxietyCueDetected) {
    anxietyScore += 36;
  }
  if (momentumCueDetected && !anxietyCueDetected) {
    anxietyScore -= 22;
  }

  if (interviewAvgScore !== null) {
    if (interviewAvgScore < 55) anxietyScore += 24;
    else if (interviewAvgScore < 72) anxietyScore += 8;
    else if (interviewAvgScore >= 78) anxietyScore -= 20;
  }

  if (roadmapMatchPct < 45) {
    anxietyScore += 18;
  } else if (roadmapMatchPct >= 75) {
    anxietyScore -= 18;
  }

  if (roadmapMilestonePct >= 50 || roadmapGrowthDelta >= 6) {
    anxietyScore -= 12;
  }

  anxietyScore = Math.min(100, Math.max(0, anxietyScore));

  let anxietyLevel: AnxietyLevel = 'moderate';
  let recommendedTone: ResolvedEmotionalTone = 'balanced';
  let anxietyLabel = 'Dengeli';

  if (anxietyScore >= 60) {
    anxietyLevel = 'high';
    recommendedTone = 'soft';
    anxietyLabel = 'Yüksek Kaygı / Destek Odaklı';
  } else if (anxietyScore <= 32) {
    anxietyLevel = 'low';
    recommendedTone = 'energetic';
    anxietyLabel = 'Düşük Kaygı / Yüksek İvme';
  }

  const resolvedTone: ResolvedEmotionalTone =
    preference === 'auto' ? recommendedTone : preference;

  // Build concise, factual Turkish explanation grounded in actual signals
  let reasonSummary = '';
  if (preference !== 'auto') {
    reasonSummary =
      resolvedTone === 'soft'
        ? 'Manuel seçim: Voka daha yumuşak, yavaş ve sakinleştirici bir ses tonuyla yanıt verir.'
        : resolvedTone === 'energetic'
        ? 'Manuel seçim: Voka daha enerjik, canlı ve harekete geçirici bir ses tonuyla yanıt verir.'
        : 'Manuel seçim: Voka dengeli, net ve güven veren bir mentor tonuyla yanıt verir.';
  } else if (resolvedTone === 'soft') {
    if (anxietyCueDetected) {
      reasonSummary =
        'Mesajlarınızdaki kaygı/belirsizlik ipuçlarına göre Voka daha yumuşak ve sakinleştirici tona geçti.';
    } else if (interviewAvgScore !== null && interviewAvgScore < 55) {
      reasonSummary = `Mülakat ortalamanız (${interviewAvgScore}/100) sonrası cesaretlendirici ve yumuşak ses tonu seçildi.`;
    } else {
      reasonSummary = `Kariyer haritası uyumunuz (%${roadmapMatchPct}) başlangıç aşamasında; Voka baskısız ve yumuşak tonda eşlik ediyor.`;
    }
  } else if (resolvedTone === 'energetic') {
    if (interviewAvgScore !== null && interviewAvgScore >= 78) {
      reasonSummary = `Güçlü mülakat performansınız (${interviewAvgScore}/100) ve ilerlemenizle Voka enerjik tonda konuşuyor.`;
    } else {
      reasonSummary = `Kariyer haritası uyumunuz (%${roadmapMatchPct}) güçlü; Voka yüksek enerjili ve motive edici tonda eşlik ediyor.`;
    }
  } else {
    reasonSummary =
      interviewAvgScore !== null
        ? `Mülakat ortalamanız (${interviewAvgScore}/100) ve harita uyumunuz (%${roadmapMatchPct}) dengeli; Voka net mentor tonunda konuşuyor.`
        : `Kariyer haritası uyumunuza (%${roadmapMatchPct}) göre Voka dengeli ve güven verici mentor tonunda konuşuyor.`;
  }

  return {
    preference,
    resolvedTone,
    recommendedTone,
    anxietyLevel,
    anxietyLabel,
    resolvedToneLabel: TONE_LABELS[resolvedTone],
    reasonSummary,
    interviewAvgScore,
    interviewCount,
    roadmapMatchPct,
    roadmapMilestonePct,
    roadmapGrowthDelta,
    anxietyCueDetected,
  };
}
