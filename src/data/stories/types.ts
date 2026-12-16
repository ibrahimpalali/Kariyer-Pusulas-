export type StorySector =
  | 'all'
  | 'teknoloji-yz'
  | 'e-ticaret-otomotiv'
  | 'finans-yatirim'
  | 'marka-perakende'
  | 'medya-eglence'
  | 'bilim-saglik'
  | 'turkiye-global';

export interface TimelineMilestone {
  year: string;
  title: string;
  detail: string;
}

export interface CareerLesson {
  title: string;
  detail: string;
}

export interface BiographyChapter {
  heading: string;
  content: string;
}

export interface BusinessLeaderStory {
  id: string;
  accessionNo: string;
  name: string;
  monogram: string;
  photoUrl?: string;
  role: string;
  company: string;
  sector: Exclude<StorySector, 'all'>;
  sectorLabel: string;
  country: string;
  era: string;
  birthInfo: string;
  education: string;
  readTimeMinutes: number;
  accentHex: string;
  plateTheme: 'lapis' | 'bronze' | 'forest' | 'charcoal' | 'burgundy' | 'teal';
  headline: string;
  netImpactStat: string;
  shortSummary: string;
  biographyChapters: BiographyChapter[];
  turningPoint: string;
  setbackOvercome: string;
  careerTimeline: TimelineMilestone[];
  signatureQuote: string;
  cvAndCareerLessons: CareerLesson[];
  keyTraits: string[];
}

export const STORY_SECTORS: {
  id: StorySector;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: 'all',
    label: 'Tümü',
    shortDesc: '7 farklı sektörden 50 dünya liderinin tam biyografileri',
  },
  {
    id: 'teknoloji-yz',
    label: 'Teknoloji ve Yapay Zeka',
    shortDesc: 'Kişisel bilgisayardan yapay zeka çiplerine ve küresel yazılımlara yön veren kurucular',
  },
  {
    id: 'e-ticaret-otomotiv',
    label: 'E-Ticaret, Sanayi ve Otomotiv',
    shortDesc: 'Üretim hatlarını, lojistiği, uzayı ve küresel ticareti yeniden inşa eden endüstri öncüleri',
  },
  {
    id: 'finans-yatirim',
    label: 'Finans, Yatırım ve Yönetim',
    shortDesc: 'Değer yatırımı, kurumsal strateji ve küresel sermaye yönetiminde ekol oluşturan liderler',
  },
  {
    id: 'marka-perakende',
    label: 'Marka, Moda ve Perakende',
    shortDesc: 'Gündelik tüketim alışkanlıklarını küresel ikon markalara dönüştüren girişimciler',
  },
  {
    id: 'medya-eglence',
    label: 'Medya, Oyun ve Eğlence',
    shortDesc: 'Yayıncılık, sinema, dijital akış ve oyun dünyasında yeni çağ açan hikaye anlatıcıları',
  },
  {
    id: 'bilim-saglik',
    label: 'Bilim, Sağlık ve Sosyal Etki',
    shortDesc: 'Tıpta çığır açan buluşlar ve toplumsal fayda odaklı küresel dönüşüm öncüleri',
  },
  {
    id: 'turkiye-global',
    label: 'Türkiye’den Dünyaya',
    shortDesc: 'Türkiye’den çıkıp uluslararası pazarda marka, sanayi ve teknoloji liderliği kuran isimler',
  },
];
