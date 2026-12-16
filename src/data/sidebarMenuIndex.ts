import { normalizeTrSearch } from './interviewJobPresets';

export type SidebarTabId = 'content' | 'design' | 'coach' | 'sections';

export type SidebarSearchActionType =
  | 'scroll-section'
  | 'open-mock-interview'
  | 'open-question-pool'
  | 'open-interview-guide'
  | 'open-career-roadmap'
  | 'open-sector-analysis'
  | 'open-job-matcher'
  | 'open-ats-radar'
  | 'open-cover-letter'
  | 'open-hr-templates'
  | 'open-kanban'
  | 'open-templates-gallery'
  | 'open-custom-template'
  | 'open-cert-scanner'
  | 'open-supporting-docs'
  | 'open-import-cv'
  | 'open-photo-cropper'
  | 'open-stories'
  | 'download-pdf'
  | 'download-png'
  | 'print-cv'
  | 'export-json'
  | 'import-json'
  | 'reset-cv'
  | 'restore-cv'
  | 'auto-balance-layout'
  | 'open-api-key';

export interface SidebarMenuItem {
  id: string;
  label: string;
  category:
    | 'CV İçeriği'
    | 'Renk & Stil'
    | 'Sırala & Dil'
    | 'Mülakat & AI'
    | 'Kariyer & Başvuru'
    | 'Dosya & İşlemler';
  description: string;
  keywords: string[];
  action: SidebarSearchActionType;
  targetTab?: SidebarTabId;
  headingMatch?: string;
}

