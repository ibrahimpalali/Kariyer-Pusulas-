export type InterviewerVoiceName =
  | 'Fenrir'
  | 'Kore'
  | 'Charon'
  | 'Puck'
  | 'Zephyr';

export type InterviewerTone =
  | 'soft'
  | 'balanced'
  | 'formal'
  | 'energetic'
  | 'challenging';

export type InterviewerAccent =
  | 'tr-istanbul'
  | 'tr-warm'
  | 'en-us'
  | 'en-uk'
  | 'en-intl';

export type InterviewerPersonaId =
  | 'hr_director'
  | 'tech_lead'
  | 'startup_founder'
  | 'exec_mentor'
  | 'consulting_partner';

export interface InterviewerVoiceSettings {
  voiceName: InterviewerVoiceName;
  tone: InterviewerTone;
  accent: InterviewerAccent;
  persona: InterviewerPersonaId;
  speakingRate: number; // 0.75 - 1.35
}

export interface PersonaPreset {
  id: InterviewerPersonaId;
  label: string;
  roleSubtitle: string;
  description: string;
  defaultVoice: InterviewerVoiceName;
  defaultTone: InterviewerTone;
  defaultAccent: InterviewerAccent;
  defaultRate: number;
  previewTextTr: string;
  previewTextEn: string;
}

export const INTERVIEWER_PERSONAS: PersonaPreset[] = [
  {
    id: 'hr_director',
    label: 'Kurumsal İK Direktörü',
    roleSubtitle: 'Yapılandırılmış & Ölçülü',
    description:
      'Yetkinlik bazlı, kurumsal kültüre ve STAR metodolojisine odaklı sakin mülakat tarzı.',
    defaultVoice: 'Kore',
    defaultTone: 'formal',
    defaultAccent: 'tr-istanbul',
    defaultRate: 1.0,
    previewTextTr:
      'Merhaba, hoş geldiniz. Bugün CV’nizdeki deneyimlerin pozisyonumuzun beklentileriyle nasıl örtüştüğünü birlikte değerlendireceğiz.',
    previewTextEn:
      'Hello and welcome. Today we will explore how your past experiences align with the core competencies of this role.',
  },
  {
    id: 'tech_lead',
    label: 'Kıdemli Teknik Lider',
    roleSubtitle: 'Analitik & Derinleştirici',
    description:
      'Mimari kararları, problem çözme refleksini ve ölçülebilir çıktıları sorgulayan net stil.',
    defaultVoice: 'Charon',
    defaultTone: 'challenging',
    defaultAccent: 'tr-istanbul',
    defaultRate: 1.0,
    previewTextTr:
      'Selam, teknik mülakata hazırsan başlayalım. Projelerinde aldığın kritik kararların arkasındaki mühendislik gerekçelerini duymak istiyorum.',
    previewTextEn:
      'Hi there, let us dive right into the technical discussion. Walk me through the trade-offs behind your most challenging project.',
  },
  {
    id: 'startup_founder',
    label: 'Startup Kurucusu',
    roleSubtitle: 'Dinamik & Sonuç Odaklı',
    description:
      'Hızlı düşünen, inisiyatif alma ve belirsizlikte ürün çıkarma becerisini test eden tempolu ton.',
    defaultVoice: 'Puck',
    defaultTone: 'energetic',
    defaultAccent: 'tr-warm',
    defaultRate: 1.1,
    previewTextTr:
      'Harika bir enerjiyle başlayalım! Bana sıfırdan sahiplenip hızla sonuca ulaştırdığın bir işten bahseder misin?',
    previewTextEn:
      'Great to meet you! Tell me about a time you spotted an opportunity and shipped a real solution from scratch.',
  },
  {
    id: 'exec_mentor',
    label: 'Destekleyici Koç (Voka)',
    roleSubtitle: 'Yumuşak & Rehber',
    description:
      'Mülakat heyecanını azaltan, özgüven destekleyici ve yapıcı geri bildirim veren mentor tonu.',
    defaultVoice: 'Fenrir',
    defaultTone: 'soft',
    defaultAccent: 'tr-warm',
    defaultRate: 0.95,
    previewTextTr:
      'Hoş geldin, rahat ol ve derin bir nefes al. Birlikte güçlü yönlerini en net şekilde ortaya çıkaracağımız verimli bir prova yapacağız.',
    previewTextEn:
      'Welcome, take a steady breath. This is a safe space to sharpen your answers and highlight your strongest achievements.',
  },
  {
    id: 'consulting_partner',
    label: 'Global Strateji Partneri',
    roleSubtitle: 'Yüksek Standart & Keskin',
    description:
      'Üst düzey vaka analizi, liderlik ve stratejik etki bekleyen uluslararası yönetici üslubu.',
    defaultVoice: 'Zephyr',
    defaultTone: 'formal',
    defaultAccent: 'en-uk',
    defaultRate: 1.05,
    previewTextTr:
      'Görüşmemize hoş geldiniz. Karmaşık bir iş problemini yapılandırıp üst yönetime nasıl sunduğunuzu dinlemek isterim.',
    previewTextEn:
      'Good day, thank you for joining. I would like to hear how you structure ambiguous business problems and drive measurable impact.',
  },
];

