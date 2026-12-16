import { ChatMode } from '../types/cv';
import { safeLocalStorageGet, safeLocalStorageSet } from './safeJson';
import { normalizeTurkishText } from './careerMatch';

export const GARM_QA_HISTORY_STORAGE_KEY =
  'kariyer_pusulasi_garm_qa_history_v1';

export type GarmHistoryTopic =
  | 'Kariyer Stratejisi'
  | 'Sektörel Trendler'
  | 'CV Eleştirisi'
  | 'Mülakat & Başvuru'
  | 'Etkinlik & Ağ'
  | 'CV İçerik';

export interface GarmQAHistoryItem {
  id: string;
  question: string;
  answer: string;
  topic: GarmHistoryTopic;
  mode: ChatMode;
  keywords: string[];
  createdAt: string;
  pinned: boolean;
}

const TURKISH_STOPWORDS = new Set([
  've',
  'veya',
  'ile',
  'icin',
  'ama',
  'fakat',
  'ancak',
  'gibi',
  'kadar',
  'daha',
  'en',
  'cok',
  'az',
  'bir',
  'bu',
  'su',
  'o',
  'ben',
  'benim',
  'bana',
  'sen',
  'senin',
  'biz',
  'siz',
  'nasil',
  'neden',
  'ne',
  'hangi',
  'kim',
  'mi',
  'mu',
  'misin',
  'musun',
  'var',
  'yok',
  'olan',
  'olarak',
  'gore',
  'hakkinda',
  'konusunda',
  'ilgili',
  'once',
  'sonra',
  'simdi',
  'suan',
  'yapabilir',
  'misiniz',
  'olur',
  'ederim',
  'lutfen',
  'bana',
  'bunu',
  'sence',
  'konustuk',
  'konusmustuk',
  'hatirlat',
  'hatirliyor',
]);

export function detectHistoryTopic(
  question: string,
  mode: ChatMode
): GarmHistoryTopic {
  const norm = normalizeTurkishText(question);
  if (
    mode === 'trend_compare' ||
    norm.includes('piyasa') ||
    norm.includes('trend') ||
    norm.includes('sektor') ||
    norm.includes('aranan')
  ) {
    return 'Sektörel Trendler';
  }
  if (
    mode === 'objective_critique' ||
    norm.includes('elestir') ||
    norm.includes('yorum') ||
    norm.includes('eksik') ||
    norm.includes('ats')
  ) {
    return 'CV Eleştirisi';
  }
  if (
    mode === 'live_events' ||
    norm.includes('bootcamp') ||
    norm.includes('hackathon') ||
    norm.includes('etkinlik') ||
    norm.includes('zirve') ||
    norm.includes('network')
  ) {
    return 'Etkinlik & Ağ';
  }
  if (
    norm.includes('mulakat') ||
    norm.includes('staj') ||
    norm.includes('basvuru') ||
    norm.includes('is bul') ||
    norm.includes('maas') ||
    norm.includes('teklif')
  ) {
    return 'Mülakat & Başvuru';
  }
  if (
    mode === 'career_venting' ||
    norm.includes('strateji') ||
    norm.includes('yol harita') ||
    norm.includes('kariyer') ||
    norm.includes('gelecek') ||
    norm.includes('kaygi') ||
    norm.includes('plan') ||
    norm.includes('hedef') ||
    norm.includes('marka')
  ) {
    return 'Kariyer Stratejisi';
  }
  return 'CV İçerik';
}

export function extractKeywords(text: string): string[] {
  const norm = normalizeTurkishText(text);
  const tokens = norm
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 3 && !TURKISH_STOPWORDS.has(tok));

  const unique: string[] = [];
  for (const tok of tokens) {
    if (!unique.includes(tok)) {
      unique.push(tok);
    }
    if (unique.length >= 10) break;
  }
  return unique;
}

export function isRecallIntentQuery(question: string): boolean {
  const norm = normalizeTurkishText(question);
  return (
    norm.includes('ne konusmustuk') ||
    norm.includes('ne konustuk') ||
    norm.includes('daha once') &&
      (norm.includes('konus') ||
        norm.includes('sor') ||
        norm.includes('demistin') ||
        norm.includes('hatirlat') ||
        norm.includes('soyledin')) ||
    norm.includes('gecen sefer') ||
    norm.includes('onceki konusma') ||
    norm.includes('gecmis konusma') ||
    norm.includes('hatirlatir misin') ||
    norm.includes('hatirlat')
  );
}

export function loadGarmQAHistory(): GarmQAHistoryItem[] {
  try {
    const raw = safeLocalStorageGet(GARM_QA_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof item.question === 'string' &&
          typeof item.answer === 'string'
      )
      .map((item) => ({
        id: String(item.id || `qa-${Date.now()}`),
        question: String(item.question).trim(),
        answer: String(item.answer).trim(),
        topic: (item.topic as GarmHistoryTopic) || 'Kariyer Stratejisi',
        mode: (item.mode as ChatMode) || 'career_venting',
        keywords: Array.isArray(item.keywords)
          ? item.keywords.map((k: unknown) => String(k))
          : extractKeywords(String(item.question)),
        createdAt:
          typeof item.createdAt === 'string'
            ? item.createdAt
            : new Date().toISOString(),
        pinned: Boolean(item.pinned),
      }))
      .slice(0, 60);
  } catch {
    return [];
  }
}

export function saveGarmQAHistory(items: GarmQAHistoryItem[]): void {
  const trimmed = items.slice(0, 60);
  safeLocalStorageSet(GARM_QA_HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
}

export function createGarmQAEntry(params: {
  question: string;
  answer: string;
  mode: ChatMode;
}): GarmQAHistoryItem {
  const cleanQuestion = params.question.trim();
  const cleanAnswer = params.answer.trim();
  const topic = detectHistoryTopic(cleanQuestion, params.mode);
  return {
    id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question: cleanQuestion,
    answer: cleanAnswer,
    topic,
    mode: params.mode,
    keywords: extractKeywords(`${cleanQuestion} ${topic}`),
    createdAt: new Date().toISOString(),
    pinned: false,
  };
}

export function selectRelevantHistoryForPrompt(
  query: string,
  history: GarmQAHistoryItem[],
  maxItems = 10
): GarmQAHistoryItem[] {
  if (history.length === 0) return [];
  const queryKeywords = extractKeywords(query);
  const normQuery = normalizeTurkishText(query);

  const scored = history.map((item, idx) => {
    let score = item.pinned ? 3 : 0;
    // Recency bonus (most recent entries get slight priority)
    score += Math.max(0, 4 - idx * 0.25);

    const hay = normalizeTurkishText(
      `${item.question} ${item.topic} ${item.keywords.join(' ')} ${item.answer.slice(0, 260)}`
    );

    for (const kw of queryKeywords) {
      if (hay.includes(kw)) {
        score += 5;
      }
    }
    if (
      normQuery &&
      normalizeTurkishText(item.topic)
        .split(/\s+/)
        .some((part) => part.length >= 4 && normQuery.includes(part))
    ) {
      score += 4;
    }

    return { item, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxItems)
    .map((entry) => entry.item);
}

export function formatTurkishHistoryDate(isoString: string): string {
  try {
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