export const SIDEBAR_MENU_ITEMS: SidebarMenuItem[] = [
  // ===================== CV İÇERİĞİ (13 BÖLÜM) =====================
  {
    id: 'sec-personal',
    label: 'Kişisel Bilgiler & İletişim',
    category: 'CV İçeriği',
    description: 'Ad soyad, unvan, e-posta, telefon, konum, LinkedIn ve fotoğraf',
    keywords: [
      'kişisel',
      'ad',
      'soyad',
      'isim',
      'unvan',
      'iletişim',
      'telefon',
      'numara',
      'mail',
      'eposta',
      'e-posta',
      'adres',
      'şehir',
      'konum',
      'linkedin',
      'github',
      'portfolyo',
      'web',
      'profil',
      'fotoğraf',
      'resim',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '1. Kişisel Bilgiler',
  },
  {
    id: 'sec-summary',
    label: 'Profil Özeti (Hakkımda)',
    category: 'CV İçeriği',
    description: 'Kısa profesyonel özet ve hedef cümlesi',
    keywords: [
      'özet',
      'hakkımda',
      'biyografi',
      'giriş',
      'profil özeti',
      'summary',
      'about',
      'hedef',
      'tanıtım',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '2. Profil Özeti',
  },
  {
    id: 'sec-education',
    label: 'Eğitim Bilgileri',
    category: 'CV İçeriği',
    description: 'Üniversite, bölüm, GNO / GPA, mezuniyet yılı ve dersler',
    keywords: [
      'eğitim',
      'okul',
      'üniversite',
      'bölüm',
      'fakülte',
      'lise',
      'yüksek lisans',
      'doktora',
      'mezuniyet',
      'gpa',
      'gno',
      'not ortalaması',
      'ortalama',
      'ders',
      'education',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '3. Eğitim Bilgileri',
  },
  {
    id: 'sec-experience',
    label: 'Deneyim & Stajlar',
    category: 'CV İçeriği',
    description: 'İş tecrübeleri, stajlar, görev tanımları ve başarılar',
    keywords: [
      'deneyim',
      'iş',
      'staj',
      'tecrübe',
      'şirket',
      'çalışma',
      'pozisyon',
      'görev',
      'experience',
      'intern',
      'kariyer',
      'geçmiş',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '4. Deneyim & Stajlar',
  },
  {
    id: 'sec-projects',
    label: 'Akademik & Kişisel Projeler',
    category: 'CV İçeriği',
    description: 'Bitirme projesi, TÜBİTAK, yazılım veya saha projeleri',
    keywords: [
      'proje',
      'projeler',
      'bitirme',
      'tübitak',
      'uygulama',
      'portfolyo',
      'akademik proje',
      'github',
      'project',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '5. Akademik & Kişisel Projeler',
  },
  {
    id: 'sec-certificates',
    label: 'Sertifikalar & Kurslar',
    category: 'CV İçeriği',
    description: 'Sertifika havuzu, online kurslar ve eğitim belgeleri',
    keywords: [
      'sertifika',
      'kurs',
      'eğitim belgesi',
      'udemy',
      'coursera',
      'btk',
      'certificate',
      'belge',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '6. Sertifikalar & Kurslar',
  },
  {
    id: 'sec-volunteering',
    label: 'Gönüllülük & Öğrenci Kulüpleri',
    category: 'CV İçeriği',
    description: 'STK çalışmaları, kulüp görevleri ve sosyal sorumluluk',
    keywords: [
      'gönüllü',
      'gönüllülük',
      'kulüp',
      'stk',
      'dernek',
      'topluluk',
      'vakıf',
      'sosyal sorumluluk',
      'liderlik',
      'volunteering',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '7. Gönüllülük Çalışmaları',
  },
  {
    id: 'sec-languages',
    label: 'Yabancı Diller',
    category: 'CV İçeriği',
    description: 'İngilizce, Almanca ve diğer dil seviyeleri (A1–C2)',
    keywords: [
      'dil',
      'yabancı dil',
      'ingilizce',
      'almanca',
      'fransızca',
      'ispanyolca',
      'yds',
      'ielts',
      'toefl',
      'seviye',
      'language',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '8. Yabancı Diller',
  },
  {
    id: 'sec-skills',
    label: 'Teknik & Kişisel Beceriler',
    category: 'CV İçeriği',
    description: 'Programlar, teknik araçlar ve kişisel yetkinlik grupları',
    keywords: [
      'beceri',
      'yetenek',
      'skill',
      'yetkinlik',
      'program',
      'araçlar',
      'excel',
      'python',
      'ofis',
      'teknik',
      'kişisel beceri',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '9. Teknik & Kişisel Beceri',
  },
  {
    id: 'sec-awards',
    label: 'Ödüller, Başarılar & Burslar',
    category: 'CV İçeriği',
    description: 'Dereceler, yarışmalar, hackathonlar ve başarı bursları',
    keywords: [
      'ödül',
      'başarı',
      'burs',
      'derece',
      'yarışma',
      'hackathon',
      'onur',
      'şeref',
      'award',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '10. Ödüller',
  },
  {
    id: 'sec-publications',
    label: 'Yayınlar, Patentler & Sunumlar',
    category: 'CV İçeriği',
    description: 'Makale, konferans bildirisi, tez ve patent kayıtları',
    keywords: [
      'yayın',
      'makale',
      'bildiri',
      'patent',
      'tez',
      'sunum',
      'konferans',
      'akademik',
      'publication',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '11. Yayınlar',
  },
  {
    id: 'sec-custom',
    label: 'Özel / Sektörel Bölümler',
    category: 'CV İçeriği',
    description: 'Ehliyet, askerlik, hobiler veya mesleğe özel ek alanlar',
    keywords: [
      'özel bölüm',
      'ek bilgi',
      'hobi',
      'ilgi alanı',
      'ehliyet',
      'askerlik',
      'sektörel',
      'custom',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '12. Özel / Sektörel Bölümler',
  },
  {
    id: 'sec-references',
    label: 'Referanslar',
    category: 'CV İçeriği',
    description: 'Akademik veya profesyonel referans kişileri',
    keywords: [
      'referans',
      'referanslar',
      'hoca',
      'yönetici',
      'tavsiye',
      'reference',
    ],
    action: 'scroll-section',
    targetTab: 'content',
    headingMatch: '13. Referanslar',
  },

  // ===================== RENK & STİL =====================
  {
    id: 'design-palettes',
    label: 'Hazır Renk Paletleri',
    category: 'Renk & Stil',
    description: '12 profesyonel CV renk teması',
    keywords: [
      'renk',
      'tema',
      'palet',
      'mavi',
      'lacivert',
      'siyah',
      'yeşil',
      'bordo',
      'color',
      'tasarım',
    ],
    action: 'scroll-section',
    targetTab: 'design',
    headingMatch: 'Hazır Renk Paletleri',
  },
  {
    id: 'design-custom-colors',
    label: 'Özel Renk Seçiciler',
    category: 'Renk & Stil',
    description: 'Başlık, vurgu, yan panel ve yazı rengini özelleştir',
    keywords: [
      'özel renk',
      'renk seç',
      'hex',
      'arka plan',
      'yazı rengi',
      'vurgu rengi',
    ],
    action: 'scroll-section',
    targetTab: 'design',
    headingMatch: 'Özel Renk Seçiciler',
  },
  {
    id: 'design-layout',
    label: 'Sayfa Mizanpajı & Düzen',
    category: 'Renk & Stil',
    description: 'Tek sütun ATS, yan panel, ızgara ve imza düzenleri',
    keywords: [
      'mizanpaj',
      'düzen',
      'layout',
      'iskelet',
      'sütun',
      'yan panel',
      'tek sütun',
      'kronolojik',
    ],
    action: 'scroll-section',
    targetTab: 'design',
    headingMatch: 'Sayfa Mizanpajı',
  },
  {
    id: 'design-fonts',
    label: 'Yazı Tipi (Font) Ayarları',
    category: 'Renk & Stil',
    description: '8 profesyonel tipografi eşleşmesi',
    keywords: [
      'yazı tipi',
      'font',
      'tipografi',
      'serif',
      'sans',
      'harf',
      'karakter',
    ],
    action: 'scroll-section',
    targetTab: 'design',
    headingMatch: 'Yazı Tipi Eşleşmesi',
  },
  {
    id: 'design-spacing',
    label: 'Boyut, Satır Aralığı & Boşluk',
    category: 'Renk & Stil',
    description: 'Punto büyüklüğü, satır yüksekliği ve sayfa kenar boşluğu',
    keywords: [
      'boyut',
      'punto',
      'boşluk',
      'kenar boşluğu',
      'satır aralığı',
      'sığdır',
      'taşma',
      'tek sayfa',
      'margin',
    ],
    action: 'scroll-section',
    targetTab: 'design',
    headingMatch: 'Boyut, Satır Aralığı',
  },
  {
    id: 'design-auto-balance',
    label: 'Sayfa Düzenini Otomatik Dengele',
    category: 'Renk & Stil',
    description: 'Satır aralığı ve yazı boyutunu optimize ederek sayfa boşluklarını homojen dağıt',
    keywords: [
      'dengele',
      'otomatik dengele',
      'sayfa düzeni',
      'boşluk',
      'homojen',
      'satır aralığı',
      'yazı boyutu',
      'sığdır',
      'taşma',
      'balance',
      'auto balance',
    ],
    action: 'auto-balance-layout',
  },
  {
    id: 'design-styles',
    label: 'Bölüm, Beceri & Dil Stilleri',
    category: 'Renk & Stil',
    description: 'Çubuk, nokta, rozet ve sertifika yerleşim stilleri',
    keywords: [
      'stil',
      'beceri stili',
      'dil göstergesi',
      'çubuk',
      'yıldız',
      'nokta',
      'fotoğraf şekli',
    ],
    action: 'scroll-section',
    targetTab: 'design',
    headingMatch: 'Bölüm, Beceri & Dil',
  },
  {
    id: 'design-qr',
    label: 'QR Kodlu Dijital Portfolyo',
    category: 'Renk & Stil',
    description: 'CV üzerine taranabilir QR kod ve link ekle',
    keywords: ['qr', 'karekod', 'qr kod', 'dijital portfolyo', 'link', 'barkod'],
    action: 'scroll-section',
    targetTab: 'design',
    headingMatch: 'QR Kodlu Dijital Portfolyo',
  },

  // ===================== SIRALA & DİL =====================
  {
    id: 'sections-language',
    label: 'CV Dili & İngilizceye Çevir',
    category: 'Sırala & Dil',
    description: 'Türkçe/İngilizce başlıklar ve tek tıkla tam CV çevirisi',
    keywords: [
      'çeviri',
      'çevir',
      'ingilizce',
      'türkçe',
      'translate',
      'dil değiştir',
      'global',
      'yurt dışı',
    ],
    action: 'scroll-section',
    targetTab: 'sections',
    headingMatch: 'CV Belge Dili',
  },
  {
    id: 'sections-order',
    label: 'Bölüm Sıralaması & Gizle/Göster',
    category: 'Sırala & Dil',
    description: 'Bölümleri sürükle-bırak ile sırala veya gizle',
    keywords: [
      'sırala',
      'sıralama',
      'sürükle',
      'gizle',
      'göster',
      'görünürlük',
      'bölüm sırası',
      'kapat',
      'aç',
    ],
    action: 'scroll-section',
    targetTab: 'sections',
    headingMatch: 'Sürükle-Bırak Bölüm Sıralaması',
  },

  // ===================== MÜLAKAT & AI =====================
  {
    id: 'ai-mock-interview',
    label: 'Sesli Mock Mülakat',
    category: 'Mülakat & AI',
    description: '15 sektör ve 58 meslekle canlı sesli AI mülakat simülasyonu',
    keywords: [
      'mülakat',
      'sesli',
      'mock',
      'prova',
      'röportaj',
      'mikrofon',
      'konuşma',
      'meslek',
      'sektör',
      'yapay zeka',
      'ai',
      'interview',
    ],
    action: 'open-mock-interview',
  },
  {
    id: 'ai-question-pool',
    label: 'Mülakat Soru Havuzu',
    category: 'Mülakat & AI',
    description: 'İlana ve mesleğe özel dinamik soru havuzu ve en iyi cevaplar',
    keywords: [
      'soru havuzu',
      'mülakat soruları',
      'teknik soru',
      'cevap ipucu',
      'sorular',
      'havuz',
    ],
    action: 'open-question-pool',
  },
  {
    id: 'ai-interview-guide',
    label: '5 Zorlu Mülakat Sorusu Rehberi',
    category: 'Mülakat & AI',
    description: 'STAR tekniği iskeleti, tuzak uyarıları ve örnek cevaplar',
    keywords: [
      'zorlu soru',
      '5 soru',
      'star',
      'davranışsal',
      'rehber',
      'hazırlık',
      'tuzak',
    ],
    action: 'open-interview-guide',
  },
  {
    id: 'ai-voka-assistant',
    label: 'Voka — Sesli & Yazılı Kariyer Asistanı',
    category: 'Mülakat & AI',
    description: 'CV ve kariyer sorularınız için sohbet & sesli AI asistanı',
    keywords: [
      'voka',
      'asistan',
      'sohbet',
      'chat',
      'danışman',
      'soru sor',
      'yardım',
      'yapay zeka',
    ],
    action: 'scroll-section',
    targetTab: 'coach',
    headingMatch: 'Voka —',
  },
  {
    id: 'ai-sidebar-interview-coach',
    label: 'Sektörel Mülakat Koçu (Yan Panel)',
    category: 'Mülakat & AI',
    description: 'CV tecrübelerinize özel yazılı soru-cevap ve puan analizi',
    keywords: [
      'koç',
      'simülasyon',
      'cevap analizi',
      'sektörel mülakat',
      'yazılı mülakat',
    ],
    action: 'scroll-section',
    targetTab: 'coach',
    headingMatch: 'Sektörel AI Mülakat Simülasyonu',
  },
  {
    id: 'ai-cv-review',
    label: 'Objektif CV Yorumu & Kariyer Tavsiyesi',
    category: 'Mülakat & AI',
    description: 'CV güçlü/zayıf yönleri ve gelişim önerileri',
    keywords: [
      'yorum',
      'eleştiri',
      'tavsiye',
      'değerlendirme',
      'incele',
      'feedback',
      'puanla',
    ],
    action: 'scroll-section',
    targetTab: 'coach',
    headingMatch: 'Oluşturulan CV Hakkında Objektif Yorum',
  },

  // ===================== KARİYER & BAŞVURU =====================
  {
    id: 'career-ats-radar',
    label: 'ATS Skor Radarı',
    category: 'Kariyer & Başvuru',
    description: 'Canlı ATS uyumluluk puanı ve otomatik hata kontrolü',
    keywords: [
      'ats',
      'skor',
      'puan',
      'radar',
      'hata',
      'kontrol',
      'okunabilirlik',
      'uyumluluk',
    ],
    action: 'open-ats-radar',
  },
  {
    id: 'career-job-matcher',
    label: 'İş İlanı Eşleştirme & Optimizasyon',
    category: 'Kariyer & Başvuru',
    description: 'İlan metnine göre eksik anahtar kelimeleri tespit et',
    keywords: [
      'ilan',
      'iş ilanı',
      'eşleştir',
      'anahtar kelime',
      'optimize',
      'karşılaştır',
      'uyum',
    ],
    action: 'open-job-matcher',
  },
  {
    id: 'career-roadmap',
    label: 'Kariyer Gelişim Haritası',
    category: 'Kariyer & Başvuru',
    description: 'Eksik beceri analizi ve 3 aşamalı kişisel gelişim planı',
    keywords: [
      'harita',
      'yol haritası',
      'roadmap',
      'eksik beceri',
      'gelişim',
      'plan',
      'kurs önerisi',
    ],
    action: 'open-career-roadmap',
  },
  {
    id: 'career-sector-analysis',
    label: 'Sektörel Yetkinlik Analizi',
    category: 'Kariyer & Başvuru',
    description: '6 eksenli güncel piyasa trendi ve radar grafiği',
    keywords: [
      'sektör',
      'trend',
      'piyasa',
      'grafik',
      'yetkinlik analizi',
      'sektörel analiz',
    ],
    action: 'open-sector-analysis',
  },
  {
    id: 'career-cover-letter',
    label: 'Ön Yazı & Başvuru E-postası',
    category: 'Kariyer & Başvuru',
    description: 'İlana özel profesyonel ön yazı (Cover Letter) oluştur',
    keywords: [
      'ön yazı',
      'cover letter',
      'niyet mektubu',
      'başvuru yazısı',
      'motivasyon',
      'mektup',
    ],
    action: 'open-cover-letter',
  },
  {
    id: 'career-hr-templates',
    label: 'İK Mail & LinkedIn Taslakları',
    category: 'Kariyer & Başvuru',
    description: 'Başvuru, takip, teşekkür ve LinkedIn mesaj şablonları',
    keywords: [
      'ik',
      'insan kaynakları',
      'mail taslağı',
      'mesaj',
      'linkedin mesaj',
      'takip maili',
      'teşekkür',
    ],
    action: 'open-hr-templates',
  },
  {
    id: 'career-kanban',
    label: 'Başvuru Takip Panosu (Kanban)',
    category: 'Kariyer & Başvuru',
    description: 'Başvurulan şirketleri ve mülakat aşamalarını takip et',
    keywords: [
      'başvuru',
      'pano',
      'kanban',
      'takip',
      'şirket',
      'süreç',
      'liste',
      'iş takibi',
    ],
    action: 'open-kanban',
  },
  {
    id: 'career-stories',
    label: 'Başarı Hikayeleri',
    category: 'Kariyer & Başvuru',
    description: 'İlham veren kariyer ve girişimcilik öyküleri',
    keywords: ['hikaye', 'başarı', 'lider', 'ilham', 'örnek', 'girişimci'],
    action: 'open-stories',
  },

  // ===================== DOSYA & CV İŞLEMLERİ =====================
  {
    id: 'ops-reset-cv',
    label: 'CV Bilgilerini Sıfırla',
    category: 'Dosya & İşlemler',
    description: 'Tüm CV alanlarını temizle (önceki veriler yedeklenir)',
    keywords: [
      'sıfırla',
      'temizle',
      'sil',
      'boşalt',
      'yeni başla',
      'reset',
      'clear',
      'boş cv',
    ],
    action: 'reset-cv',
  },
  {
    id: 'ops-restore-cv',
    label: 'CV Bilgilerini Geri Getir',
    category: 'Dosya & İşlemler',
    description: 'Sıfırlanan veya önceki CV bilgilerini tek tıkla geri yükle',
    keywords: [
      'geri getir',
      'geri al',
      'geri yükle',
      'kurtar',
      'eski bilgiler',
      'restore',
      'undo',
      'örnek veri',
    ],
    action: 'restore-cv',
  },
  {
    id: 'ops-templates-gallery',
    label: 'Şablon Galerisi (50+ Meslek)',
    category: 'Dosya & İşlemler',
    description: 'Her sektör ve meslek için hazır CV şablonlarını incele',
    keywords: [
      'şablon',
      'galeri',
      'template',
      'hazır cv',
      'meslek şablonu',
      'doktor',
      'avukat',
      'mühendis',
      'öğretmen',
      'mimar',
    ],
    action: 'open-templates-gallery',
  },
  {
    id: 'ops-custom-template',
    label: 'Kendi Şablonunu Tasarla',
    category: 'Dosya & İşlemler',
    description: 'Sıfırdan kendi özel CV şablonunu oluştur ve kaydet',
    keywords: ['özel şablon', 'şablon yap', 'kendi şablonum', 'tasarla'],
    action: 'open-custom-template',
  },
  {
    id: 'ops-photo-cropper',
    label: 'Fotoğraf Yükle & Kırp',
    category: 'Dosya & İşlemler',
    description: 'Profil fotoğrafı yükle, yakınlaştır ve kırp',
    keywords: [
      'fotoğraf',
      'resim',
      'kırp',
      'vesikalık',
      'profil fotoğrafı',
      'avatar',
    ],
    action: 'open-photo-cropper',
  },
  {
    id: 'ops-cert-scanner',
    label: 'Sertifika Yükle & Tara (OCR)',
    category: 'Dosya & İşlemler',
    description: 'Sertifika görselini/PDF dosyasını yapay zeka ile tara',
    keywords: ['sertifika tara', 'ocr', 'belge tara', 'sertifika yükle'],
    action: 'open-cert-scanner',
  },
  {
    id: 'ops-supporting-docs',
    label: 'Destekleyici PDF Belgeleri Ekle',
    category: 'Dosya & İşlemler',
    description: 'Transkript, portfolyo veya sertifika PDF dosyalarını birleştir',
    keywords: [
      'ek belge',
      'ek pdf',
      'transkript',
      'portfolyo pdf',
      'birleştir',
      'paket',
      'destekleyici',
    ],
    action: 'open-supporting-docs',
  },
  {
    id: 'ops-import-cv',
    label: 'PDF / Word CV İçe Aktar',
    category: 'Dosya & İşlemler',
    description: 'Mevcut PDF veya Word CV dosyanı otomatik olarak forma aktar',
    keywords: [
      'içe aktar',
      'pdf yükle',
      'word',
      'docx',
      'import',
      'mevcut cv',
      'aktar',
    ],
    action: 'open-import-cv',
  },
  {
    id: 'ops-download-pdf',
    label: 'Yüksek Çözünürlüklü PDF İndir',
    category: 'Dosya & İşlemler',
    description: '300 DPI netliğinde A4 PDF olarak bilgisayarınıza indirin',
    keywords: ['pdf', 'indir', 'download', 'çıktı', 'dışa aktar', 'export', 'a4'],
    action: 'download-pdf',
  },
  {
    id: 'ops-download-png',
    label: 'PNG Görsel Olarak İndir',
    category: 'Dosya & İşlemler',
    description: 'Aktif CV sayfasını yüksek kaliteli PNG görsel olarak indir',
    keywords: ['png', 'görsel indir', 'resim indir', 'fotoğraf indir'],
    action: 'download-png',
  },
  {
    id: 'ops-print-cv',
    label: 'Yazdır (Print)',
    category: 'Dosya & İşlemler',
    description: 'Tarayıcı yazdırma penceresini aç',
    keywords: ['yazdır', 'print', 'yazıcı', 'kağıt'],
    action: 'print-cv',
  },
  {
    id: 'ops-export-json',
    label: 'JSON Yedek İndir',
    category: 'Dosya & İşlemler',
    description: 'CV verilerinizi taşınabilir .json yedek dosyası olarak indir',
    keywords: ['yedek indir', 'json indir', 'yedekle', 'backup'],
    action: 'export-json',
  },
  {
    id: 'ops-import-json',
    label: 'JSON Yedek Yükle',
    category: 'Dosya & İşlemler',
    description: 'Daha önce aldığınız .json CV yedeğini geri yükleyin',
    keywords: ['yedek yükle', 'json yükle', 'yedekten aç'],
    action: 'import-json',
  },
  {
    id: 'ops-api-key',
    label: 'API Anahtarı (BYOK)',
    category: 'Dosya & İşlemler',
    description: 'Kendi Gemini API anahtarınızı ekleyin, güncelleyin veya silin',
    keywords: [
      'api',
      'api anahtarı',
      'anahtar',
      'key',
      'gemini',
      'byok',
      'token',
      'ayarlar',
    ],
    action: 'open-api-key',
  },
];

export function searchSidebarMenu(query: string): SidebarMenuItem[] {
  const normalized = normalizeTrSearch(query);
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const scored: { item: SidebarMenuItem; score: number }[] = [];

  for (const item of SIDEBAR_MENU_ITEMS) {
    const labelNorm = normalizeTrSearch(item.label);
    const catNorm = normalizeTrSearch(item.category);
    const descNorm = normalizeTrSearch(item.description);
    const kwNorms = item.keywords.map((k) => normalizeTrSearch(k));
    const combined = `${labelNorm} ${catNorm} ${descNorm} ${kwNorms.join(' ')}`;

    // Every typed word must match somewhere in label, category, description, or keywords
    const allTokensMatch = tokens.every((tok) => combined.includes(tok));
    if (!allTokensMatch) continue;

    let score = 0;

    if (labelNorm === normalized) score += 100;
    else if (labelNorm.startsWith(normalized)) score += 60;
    else if (labelNorm.includes(normalized)) score += 40;

    for (const kw of kwNorms) {
      if (kw === normalized) score += 50;
      else if (kw.startsWith(normalized)) score += 28;
      else if (kw.includes(normalized)) score += 16;
    }

    for (const tok of tokens) {
      if (labelNorm.startsWith(tok)) score += 18;
      else if (labelNorm.includes(tok)) score += 12;
      if (kwNorms.some((kw) => kw === tok)) score += 20;
      else if (kwNorms.some((kw) => kw.startsWith(tok))) score += 10;
      if (catNorm.includes(tok)) score += 6;
      if (descNorm.includes(tok)) score += 4;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.item);
}