export const INTERVIEWER_VOICES: {
  id: InterviewerVoiceName;
  label: string;
  timbre: string;
}[] = [
  { id: 'Fenrir', label: 'Fenrir', timbre: 'Kararlı & Dengeli' },
  { id: 'Kore', label: 'Kore', timbre: 'Net & Kurumsal' },
  { id: 'Charon', label: 'Charon', timbre: 'Derin & Otoriter' },
  { id: 'Puck', label: 'Puck', timbre: 'Canlı & Dinamik' },
  { id: 'Zephyr', label: 'Zephyr', timbre: 'Akıcı & Modern' },
];

export const INTERVIEWER_TONES: {
  id: InterviewerTone;
  label: string;
}[] = [
  { id: 'soft', label: 'Yumuşak' },
  { id: 'balanced', label: 'Dengeli' },
  { id: 'formal', label: 'Kurumsal' },
  { id: 'energetic', label: 'Enerjik' },
  { id: 'challenging', label: 'Sorgulayıcı' },
];

export const INTERVIEWER_ACCENTS: {
  id: InterviewerAccent;
  label: string;
  shortLabel: string;
  isEnglishPreview: boolean;
}[] = [
  {
    id: 'tr-istanbul',
    label: 'İstanbul Türkçesi (Diksiyon)',
    shortLabel: 'TR Standart',
    isEnglishPreview: false,
  },
  {
    id: 'tr-warm',
    label: 'Doğal & Samimi Türkçe',
    shortLabel: 'TR Doğal',
    isEnglishPreview: false,
  },
  {
    id: 'en-us',
    label: 'Amerikan Aksanı (US)',
    shortLabel: 'EN-US',
    isEnglishPreview: true,
  },
  {
    id: 'en-uk',
    label: 'İngiliz Aksanı (British)',
    shortLabel: 'EN-UK',
    isEnglishPreview: true,
  },
  {
    id: 'en-intl',
    label: 'Global Kurumsal Aksan',
    shortLabel: 'Global',
    isEnglishPreview: true,
  },
];

export const DEFAULT_INTERVIEWER_VOICE_SETTINGS: InterviewerVoiceSettings = {
  voiceName: 'Fenrir',
  tone: 'balanced',
  accent: 'tr-istanbul',
  persona: 'exec_mentor',
  speakingRate: 1.0,
};

const STORAGE_KEY = 'cv_studio_interviewer_voice_v1';

export function loadInterviewerVoiceSettings(): InterviewerVoiceSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INTERVIEWER_VOICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<InterviewerVoiceSettings> | null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_INTERVIEWER_VOICE_SETTINGS;
    }
    const rate = Number(parsed.speakingRate);
    return {
      voiceName: INTERVIEWER_VOICES.some((v) => v.id === parsed.voiceName)
        ? (parsed.voiceName as InterviewerVoiceName)
        : DEFAULT_INTERVIEWER_VOICE_SETTINGS.voiceName,
      tone: INTERVIEWER_TONES.some((t) => t.id === parsed.tone)
        ? (parsed.tone as InterviewerTone)
        : DEFAULT_INTERVIEWER_VOICE_SETTINGS.tone,
      accent: INTERVIEWER_ACCENTS.some((a) => a.id === parsed.accent)
        ? (parsed.accent as InterviewerAccent)
        : DEFAULT_INTERVIEWER_VOICE_SETTINGS.accent,
      persona: INTERVIEWER_PERSONAS.some((p) => p.id === parsed.persona)
        ? (parsed.persona as InterviewerPersonaId)
        : DEFAULT_INTERVIEWER_VOICE_SETTINGS.persona,
      speakingRate:
        Number.isFinite(rate) && rate >= 0.75 && rate <= 1.35
          ? Math.round(rate * 20) / 20
          : 1.0,
    };
  } catch {
    return DEFAULT_INTERVIEWER_VOICE_SETTINGS;
  }
}

export function saveInterviewerVoiceSettings(
  settings: InterviewerVoiceSettings
): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
