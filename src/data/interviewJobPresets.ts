export type InterviewSectorId =
  | 'all'
  | 'yazilim'
  | 'saglik'
  | 'muhendislik'
  | 'mimarlik'
  | 'hukuk'
  | 'finans'
  | 'satis'
  | 'pazarlama'
  | 'egitim'
  | 'uretim'
  | 'turizm'
  | 'ik'
  | 'tarim'
  | 'hizmet'
  | 'akademik';

export interface InterviewSectorOption {
  id: InterviewSectorId;
  label: string;
}

export interface InterviewJobPreset {
  id: string;
  sectorId: Exclude<InterviewSectorId, 'all'>;
  sectorLabel: string;
  label: string;
  keywords: string[];
  text: string;
}

export const INTERVIEW_SECTORS: InterviewSectorOption[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'yazilim', label: 'Yazılım & Bilişim' },
  { id: 'saglik', label: 'Sağlık & Klinik' },
  { id: 'muhendislik', label: 'Mühendislik & Ar-Ge' },
  { id: 'mimarlik', label: 'Mimarlık & İnşaat' },
  { id: 'hukuk', label: 'Hukuk & Kamu' },
  { id: 'finans', label: 'Finans, Banka & Sigorta' },
  { id: 'satis', label: 'Satış, Perakende & Gayrimenkul' },
  { id: 'pazarlama', label: 'Pazarlama, Medya & Tasarım' },
  { id: 'egitim', label: 'Eğitim, Öğretmenlik & Spor' },
  { id: 'uretim', label: 'Üretim, Lojistik & Teknik' },
  { id: 'turizm', label: 'Turizm, Gastronomi & Havacılık' },
  { id: 'ik', label: 'İK, Yönetim & Danışmanlık' },
  { id: 'tarim', label: 'Gıda, Tarım & Çevre' },
  { id: 'hizmet', label: 'Güzellik, Bakım & Sosyal Hizmet' },
  { id: 'akademik', label: 'Akademik & İlk Staj' },
];

export const INTERVIEW_JOB_PRESETS: InterviewJobPreset[] = [
  // ===================== 1. YAZILIM & BİLİŞİM =====================
  {
    id: 'software-fullstack',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'Full-Stack Yazılım Mühendisi',
    keywords: ['full stack', 'fullstack', 'yazılım', 'software', 'react', 'node', 'typescript', 'web', 'developer'],
    text: `Pozisyon: Full-Stack Yazılım Mühendisi / Geliştirici
Aranan Nitelikler:
- React, TypeScript, Node.js ve REST/GraphQL API geliştirme süreçlerinde aktif proje deneyimi,
- İlişkisel (PostgreSQL / SQL) ve NoSQL veritabanı tasarımı, indeksleme ve performans optimizasyonu,
- Git, Docker, CI/CD, birim testi (Unit/Integration Test) ve Agile/Scrum ekip çalışmasına yatkınlık,
- Yüksek trafikli sistemlerde hata ayıklama, temiz kod (Clean Code), güvenlik ve teknik dokümantasyon becerisi.`,
  },
  {
    id: 'software-frontend',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'Frontend Geliştirici',
    keywords: ['frontend', 'front-end', 'arayüz', 'react', 'next.js', 'vue', 'angular', 'css', 'tailwind', 'javascript'],
    text: `Pozisyon: Frontend Yazılım Geliştirici (React / TypeScript)
Aranan Nitelikler:
- Modern JavaScript (ES6+), TypeScript, React / Next.js ve durum yönetimi (State Management) konularında güçlü hakimiyet,
- Responsive tasarım, erişilebilirlik (WCAG), Core Web Vitals performans optimizasyonu ve tasarım sistemleri deneyimi,
- API entegrasyonları, hata yönetimi, tarayıcı uyumluluğu ve UI/UX tasarımcılarla yakın iş birliği tecrübesi.`,
  },
  {
    id: 'software-backend',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'Backend Yazılım Mühendisi',
    keywords: ['backend', 'back-end', 'java', 'spring', 'c#', '.net', 'go', 'python', 'mikroservis', 'api', 'sunucu'],
    text: `Pozisyon: Backend Yazılım Mühendisi (Mikroservis & API)
Aranan Nitelikler:
- Java/Spring Boot, C#/.NET, Node.js, Python veya Go ile ölçeklenebilir backend servisleri geliştirme deneyimi,
- Veritabanı şema tasarımı, sorgu optimizasyonu, önbellekleme (Redis) ve mesaj kuyrukları (Kafka / RabbitMQ) bilgisi,
- Kimlik doğrulama (OAuth2/JWT), güvenlik prensipleri, loglama/izleme ve yüksek erişilebilirlik mimarisi tecrübesi.`,
  },
  {
    id: 'software-mobile',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'Mobil Uygulama Geliştirici',
    keywords: ['mobil', 'mobile', 'ios', 'android', 'swift', 'kotlin', 'flutter', 'react native'],
    text: `Pozisyon: Mobil Uygulama Geliştirici (iOS / Android / Flutter / React Native)
Aranan Nitelikler:
- Swift/Kotlin veya Flutter/React Native ile üretim ortamında yayınlanmış mobil uygulama deneyimi,
- Offline-first mimari, yerel depolama, push bildirimleri, bellek/pil optimizasyonu ve akıcı animasyon bilgisi,
- App Store / Google Play yayın süreçleri, crash analizi ve REST API entegrasyonlarına hakimiyet.`,
  },
  {
    id: 'data-scientist',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'Veri Analisti & Veri Bilimci',
    keywords: ['veri', 'data', 'analist', 'scientist', 'sql', 'python', 'power bi', 'tableau', 'istatistik', 'bi'],
    text: `Pozisyon: Veri Analisti / Veri Bilimci (Data Analyst & Scientist)
Aranan Nitelikler:
- İleri SQL, Python (Pandas, NumPy, Scikit-learn) ve Power BI / Tableau ile KPI panosu ve raporlama deneyimi,
- İstatistiksel modelleme, A/B testi tasarımı, müşteri segmentasyonu ve tahminleme (forecasting) becerisi,
- Karmaşık veri bulgularını iş birimlerine ve üst yönetime aksiyon alınabilir içgörülerle sunabilme yetkinliği.`,
  },
  {
    id: 'ai-ml-engineer',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'Yapay Zeka & ML Mühendisi',
    keywords: ['yapay zeka', 'ai', 'machine learning', 'ml', 'deep learning', 'llm', 'nlp', 'computer vision', 'pytorch'],
    text: `Pozisyon: Yapay Zeka & Makine Öğrenmesi Mühendisi (AI / ML Engineer)
Aranan Nitelikler:
- PyTorch/TensorFlow ile model eğitimi, ince ayar (fine-tuning), RAG sistemleri ve LLM entegrasyon deneyimi,
- Veri temizleme, özellik mühendisliği, model değerlendirme metrikleri (precision, recall, hallucination kontrolü) bilgisi,
- MLOps, model servisleştirme (FastAPI/Docker), gecikme ve maliyet optimizasyonu konularında pratik tecrübe.`,
  },
  {
    id: 'devops-cloud',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'DevOps & Bulut Mühendisi',
    keywords: ['devops', 'cloud', 'bulut', 'aws', 'gcp', 'azure', 'kubernetes', 'docker', 'terraform', 'linux', 'sre'],
    text: `Pozisyon: DevOps / Bulut Sistemleri & SRE Mühendisi
Aranan Nitelikler:
- Linux sistem yönetimi, Docker, Kubernetes ve AWS / Azure / GCP bulut altyapılarında operasyon deneyimi,
- CI/CD boru hatları (GitHub Actions, GitLab CI, Jenkins) ve Infrastructure as Code (Terraform / Ansible) hakimiyeti,
- Prometheus/Grafana izleme, olay müdahalesi (incident response), yedekleme ve felaket kurtarma süreçleri bilgisi.`,
  },
  {
    id: 'cybersecurity',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'Siber Güvenlik Uzmanı',
    keywords: ['siber', 'güvenlik', 'security', 'soc', 'pentest', 'sızma', 'siem', 'iso 27001', 'ağ', 'network'],
    text: `Pozisyon: Siber Güvenlik & SOC Analisti / Sızma Testi Uzmanı
Aranan Nitelikler:
- Ağ güvenliği, OWASP Top 10 uygulama zafiyetleri, SIEM/SOAR log analizi ve olay müdahale (Incident Response) tecrübesi,
- Zafiyet taraması, sızma testi metodolojileri, kimlik erişim yönetimi (IAM) ve güvenlik sıkılaştırma bilgisi,
- ISO 27001, KVKK teknik tedbirleri ve kritik güvenlik olaylarında hızlı kök neden analizi yapabilme becerisi.`,
  },
  {
    id: 'qa-automation',
    sectorId: 'yazilim',
    sectorLabel: 'Yazılım & Bilişim',
    label: 'QA / Yazılım Test Uzmanı',
    keywords: ['qa', 'test', 'otomasyon', 'selenium', 'cypress', 'playwright', 'kalite', 'bug', 'tester'],
    text: `Pozisyon: Yazılım Kalite Güvence (QA) & Test Otomasyon Mühendisi
Aranan Nitelikler:
- Test senaryosu tasarımı, regresyon/duman testi, hata yaşam döngüsü (Jira) ve Agile kalite süreçlerine hakimiyet,
- Playwright, Cypress, Selenium veya Appium ile arayüz testi ve Postman/RestAssured ile API testi otomasyonu,
- Yük/performans testi, edge-case analizi ve yazılım geliştirme ekibiyle kaliteli sürüm çıkarma deneyimi.`,
  },

  // ===================== 2. SAĞLIK & KLİNİK =====================
  {
    id: 'doctor',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Doktor (Pratisyen / Uzman)',
    keywords: ['doktor', 'hekim', 'tıp', 'klinik', 'hastane', 'acil', 'uzman', 'pratisyen', 'cerrah'],
    text: `Pozisyon: Pratisyen / Uzman Hekim (Hastane & Klinik Hizmetleri)
Aranan Nitelikler:
- Kanıta dayalı tıp ilkeleri doğrultusunda tanı, ayırıcı tanı, tedavi planlaması ve hasta takibi yetkinliği,
- Acil ve yüksek stresli klinik durumlarda soğukkanlı triyaj, hızlı karar alma ve multidisipliner konsültasyon becerisi,
- Hasta ve hasta yakınıyla empatik, anlaşılır iletişim, tıbbi etik, hasta mahremiyeti ve kayıt doğruluğuna özen.`,
  },
  {
    id: 'dentist',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Diş Hekimi',
    keywords: ['diş', 'dentist', 'ortodonti', 'implant', 'endodonti', 'ağız', 'poliklinik'],
    text: `Pozisyon: Diş Hekimi (Ağız ve Diş Sağlığı Kliniği)
Aranan Nitelikler:
- Restoratif, endodontik, protetik ve koruyucu diş hekimliği uygulamalarında klinik el becerisi ve tedavi planlaması,
- Dijital radyografi/panoramik görüntüleme yorumlama, sterilizasyon ve enfeksiyon kontrol protokollerine tam uyum,
- Diş hekimi korkusu olan hastalarla güven verici iletişim, tedavi seçeneklerini şeffaf biçimde aktarma becerisi.`,
  },
  {
    id: 'nurse',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Hemşire / Yoğun Bakım',
    keywords: ['hemşire', 'ebe', 'yoğun bakım', 'acil', 'ameliyathane', 'servis', 'hasta bakım', 'nurse'],
    text: `Pozisyon: Klinik / Yoğun Bakım / Acil Servis Hemşiresi
Aranan Nitelikler:
- Vital bulgu takibi, güvenli ilaç uygulamaları, damar yolu/invaziv işlem asiste etme ve enfeksiyon önleme hakimiyeti,
- Vardiyalı çalışma düzeninde hasta devir-teslimi (SBAR), acil müdahale hazırlığı ve hekim ekibiyle koordinasyon,
- Hasta güvenliği (düşme, basınç yarası, kimlik doğrulama) ve hasta yakınlarıyla sabırlı, şefkatli iletişim.`,
  },
  {
    id: 'pharmacist',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Eczacı',
    keywords: ['eczacı', 'eczane', 'ilaç', 'farmakoloji', 'ruhsatlandırma', 'farmakovijilans', 'pharmacy'],
    text: `Pozisyon: Klinik / Hastane / Serbest veya İlaç Sektörü Eczacısı
Aranan Nitelikler:
- İlaç-ilaç ve ilaç-besin etkileşimleri, doz kontrolü, akılcı ilaç kullanımı ve farmakovijilans süreçlerine hakimiyet,
- Reçete değerlendirme, soğuk zincir/stok yönetimi, GMP/GDP kalite standartları ve Sağlık Bakanlığı mevzuatı bilgisi,
- Hastalara tedavi uyuncu konusunda açık danışmanlık verebilme ve hekimlerle güvenli iletişim kurabilme.`,
  },
  {
    id: 'psychologist',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Klinik Psikolog',
    keywords: ['psikolog', 'terapist', 'klinik psikoloji', 'bdt', 'danışmanlık', 'ruh sağlığı', 'terapi'],
    text: `Pozisyon: Klinik Psikolog / Psikolojik Danışman
Aranan Nitelikler:
- Bilişsel Davranışçı Terapi (BDT), şema veya kanıta dayalı terapi yaklaşımlarıyla vaka formülasyonu deneyimi,
- Psikometrik test uygulama/raporlama, kriz müdahalesi ve gerektiğinde psikiyatri yönlendirme protokollerine hakimiyet,
- Mesleki etik sınırlar, danışan gizliliği, süpervizyon kültürü ve güçlü terapötik ittifak kurma becerisi.`,
  },
  {
    id: 'dietitian',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Diyetisyen',
    keywords: ['diyetisyen', 'beslenme', 'diyet', 'klinik beslenme', 'sporcu beslenmesi', 'metabolizma'],
    text: `Pozisyon: Klinik / Kurumsal / Danışmanlık Diyetisyeni
Aranan Nitelikler:
- Hastalıklarda tıbbi beslenme tedavisi (diyabet, böbrek, obezite, gastrointestinal), antropometrik ölçüm ve kan tahlili yorumlama,
- Kişiye özel sürdürülebilir beslenme programı hazırlama ve davranış değişikliği motivasyonu sağlama,
- Toplu beslenme sistemlerinde menü planlama, HACCP hijyen denetimi ve multidisipliner sağlık ekibiyle çalışma.`,
  },
  {
    id: 'physiotherapist',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Fizyoterapist',
    keywords: ['fizyoterapist', 'fizik tedavi', 'rehabilitasyon', 'manuel terapi', 'ortopedik', 'nörolojik'],
    text: `Pozisyon: Fizyoterapist (Ortopedik / Nörolojik / Sporcu Rehabilitasyonu)
Aranan Nitelikler:
- Kas-iskelet ve nörolojik değerlendirme, bireye özgü egzersiz reçetesi, manuel terapi ve elektroterapi uygulamaları,
- Ameliyat sonrası rehabilitasyon takibi, fonksiyonel ilerleme ölçümü ve ev egzersiz programı eğitimi,
- Hekimlerle eşgüdümlü çalışma, hasta güvenliği ve uzun soluklu iyileşme süreçlerinde yüksek empati.`,
  },
  {
    id: 'veterinarian',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Veteriner Hekim',
    keywords: ['veteriner', 'hayvan', 'pet klinik', 'çiftlik', 'hayvan sağlığı', 'cerrahi'],
    text: `Pozisyon: Veteriner Hekim (Klinik / Büyükbaş / Gıda Kontrol)
Aranan Nitelikler:
- Kedi-köpek veya çiftlik hayvanlarında klinik muayene, koruyucu aşılama, laboratuvar/görüntüleme yorumlama ve acil müdahale,
- Cerrahi operasyon öncesi/sonrası bakım, anestezi yönetimi ve zoonoz hastalık kontrol protokollerine hakimiyet,
- Hayvan sahipleriyle empatik, şeffaf iletişim ve yoğun klinik akışında soğukkanlı karar alma yetkinliği.`,
  },
  {
    id: 'health-admin',
    sectorId: 'saglik',
    sectorLabel: 'Sağlık & Klinik',
    label: 'Tıbbi Sekreter & Sağlık Yönetimi',
    keywords: ['tıbbi sekreter', 'hasta kabul', 'sağlık yönetimi', 'hastane', 'sgk', 'medula', 'hbys'],
    text: `Pozisyon: Hasta Hizmetleri / Tıbbi Sekreter / Sağlık Yönetimi Uzmanı
Aranan Nitelikler:
- HBYS, SGK/Medula, özel sağlık sigortası provizyon ve randevu/epikriz süreçlerine hakimiyet,
- Hasta hakları, KVKK sağlık verisi mahremiyeti ve yoğun poliklinik akışında sakin kriz yönetimi,
- Güler yüzlü, çözüm odaklı iletişim ve hekim-hasta koordinasyonunu hatasız yürütme disiplini.`,
  },

  // ===================== 3. MÜHENDİSLİK & AR-GE =====================
  {
    id: 'defense-rd',
    sectorId: 'muhendislik',
    sectorLabel: 'Mühendislik & Ar-Ge',
    label: 'Savunma & Sistem Ar-Ge Mühendisi',
    keywords: ['savunma', 'ar-ge', 'sistem mühendisi', 'aselsan', 'tusaş', 'roketsan', 'baykar', 'gömülü', 'havacılık'],
    text: `Pozisyon: Sistem & Ar-Ge Mühendisi (Savunma Sanayi / Yüksek Teknoloji)
Aranan Nitelikler:
- Sistem mühendisliği yaşam döngüsü (V-Model), gereksinim yönetimi, test ve doğrulama (V&V) süreçlerine hakimiyet,
- CAD/CAE (SolidWorks, CATIA, ANSYS) veya MATLAB/Simulink ve gömülü sistem geliştirme tecrübesi,
- Çok disiplinli Ar-Ge takımlarında teknik dokümantasyon, risk analizi ve zaman baskısı altında problem çözme yetkinliği.`,
  },
  {
    id: 'mechanical-eng',
    sectorId: 'muhendislik',
    sectorLabel: 'Mühendislik & Ar-Ge',
    label: 'Makine & Üretim Mühendisi',
    keywords: ['makine', 'mechanical', 'solidworks', 'autocad', 'catia', 'ansys', 'imalat', 'talaşlı', 'otomotiv'],
    text: `Pozisyon: Makine Tasarım / Üretim Mühendisi
Aranan Nitelikler:
- 3D CAD (SolidWorks, CATIA, Inventor) ile teknik resim, toleranslandırma (GD&T) ve imalata uygun tasarım bilgisi,
- Malzeme seçimi, mukavemet/sonlu elemanlar analizi (FEA), talaşlı imalat veya sac şekillendirme süreçlerine hakimiyet,
- Saha arıza analizi, bakım planlama, maliyet azaltma ve üretim verimliliği projelerinde aktif rol alabilme.`,
  },
  {
    id: 'electrical-automation',
    sectorId: 'muhendislik',
    sectorLabel: 'Mühendislik & Ar-Ge',
    label: 'Elektrik-Elektronik & PLC Mühendisi',
    keywords: ['elektrik', 'elektronik', 'plc', 'scada', 'otomasyon', 'pcb', 'gömülü', 'embedded', 'enerji', 'pano'],
    text: `Pozisyon: Elektrik-Elektronik & Endüstriyel Otomasyon Mühendisi
Aranan Nitelikler:
- PLC (Siemens/Allen-Bradley), SCADA/HMI programlama, motor sürücüleri veya PCB/gömülü donanım tasarımı tecrübesi,
- Elektrik tek hat şeması okuma, kuvvetli/zayıf akım projelendirme, saha devreye alma ve arıza kök neden tespiti,
- İş güvenliği (EKAT/LOTO), enerji verimliliği ve kesintisiz üretim için önleyici bakım disiplini.`,
  },
  {
    id: 'industrial-eng',
    sectorId: 'muhendislik',
    sectorLabel: 'Mühendislik & Ar-Ge',
    label: 'Endüstri & Süreç Mühendisi',
    keywords: ['endüstri', 'industrial', 'yalın', 'lean', 'kaizen', '6 sigma', 'erp', 'sap', 'planlama', 'verimlilik'],
    text: `Pozisyon: Endüstri Mühendisi (Üretim Planlama & Yalın Dönüşüm)
Aranan Nitelikler:
- Yalın Üretim (Kaizen, 5S, VSM, SMED), Altı Sigma, zaman-metot etüdü ve darboğaz optimizasyonu uygulamaları,
- ERP/MRP (SAP, Logo, Canias) üzerinde kapasite planlama, stok optimizasyonu ve KPI takip panosu oluşturma,
- Maliyet analizi, departmanlar arası süreç iyileştirme projelerini yönetme ve veriyle ikna etme becerisi.`,
  },
  {
    id: 'chemical-eng',
    sectorId: 'muhendislik',
    sectorLabel: 'Mühendislik & Ar-Ge',
    label: 'Kimya & Proses Mühendisi',
    keywords: ['kimya', 'proses', 'laboratuvar', 'formülasyon', 'ilaç', 'boya', 'polimer', 'petrokimya'],
    text: `Pozisyon: Kimya / Proses & Ar-Ge Mühendisi
Aranan Nitelikler:
- Kütle-enerji denkliği, P&ID okuma, reaksiyon/proses optimizasyonu ve laboratuvardan seri üretime ölçek büyütme (scale-up),
- Kalite kontrol analizleri (HPLC, GC, spektroskopi), ham madde standardizasyonu ve formülasyon geliştirme bilgisi,
- Kimyasal güvenlik (MSDS/SDS), atık yönetimi ve ISO/GMP standartlarına tam uyum.`,
  },
  {
    id: 'mechatronics-eng',
    sectorId: 'muhendislik',
    sectorLabel: 'Mühendislik & Ar-Ge',
    label: 'Mekatronik & Robotik Mühendisi',
    keywords: ['mekatronik', 'robotik', 'ros', 'sensör', 'kontrol', 'otonom', 'drone', 'iha', 'c++'],
    text: `Pozisyon: Mekatronik & Robotik Sistemler Mühendisi
Aranan Nitelikler:
- Mekanik, elektronik ve gömülü yazılım (C/C++, Python, ROS) entegrasyonunda uçtan uca prototipleme deneyimi,
- Sensör füzyonu, PID/kontrol algoritmaları, aktüatör seçimi ve endüstriyel robot/otonom araç devreye alma bilgisi,
- Test düzeneği kurma, saha kalibrasyonu ve donanım-yazılım hata ayıklama yetkinliği.`,
  },

  // ===================== 4. MİMARLIK & İNŞAAT =====================
  {
    id: 'architect',
    sectorId: 'mimarlik',
    sectorLabel: 'Mimarlık & İnşaat',
    label: 'Mimar (Tasarım & Uygulama)',
    keywords: ['mimar', 'architecture', 'revit', 'bim', 'autocad', 'rhino', 'lumion', 'proje', 'konsept'],
    text: `Pozisyon: Mimar (Konsept Tasarım & Uygulama Projesi)
Aranan Nitelikler:
- AutoCAD, Revit (BIM), Rhino/SketchUp ve görselleştirme araçlarıyla avan, ruhsat ve uygulama projesi çizim deneyimi,
- İmar yönetmeliği, yapı fiziği, detay çözümleri, malzeme bilgisi ve disiplinler arası (statik/MEP) koordinasyon,
- Müşteri sunumu, bütçe-zaman dengesinde tasarım revizyonu ve şantiye kontrollük becerisi.`,
  },
  {
    id: 'interior-architect',
    sectorId: 'mimarlik',
    sectorLabel: 'Mimarlık & İnşaat',
    label: 'İç Mimar & Mekan Tasarımcısı',
    keywords: ['iç mimar', 'interior', '3ds max', 'vray', 'mobilya', 'dekorasyon', 'aydınlatma', 'mağaza'],
    text: `Pozisyon: İç Mimar (Konut / Ticari Alan / Mağaza Tasarımı)
Aranan Nitelikler:
- 3ds Max/V-Ray, AutoCAD, SketchUp ile 3B mekan görselleştirme, teknik imalat çizimi ve mobilya detaylandırma,
- Aydınlatma, akustik, malzeme-doku uyumu, ergonomi ve keşif-metraj/bütçe planlamasına hakimiyet,
- Müşteri beklentilerini estetik ve işlevsel çözümlere dönüştürme, tedarikçi ve şantiye uygulama takibi.`,
  },
  {
    id: 'civil-site-eng',
    sectorId: 'mimarlik',
    sectorLabel: 'Mimarlık & İnşaat',
    label: 'İnşaat Mühendisi & Şantiye Şefi',
    keywords: ['inşaat', 'şantiye', 'statik', 'hakediş', 'metraj', 'sap2000', 'idecad', 'altyapı', 'yapı'],
    text: `Pozisyon: İnşaat Mühendisi (Şantiye Şefi / Teknik Ofis / Statik)
Aranan Nitelikler:
- Kaba/ince yapı saha yönetimi, taşeron koordinasyonu, iş programı (MS Project/Primavera) ve kalite kontrol deneyimi,
- Metraj, keşif, kesin hesap, hakediş hazırlama ve yapı yönetmeliklerine (TBDY) uygun proje kontrolü,
- Şantiyede İSG kültürü, maliyet-süre sapmalarını yönetme ve acil saha problemlerine hızlı teknik çözüm üretme.`,
  },
  {
    id: 'urban-survey-eng',
    sectorId: 'mimarlik',
    sectorLabel: 'Mimarlık & İnşaat',
    label: 'Harita Mühendisi / Şehir Plancısı',
    keywords: ['harita', 'gis', 'cbs', 'netcad', 'şehir plancısı', 'imar', 'kadastro', 'jeodezi'],
    text: `Pozisyon: Harita Mühendisi / CBS (GIS) & Şehir Plancısı
Aranan Nitelikler:
- NetCAD, ArcGIS/QGIS, GNSS/Total Station ölçüm değerlendirme ve imar/kamulaştırma/altyapı projelerinde deneyim,
- İmar mevzuatı, mekansal veri analizi, harita üretimi ve belediye/kamu kurum onay süreçlerine hakimiyet,
- Saha ölçüm hassasiyeti, veri doğrulama ve çok disiplinli proje ekipleriyle koordineli çalışma.`,
  },

  // ===================== 5. HUKUK & KAMU =====================
  {
    id: 'lawyer',
    sectorId: 'hukuk',
    sectorLabel: 'Hukuk & Kamu',
    label: 'Avukat / Kurumsal Hukuk Müşaviri',
    keywords: ['avukat', 'hukuk', 'dava', 'sözleşme', 'ticaret hukuku', 'iş hukuku', 'icra', 'müşavir', 'lawyer'],
    text: `Pozisyon: Avukat / Şirket İçi Kurumsal Hukuk Müşaviri
Aranan Nitelikler:
- Ticaret, borçlar, iş hukuku ve kurumsal sözleşmelerin (NDA, hizmet, distribütörlük) hazırlanması ve müzakeresi,
- Dava, arabuluculuk, icra takip süreçlerinin yönetimi, hukuki risk analizi ve üst yönetime yazılı mütalaa sunumu,
- Yüksek araştırma disiplini, güncel Yargıtay/mevzuat takibi, ikna gücü ve etik sorumluluk.`,
  },
  {
    id: 'legal-intern',
    sectorId: 'hukuk',
    sectorLabel: 'Hukuk & Kamu',
    label: 'Hukuk Stajyeri / Dava Takip',
    keywords: ['hukuk stajyeri', 'stajyer avukat', 'dilekçe', 'uyap', 'adliye', 'hukuk fakültesi'],
    text: `Pozisyon: Stajyer Avukat / Hukuk Asistanı
Aranan Nitelikler:
- UYAP sistemi, dosya tarama, içtihat/mevzuat araştırması ve dilekçe/sözleşme taslağı hazırlama becerisi,
- Süre takibi (hak düşürücü süreler), adliye/kurum işlerinin titizlikle yürütülmesi ve güçlü yazılı Türkçe hakimiyeti,
- Yoğun dosya temposunda öğrenmeye açık, dikkatli ve ekip içi iletişimi yüksek çalışma anlayışı.`,
  },
  {
    id: 'compliance-kvkk',
    sectorId: 'hukuk',
    sectorLabel: 'Hukuk & Kamu',
    label: 'Uyum (Compliance) & KVKK Uzmanı',
    keywords: ['uyum', 'compliance', 'kvkk', 'gdpr', 'masak', 'aml', 'regülasyon', 'etik'],
    text: `Pozisyon: Mevzuat Uyum (Compliance) & KVKK / Veri Koruma Uzmanı
Aranan Nitelikler:
- KVKK/GDPR envanter yönetimi, aydınlatma metinleri, veri ihlali müdahale planı ve MASAK/sektörel regülasyon bilgisi,
- Kurum içi politika oluşturma, uyum risk değerlendirmesi, denetim bulgularının takibi ve çalışan eğitimleri,
- Hukuk, bilgi güvenliği ve iş birimleri arasında köprü kurabilen analitik ve kararlı iletişim.`,
  },
  {
    id: 'public-sector',
    sectorId: 'hukuk',
    sectorLabel: 'Hukuk & Kamu',
    label: 'Kamu Yönetimi / Müfettiş & Uzman Yrd.',
    keywords: ['kamu', 'kpss', 'müfettiş', 'kaymakam', 'uzman yardımcısı', 'bakanlık', 'belediye', 'memur', 'siyaset'],
    text: `Pozisyon: Kamu Kurumu Uzman Yardımcısı / Müfettiş Yardımcısı / İdari Görev
Aranan Nitelikler:
- İdare hukuku, kamu maliyesi, iktisat ve güncel kamu politikaları konularında analitik kavrayış ve sunum yeteneği,
- Resmi yazışma kuralları, mevzuat yorumlama, denetim raporu yazımı ve kamu yararı odaklı karar alma bilinci,
- Komisyon mülakatlarında soğukkanlı duruş, açık ve yapılandırılmış ifade gücü ve kurumsal temsil kabiliyeti.`,
  },

  // ===================== 6. FİNANS, BANKA & SİGORTA =====================
  {
    id: 'accountant-smmm',
    sectorId: 'finans',
    sectorLabel: 'Finans, Banka & Sigorta',
    label: 'Muhasebe Uzmanı & SMMM',
    keywords: ['muhasebe', 'smmm', 'mali müşavir', 'vergi', 'beyanname', 'bilanço', 'e-fatura', 'logo', 'luca'],
    text: `Pozisyon: Genel Muhasebe Uzmanı / SMMM
Aranan Nitelikler:
- Tek Düzen Hesap Planı, VUK, KDV/Muhtasar/Kurumlar Vergisi beyannameleri, e-Fatura/e-Defter ve dönem sonu kapanış işlemleri,
- Logo, Mikro, Luca veya SAP FI modüllerinde yevmiye kayıtları, cari mutabakat ve bordro kontrol deneyimi,
- Mevzuat değişikliklerini yakından takip etme, yüksek rakamsal dikkat ve yasal takvimlere sıfır gecikmeyle uyum.`,
  },
  {
    id: 'financial-analyst',
    sectorId: 'finans',
    sectorLabel: 'Finans, Banka & Sigorta',
    label: 'Finansal Analist & Bütçe Raporlama',
    keywords: ['finans', 'bütçe', 'fp&a', 'nakit akışı', 'değerleme', 'excel', 'ufrs', 'tfrs', 'yatırım'],
    text: `Pozisyon: Finansal Planlama, Bütçe & Analiz (FP&A) Uzmanı
Aranan Nitelikler:
- Mali tablo analizi (Gelir Tablosu, Bilanço, Nakit Akışı), bütçe-fiili sapma analizi ve finansal modelleme deneyimi,
- İleri Excel, Power BI ve UFRS/TFRS yönetim raporlaması ile üst yönetime kârlılık/maliyet içgörüleri sunma,
- Kur riski, işletme sermayesi ve yatırım fizibilitesi (NPV/IRR) değerlendirmelerinde analitik yaklaşım.`,
  },
  {
    id: 'banking-rm',
    sectorId: 'finans',
    sectorLabel: 'Finans, Banka & Sigorta',
    label: 'Bankacı (Portföy / Kredi / Gişe)',
    keywords: ['banka', 'bankacı', 'kredi', 'portföy', 'gişe', 'şube', 'kobi', 'hazine', 'mt'],
    text: `Pozisyon: Bankacılık Portföy Yöneticisi / Kredi Tahsis & Mali Analiz Uzmanı
Aranan Nitelikler:
- Bireysel, KOBİ veya ticari müşteri portföyü yönetimi, kredi değerliliği/bilanço analizi ve çapraz satış yetkinliği,
- Bankacılık ürünleri, mevduat/kredi fiyatlama, BDDK/MASAK uyum kuralları ve risk yönetimi farkındalığı,
- Hedef odaklı çalışma, güvene dayalı uzun vadeli müşteri ilişkisi kurma ve ikna kabiliyeti.`,
  },
  {
    id: 'auditor-big4',
    sectorId: 'finans',
    sectorLabel: 'Finans, Banka & Sigorta',
    label: 'Bağımsız Denetçi / İç Denetçi',
    keywords: ['denetçi', 'audit', 'big 4', 'iç denetim', 'risk', 'ufrs', 'kontrol', 'ey', 'pwc', 'deloitte', 'kpmg'],
    text: `Pozisyon: Bağımsız Denetim / İç Denetim & Risk Danışmanlığı Uzmanı
Aranan Nitelikler:
- UFRS/TFRS finansal tablo denetimi, iç kontrol sistemi testi, süreç risk haritalama ve bulgu raporlama deneyimi,
- Örnekleme, veri analitiği ile anomali tespiti ve yoğun sezon temposunda çoklu müşteri/proje yönetimi,
- Mesleki şüphecilik, objektif değerlendirme ve üst yönetimle yapıcı bulgu mutabakatı kurma becerisi.`,
  },
  {
    id: 'insurance-actuary',
    sectorId: 'finans',
    sectorLabel: 'Finans, Banka & Sigorta',
    label: 'Sigorta & Aktüerya Uzmanı',
    keywords: ['sigorta', 'aktüerya', 'hasar', 'underwriting', 'poliçe', 'acente', 'bes', 'reasürans'],
    text: `Pozisyon: Sigorta Underwriting / Hasar / Aktüerya & Acente Satış Uzmanı
Aranan Nitelikler:
- Risk kabul (underwriting), tarife/fiyatlama, hasar dosya analizi veya BES/elementer poliçe portföy yönetimi bilgisi,
- İstatistiksel hasar frekansı/şiddeti takibi, reasürans temel prensipleri ve SEDDK mevzuatına hakimiyet,
- Zorlu hasar veya müşteri itiraz süreçlerinde şeffaf, çözüm odaklı ve güven veren iletişim.`,
  },

  // ===================== 7. SATIŞ, PERAKENDE & GAYRİMENKUL =====================
  {
    id: 'b2b-sales',
    sectorId: 'satis',
    sectorLabel: 'Satış, Perakende & Gayrimenkul',
    label: 'B2B Kurumsal Satış Temsilcisi',
    keywords: ['satış', 'b2b', 'kurumsal satış', 'account executive', 'crm', 'salesforce', 'ihracat', 'saha satış'],
    text: `Pozisyon: B2B Kurumsal Satış Temsilcisi / İş Geliştirme Uzmanı
Aranan Nitelikler:
- Potansiyel müşteri bulma (prospecting), ihtiyaç analizi, değer odaklı teklif sunumu ve sözleşme kapatma deneyimi,
- CRM (Salesforce, HubSpot, Pipedrive) ile satış hunisi (pipeline) yönetimi, aylık/çeyreklik kota takibi,
- Fiyat itirazlarını karşılama, karar vericilerle güçlü ilişki geliştirme ve sürdürülebilir müşteri portföyü büyütme.`,
  },
  {
    id: 'ecommerce-manager',
    sectorId: 'satis',
    sectorLabel: 'Satış, Perakende & Gayrimenkul',
    label: 'E-Ticaret & Pazaryeri Uzmanı',
    keywords: ['e-ticaret', 'eticaret', 'trendyol', 'hepsiburada', 'amazon', 'shopify', 'pazaryeri', 'kategori'],
    text: `Pozisyon: E-Ticaret & Pazaryeri Operasyon / Kategori Uzmanı
Aranan Nitelikler:
- Trendyol, Hepsiburada, Amazon veya Shopify/Ticimax mağazalarında ürün listeleme, kampanya, buybox ve stok yönetimi,
- Dönüşüm oranı (CR), sepet ortalaması, iade oranı ve reklam ROAS metriklerini analiz ederek ciro büyütme,
- Lojistik, kargo SLA takibi, müşteri yorum yönetimi ve sezonluk kampanya planlaması deneyimi.`,
  },
  {
    id: 'real-estate',
    sectorId: 'satis',
    sectorLabel: 'Satış, Perakende & Gayrimenkul',
    label: 'Gayrimenkul Danışmanı',
    keywords: ['gayrimenkul', 'emlak', 'danışman', 'konut', 'ticari', 'portföy', 'tapu', 'değerleme'],
    text: `Pozisyon: Gayrimenkul Danışmanı / Proje Satış Uzmanı
Aranan Nitelikler:
- Bölge ekspertizi, portföy kazanımı, alıcı-satıcı ihtiyaç eşleştirme ve profesyonel yer gösterimi süreçlerine hakimiyet,
- Tapu, imar durumu, kira/satış sözleşmesi, kredi süreçleri ve güvene dayalı müzakere yönetimi,
- Öz disiplinli saha çalışması, dijital ilan pazarlaması ve referans ağı (networking) geliştirme yetkinliği.`,
  },
  {
    id: 'retail-store-manager',
    sectorId: 'satis',
    sectorLabel: 'Satış, Perakende & Gayrimenkul',
    label: 'Mağaza Müdürü & Perakende Satış',
    keywords: ['mağaza', 'perakende', 'satış danışmanı', 'kasiyer', 'reyon', 'görsel düzenleme', 'stok'],
    text: `Pozisyon: Mağaza Müdürü / Perakende Satış Danışmanı
Aranan Nitelikler:
- Mağaza ciro hedefleri, UPT/ATV/dönüşüm KPI takibi, vardiya planlama ve satış ekibi koçluğu deneyimi,
- Görsel mağazacılık (visual merchandising), stok sayımı, kasa/iade prosedürleri ve kayıp-kaçak önleme hakimiyeti,
- Yoğun mağaza temposunda yüksek müşteri memnuniyeti, şikayet çözümü ve marka temsil gücü.`,
  },
  {
    id: 'customer-success',
    sectorId: 'satis',
    sectorLabel: 'Satış, Perakende & Gayrimenkul',
    label: 'Müşteri Başarı & Çağrı Merkezi (CSM)',
    keywords: ['müşteri hizmetleri', 'çağrı merkezi', 'customer success', 'csm', 'destek', 'support', 'nps', 'csat'],
    text: `Pozisyon: Müşteri Başarı Uzmanı (CSM) / Müşteri Deneyimi & Destek Temsilcisi
Aranan Nitelikler:
- Müşteri onboarding, ürün adaptasyonu, yenileme/churn önleme veya çok kanallı destek (telefon, chat, ticket) deneyimi,
- CSAT, NPS, ilk temas çözümü (FCR) ve SLA hedeflerine uyum sağlama ve geri bildirimleri ürün ekibine aktarma,
- Öfkeli veya acil sorun yaşayan müşterilerle sakin, empatik ve net çözüm odaklı iletişim becerisi.`,
  },

  // ===================== 8. PAZARLAMA, MEDYA & TASARIM =====================
  {
    id: 'digital-marketing',
    sectorId: 'pazarlama',
    sectorLabel: 'Pazarlama, Medya & Tasarım',
    label: 'Dijital Pazarlama & Performans',
    keywords: ['dijital pazarlama', 'seo', 'sem', 'google ads', 'meta ads', 'growth', 'roas', 'pazarlama', 'marketing'],
    text: `Pozisyon: Dijital Pazarlama & Performans (Growth) Uzmanı
Aranan Nitelikler:
- Google Ads, Meta Ads, TikTok/LinkedIn reklam yönetimi, hedef kitle optimizasyonu ve bütçe/ROAS/CAC takibi,
- Google Analytics 4 (GA4), Tag Manager, SEO temelleri, e-posta otomasyonu ve A/B testi ile dönüşüm artırma,
- Kreatif brifing verme, huni (funnel) analizi ve veri odaklı kampanya raporlama deneyimi.`,
  },
  {
    id: 'ui-ux-designer',
    sectorId: 'pazarlama',
    sectorLabel: 'Pazarlama, Medya & Tasarım',
    label: 'UI / UX Ürün Tasarımcısı',
    keywords: ['ui', 'ux', 'figma', 'ürün tasarımı', 'kullanıcı deneyimi', 'prototip', 'wireframe', 'design system'],
    text: `Pozisyon: UI / UX Ürün Tasarımcısı
Aranan Nitelikler:
- Kullanıcı araştırması, persona/yolculuk haritası, bilgi mimarisi, wireframe ve kullanılabilirlik testi deneyimi,
- Figma ile ölçeklenebilir tasarım sistemleri (Design Systems), interaktif prototipleme ve erişilebilir arayüz tasarımı,
- Ürün yöneticileri ve yazılım geliştiricilerle handoff süreçlerini yönetme, tasarım kararlarını veriyle savunma.`,
  },
  {
    id: 'graphic-designer',
    sectorId: 'pazarlama',
    sectorLabel: 'Pazarlama, Medya & Tasarım',
    label: 'Grafik Tasarımcı & Marka Kimliği',
    keywords: ['grafik', 'tasarım', 'photoshop', 'illustrator', 'indesign', 'logo', 'ambalaj', 'görsel', 'art director'],
    text: `Pozisyon: Grafik Tasarımcı / Görsel İletişim Tasarımcısı
Aranan Nitelikler:
- Adobe Photoshop, Illustrator ve InDesign ile kurumsal kimlik, ambalaj, dijital kampanya ve baskı öncesi hazırlık,
- Tipografi, renk teorisi, grid/kompozisyon hakimiyeti ve marka kılavuzuna tutarlı görsel dil geliştirme,
- Kısa teslim tarihlerinde çoklu revizyon yönetimi ve güçlü portfolyo sunum becerisi.`,
  },
  {
    id: 'social-media',
    sectorId: 'pazarlama',
    sectorLabel: 'Pazarlama, Medya & Tasarım',
    label: 'Sosyal Medya & İçerik Yöneticisi',
    keywords: ['sosyal medya', 'içerik', 'metin yazarı', 'copywriter', 'instagram', 'tiktok', 'influencer', 'topluluk'],
    text: `Pozisyon: Sosyal Medya & İçerik Stratejisti / Metin Yazarı
Aranan Nitelikler:
- Instagram, TikTok, LinkedIn ve YouTube için aylık içerik takvimi, kısa video kurgu fikri ve marka diline uygun metin yazımı,
- Influencer iş birlikleri, topluluk yönetimi, sosyal medya kriz iletişimi ve etkileşim/erişim analizi,
- Güncel dijital trendleri hızlı yakalama ve marka hedefleriyle uyumlu yaratıcı kampanyalar üretme.`,
  },
  {
    id: 'video-motion',
    sectorId: 'pazarlama',
    sectorLabel: 'Pazarlama, Medya & Tasarım',
    label: 'Video Kurgu, Motion & Prodüksiyon',
    keywords: ['video', 'kurgu', 'montaj', 'after effects', 'premiere', 'motion', 'kameraman', 'fotoğrafçı', 'prodüksiyon'],
    text: `Pozisyon: Video Editörü / Motion Designer / Prodüksiyon Uzmanı
Aranan Nitelikler:
- Adobe Premiere Pro, After Effects ve DaVinci Resolve ile reklam, sosyal medya, kurumsal film ve hareketli grafik üretimi,
- Ritim, ses tasarımı, renk düzenleme (color grading), storyboard oluşturma ve çekim seti koordinasyonu,
- Farklı platform formatlarına (9:16, 16:9) hızlı uyarlama ve proje dosya organizasyonu disiplini.`,
  },
  {
    id: 'pr-corporate-comm',
    sectorId: 'pazarlama',
    sectorLabel: 'Pazarlama, Medya & Tasarım',
    label: 'Kurumsal İletişim, PR & Medya',
    keywords: ['kurumsal iletişim', 'pr', 'halkla ilişkiler', 'basın', 'gazeteci', 'etkinlik', 'sponsorluk', 'medya'],
    text: `Pozisyon: Kurumsal İletişim & Halkla İlişkiler (PR) Uzmanı
Aranan Nitelikler:
- Basın bülteni, yönetici konuşma metni, medya ilişkileri, kurumsal sosyal sorumluluk ve etkinlik/lansman yönetimi,
- İtibar yönetimi ve olası marka krizlerinde hızlı iletişim senaryosu hazırlama ve paydaş koordinasyonu,
- Kusursuz Türkçe yazım/ifade yetkinliği, ajans yönetimi ve medya yansıma raporlaması.`,
  },

  // ===================== 9. EĞİTİM, ÖĞRETMENLİK & SPOR =====================
  {
    id: 'branch-teacher',
    sectorId: 'egitim',
    sectorLabel: 'Eğitim, Öğretmenlik & Spor',
    label: 'Branş Öğretmeni (MEB / Özel Okul)',
    keywords: ['öğretmen', 'matematik', 'ingilizce', 'türkçe', 'fen', 'edebiyat', 'tarih', 'okul', 'eğitim', 'dershane'],
    text: `Pozisyon: Branş Öğretmeni (İlkokul / Ortaokul / Lise / Yabancı Dil)
Aranan Nitelikler:
- Güncel müfredata uygun etkileşimli ders planlama, farklı öğrenme stillerine göre farklılaştırılmış öğretim teknikleri,
- Sınıf yönetimi, ölçme-değerlendirme araçları hazırlama ve dijital eğitim teknolojilerini derse entegre etme,
- Öğrenci motivasyonunu artırma, velilerle yapıcı ve düzenli iletişim kurma ve zümre iş birliği.`,
  },
  {
    id: 'preschool-special-ed',
    sectorId: 'egitim',
    sectorLabel: 'Eğitim, Öğretmenlik & Spor',
    label: 'Okul Öncesi & Özel Eğitim Öğretmeni',
    keywords: ['okul öncesi', 'anaokulu', 'çocuk gelişimi', 'özel eğitim', 'otizm', 'bep', 'kreş', 'pedagoji'],
    text: `Pozisyon: Okul Öncesi / Çocuk Gelişimi / Özel Eğitim Öğretmeni
Aranan Nitelikler:
- Erken çocukluk gelişim basamakları, oyun temelli öğrenme veya Bireyselleştirilmiş Eğitim Programı (BEP) hazırlama deneyimi,
- Güvenli, kapsayıcı sınıf ortamı oluşturma, davranış yönetimi ve gözlem/gelişim raporu tutma becerisi,
- Yüksek sabır, şefkatli pedagojik yaklaşım ve ailelerle düzenli gelişim paylaşımı.`,
  },
  {
    id: 'school-counselor-pdr',
    sectorId: 'egitim',
    sectorLabel: 'Eğitim, Öğretmenlik & Spor',
    label: 'Rehber Öğretmen (PDR) & Eğitim Koçu',
    keywords: ['pdr', 'rehberlik', 'rehber öğretmen', 'eğitim koçu', 'sınav koçu', 'kariyer danışmanı', 'okul'],
    text: `Pozisyon: Psikolojik Danışman & Rehber Öğretmen (PDR) / Eğitim Koçu
Aranan Nitelikler:
- Akademik takip, sınav kaygısı yönetimi, kariyer/meslek yönlendirme ve akran zorbalığı önleme çalışmaları,
- Öğrenci-veli-öğretmen üçgeninde bireysel görüşme, seminer/atölye düzenleme ve okul kriz müdahale protokolleri,
- Gizlilik ilkelerine bağlılık, güçlü dinleme becerisi ve gelişimsel rehberlik yaklaşımı.`,
  },
  {
    id: 'fitness-sports-coach',
    sectorId: 'egitim',
    sectorLabel: 'Eğitim, Öğretmenlik & Spor',
    label: 'Antrenör / Personal Trainer & Spor',
    keywords: ['antrenör', 'personal trainer', 'pt', 'pilates', 'fitness', 'beden eğitimi', 'spor', 'besyo', 'yüzme'],
    text: `Pozisyon: Personal Trainer / Pilates Eğitmeni / Spor Antrenörü
Aranan Nitelikler:
- Egzersiz fizyolojisi, fonksiyonel anatomi, postür analizi ve üye hedefine göre kişiselleştirilmiş antrenman programlama,
- Sakatlık önleme, güvenli ekipman kullanımı, grup dersi enerjisi ve ölçülebilir gelişim takibi,
- Yüksek iletişim ve motivasyon becerisi, üye bağlılığı ve ders/paket yenileme süreçlerinde profesyonellik.`,
  },

  // ===================== 10. ÜRETİM, LOJİSTİK & TEKNİK =====================
  {
    id: 'supply-chain-logistics',
    sectorId: 'uretim',
    sectorLabel: 'Üretim, Lojistik & Teknik',
    label: 'Tedarik Zinciri, Satın Alma & Lojistik',
    keywords: ['lojistik', 'tedarik zinciri', 'satın alma', 'depo', 'dış ticaret', 'gümrük', 'ithalat', 'ihracat', 'sevkiyat'],
    text: `Pozisyon: Tedarik Zinciri / Satın Alma / Lojistik & Dış Ticaret Uzmanı
Aranan Nitelikler:
- Tedarikçi değerlendirme, fiyat/vade müzakeresi, stok devir hızı optimizasyonu ve ERP (SAP MM/SD) süreç hakimiyeti,
- Yurtiçi/uluslararası taşımacılık (Incoterms), gümrükleme, depo yönetimi (WMS/FIFO) ve teslimat SLA takibi,
- Tedarik krizlerinde alternatif kaynak geliştirme ve toplam maliyet azaltma başarısı.`,
  },
  {
    id: 'ohs-isg-specialist',
    sectorId: 'uretim',
    sectorLabel: 'Üretim, Lojistik & Teknik',
    label: 'İş Sağlığı ve Güvenliği (İSG) Uzmanı',
    keywords: ['isg', 'iş güvenliği', 'iş sağlığı', 'risk analizi', 'acil durum', 'osgb', 'iso 45001', 'hse'],
    text: `Pozisyon: İş Sağlığı ve Güvenliği (İSG / HSE) Uzmanı (A/B/C Sınıfı)
Aranan Nitelikler:
- 6331 sayılı İSG Kanunu, ISO 45001, risk değerlendirmesi (Fine-Kinney/L-Tipi), ramak kala ve iş kazası kök neden analizi,
- Saha denetimi, yüksekte çalışma/kapalı alan/LOTO iş izin sistemleri ve acil durum tatbikat yönetimi,
- Çalışanlarda güvenlik kültürü oluşturacak etkili eğitim verme ve operasyonla çatışmadan kuralları uygulatma becerisi.`,
  },
  {
    id: 'quality-assurance-prod',
    sectorId: 'uretim',
    sectorLabel: 'Üretim, Lojistik & Teknik',
    label: 'Kalite Güvence & Kalite Kontrol Uzmanı',
    keywords: ['kalite', 'iso 9001', 'iatf 16949', 'fmea', '8d', 'spc', 'kalibrasyon', 'denetim', 'kalite kontrol'],
    text: `Pozisyon: Kalite Güvence & Kalite Kontrol Mühendisi / Uzmanı
Aranan Nitelikler:
- ISO 9001 / IATF 16949 kalite yönetim sistemleri, iç/dış denetim hazırlığı ve dokümantasyon yönetimi,
- 8D, FMEA, Balık Kılçığı, 5 Neden, SPC istatistiksel proses kontrol ve giriş/proses/final kalite ölçüm ekipmanları bilgisi,
- Müşteri şikayetlerinin kök nedenini çözme, hurda/yeniden işleme oranlarını düşürme ve tedarikçi kalite geliştirme.`,
  },
  {
    id: 'cnc-technician',
    sectorId: 'uretim',
    sectorLabel: 'Üretim, Lojistik & Teknik',
    label: 'CNC Operatörü & Makine Teknikeri',
    keywords: ['cnc', 'torna', 'freze', 'tekniker', 'operatör', 'kumpas', 'mikrometre', 'cad cam', 'mastercam', 'fabrika'],
    text: `Pozisyon: CNC Operatörü / CAD-CAM & Makine Teknikeri
Aranan Nitelikler:
- Teknik resim ve tolerans okuma, kumpas/mikrometre/komparatör ile hassas parça ölçüm ve kalite kontrol deneyimi,
- CNC torna/dik işleme merkezi (Fanuc, Siemens, Heidenhain) sıfırlama, takım bağlama, G-Code veya CAM bilgisi,
- Seri imalatta fire azaltma, periyodik tezgah bakımı, 5S düzeni ve İSG kurallarına tam uyum.`,
  },
  {
    id: 'electrical-hvac-tech',
    sectorId: 'uretim',
    sectorLabel: 'Üretim, Lojistik & Teknik',
    label: 'Elektrik / Bakım / İklimlendirme Teknisyeni',
    keywords: ['teknisyen', 'bakım', 'elektrikçi', 'arıza', 'iklimlendirme', 'kombi', 'klima', 'mekanik bakım', 'tesis'],
    text: `Pozisyon: Elektrik / Mekanik Bakım / İklimlendirme (HVAC) Teknisyeni
Aranan Nitelikler:
- Elektrik panoları, sensör, motor, pompa veya ısıtma-soğutma sistemlerinde önleyici bakım ve hızlı arıza tespiti,
- Ölçü aletleri (multimetre, pensampermetre) kullanımı, elektrik/mekanik şema okuma ve yedek parça takibi,
- İş güvenliği (EKAT, kişisel koruyucu donanım) bilinci, vardiyalı saha çalışması ve teknik servis raporlama.`,
  },

  // ===================== 11. TURİZM, GASTRONOMİ & HAVACILIK =====================
  {
    id: 'chef-gastronomy',
    sectorId: 'turizm',
    sectorLabel: 'Turizm, Gastronomi & Havacılık',
    label: 'Aşçı / Mutfak Şefi & Gastronomi',
    keywords: ['aşçı', 'şef', 'chef', 'mutfak', 'gastronomi', 'pastacı', 'barista', 'restoran', 'yiyecek içecek'],
    text: `Pozisyon: Mutfak Şefi (Sous Chef / Executive Chef) / Aşçı / Pasta Şefi
Aranan Nitelikler:
- Menü geliştirme, reçete standardizasyonu, food-cost (maliyet) kontrolü, stok/fire yönetimi ve soğuk-sıcak istasyon hakimiyeti,
- HACCP gıda güvenliği, mutfak hijyeni, alerjen yönetimi ve yoğun servis saatlerinde hatasız tabak çıkışı,
- Mutfak ekibi liderliği, soğukkanlı stres yönetimi ve servis ekibiyle akıcı koordinasyon.`,
  },
  {
    id: 'hotel-tourism',
    sectorId: 'turizm',
    sectorLabel: 'Turizm, Gastronomi & Havacılık',
    label: 'Otelcilik, Ön Büro & Turizm',
    keywords: ['otel', 'turizm', 'resepsiyon', 'ön büro', 'misafir ilişkileri', 'opera', 'rehber', 'acente', 'konaklama'],
    text: `Pozisyon: Otel Ön Büro / Misafir İlişkileri / Turizm Operasyon Uzmanı
Aranan Nitelikler:
- Opera/Elektra PMS otel yazılımları, rezervasyon, check-in/check-out, oda blokajı ve gelir yönetimi temellerine hakimiyet,
- Çok kültürlü misafirlerle akıcı yabancı dil ve yüksek nezaketle iletişim, VIP misafir memnuniyeti ve şikayet çözümü,
- Kat hizmetleri, F&B ve teknik servis departmanlarıyla eşgüdümlü kriz yönetimi.`,
  },
  {
    id: 'cabin-crew',
    sectorId: 'turizm',
    sectorLabel: 'Turizm, Gastronomi & Havacılık',
    label: 'Kabin Memuru (Hostes) & Yer Hizmetleri',
    keywords: ['kabin memuru', 'hostes', 'havacılık', 'thy', 'pegasus', 'yer hizmetleri', 'havalimanı', 'uçuş'],
    text: `Pozisyon: Kabin Memuru / Havalimanı Yolcu & Yer Hizmetleri Memuru
Aranan Nitelikler:
- Uçuş emniyeti, acil durum/ilk yardım prosedürlerine sıkı bağlılık ve uluslararası havacılık kurallarına uyum,
- Zorlayıcı veya panik halindeki yolcularla empatik, sakin ve otoriter sınırları koruyan profesyonel iletişim,
- Düzensiz uçuş/vardiya saatlerine dayanıklılık, kusursuz ekip uyumu, yabancı dil yeterliliği ve kurumsal temsil.`,
  },
  {
    id: 'aviation-pilot-tech',
    sectorId: 'turizm',
    sectorLabel: 'Turizm, Gastronomi & Havacılık',
    label: 'Pilot / Uçak Bakım Teknisyeni',
    keywords: ['pilot', 'uçak bakım', 'havacılık', 'shgm', 'easa', 'atpl', 'aviyonik', 'uçuş'],
    text: `Pozisyon: İkinci Pilot (First Officer) / Uçak Bakım Teknisyeni (B1/B2)
Aranan Nitelikler:
- CRM (Ekip Kaynak Yönetimi), SOP/checklist disiplini, durumsal farkındalık ve yüksek baskı altında karar alma yetkinliği,
- SHGM/EASA havacılık emniyet regülasyonları, teknik manuel (AMM/FIM) okuma ve sıfır toleranslı hata bildirimi (Just Culture),
- Sürekli teknik öğrenme, simülatör/bakım yeterliliği ve emniyeti her koşulda önceliklendirme.`,
  },

  // ===================== 12. İK, YÖNETİM & DANIŞMANLIK =====================
  {
    id: 'hr-specialist',
    sectorId: 'ik',
    sectorLabel: 'İK, Yönetim & Danışmanlık',
    label: 'İnsan Kaynakları Uzmanı (İK / HRBP)',
    keywords: ['insan kaynakları', 'ik', 'hr', 'işe alım', 'bordro', 'özlük', 'hrbp', 'yetenek', 'eğitim gelişim'],
    text: `Pozisyon: İnsan Kaynakları Uzmanı (İşe Alım / HRBP / Özlük & Eğitim)
Aranan Nitelikler:
- Yetkinlik bazlı mülakat, uçtan uca işe alım (LinkedIn Recruiter/ATS), aday deneyimi ve işveren markası yönetimi,
- İş Kanunu, özlük-bordro temelleri, performans değerlendirme, çalışan bağlılığı ve eğitim-gelişim süreçlerine hakimiyet,
- Gizlilik, tarafsızlık, kriz/çatışma arabuluculuğu ve iş birimi yöneticilerine stratejik İK danışmanlığı sunma.`,
  },
  {
    id: 'product-manager',
    sectorId: 'ik',
    sectorLabel: 'İK, Yönetim & Danışmanlık',
    label: 'Ürün Yöneticisi (Product Manager)',
    keywords: ['ürün yöneticisi', 'product manager', 'pm', 'product owner', 'agile', 'scrum', 'roadmap', 'saas'],
    text: `Pozisyon: Ürün Yöneticisi (Product Manager / Product Owner)
Aranan Nitelikler:
- Ürün vizyonu, yol haritası (roadmap), önceliklendirme çerçeveleri (RICE/MoSCoW) ve kullanıcı hikayesi (PRD) yazımı,
- Müşteri keşfi, ürün analitiği (retention, activation, funnel), A/B testleri ve veri odaklı karar alma deneyimi,
- Mühendislik, tasarım, pazarlama ve üst yönetim arasında hizalama kurma ve ticari etki üretme.`,
  },
  {
    id: 'business-analyst-mt',
    sectorId: 'ik',
    sectorLabel: 'İK, Yönetim & Danışmanlık',
    label: 'İş Analisti & Management Trainee (MT)',
    keywords: ['iş analisti', 'business analyst', 'mt', 'management trainee', 'strateji', 'iş geliştirme', 'kpi'],
    text: `Pozisyon: İş Analisti & Strateji Genç Yetenek (Management Trainee)
Aranan Nitelikler:
- İleri Excel, SQL ve Power BI/Tableau ile KPI takibi, iş gereksinimi dokümantasyonu ve yönetici sunumu hazırlama,
- Pazar analizi, rakip araştırması, iş süreci modelleme (BPMN) ve verimlilik iyileştirme önerileri geliştirme,
- Paydaş iletişimi güçlü, belirsizlik altında veri odaklı karar alabilen ve hızlı öğrenen ekip oyuncusu.`,
  },
  {
    id: 'project-consultant',
    sectorId: 'ik',
    sectorLabel: 'İK, Yönetim & Danışmanlık',
    label: 'Proje Yöneticisi & Yönetim Danışmanı',
    keywords: ['proje yöneticisi', 'pmp', 'danışman', 'consulting', 'strateji', 'dönüşüm', 'operasyon'],
    text: `Pozisyon: Proje Yöneticisi (PMP / Agile) & Yönetim Danışmanı
Aranan Nitelikler:
- Kapsam, bütçe, zaman çizelgesi, risk ve kaynak yönetimi (Waterfall/Agile hibrit proje metodolojileri) tecrübesi,
- İş problemlerini yapılandırılmış çerçevelerle (MECE, kök neden) çözme ve C-level yönetim kurulu sunumları hazırlama,
- Zorlu paydaş beklentilerini yönetme, kapsam kaymasını (scope creep) önleme ve zamanında teslimat disiplini.`,
  },

  // ===================== 13. GIDA, TARIM & ÇEVRE =====================
  {
    id: 'food-engineer',
    sectorId: 'tarim',
    sectorLabel: 'Gıda, Tarım & Çevre',
    label: 'Gıda Mühendisi & Gıda Güvenliği',
    keywords: ['gıda', 'haccp', 'iso 22000', 'brc', 'ifs', 'üretim', 'hijyen', 'kalite', 'gıda güvenliği'],
    text: `Pozisyon: Gıda Mühendisi (Kalite Güvence / Üretim / Ar-Ge)
Aranan Nitelikler:
- HACCP, ISO 22000, BRC/IFS gıda güvenliği yönetim sistemleri, Türk Gıda Kodeksi ve denetim süreçlerine hakimiyet,
- Mikrobiyolojik/kimyasal analiz yorumlama, raf ömrü çalışmaları, alerjen kontrolü ve izlenebilirlik yönetimi,
- Üretim hattında hijyen disiplini sağlama, uygunsuzluk kapatma ve ürün geliştirme projelerinde aktif çalışma.`,
  },
  {
    id: 'agriculture-engineer',
    sectorId: 'tarim',
    sectorLabel: 'Gıda, Tarım & Çevre',
    label: 'Ziraat Mühendisi & Tarım Danışmanı',
    keywords: ['ziraat', 'tarım', 'bitki koruma', 'sera', 'sulama', 'tohum', 'gübre', 'peyzaj'],
    text: `Pozisyon: Ziraat Mühendisi (Bitki Koruma / Sera / Tarımsal Satış & Danışmanlık)
Aranan Nitelikler:
- Toprak-bitki besleme, entegre zararlı yönetimi (IPM), sulama/seracılık ve iyi tarım uygulamaları (GlobalGAP) bilgisi,
- Saha denemeleri kurma, verim ve kalite takibi, üreticilere teknik danışmanlık ve tarımsal girdi satış desteği,
- Mevsimsel iklim risklerine karşı hızlı saha çözümü üretebilme ve güçlü üretici iletişimi.`,
  },
  {
    id: 'environmental-esg',
    sectorId: 'tarim',
    sectorLabel: 'Gıda, Tarım & Çevre',
    label: 'Çevre Mühendisi & Sürdürülebilirlik (ESG)',
    keywords: ['çevre', 'sürdürülebilirlik', 'esg', 'karbon', 'atık', 'arıtma', 'çed', 'iso 14001', 'enerji'],
    text: `Pozisyon: Çevre Mühendisi & Sürdürülebilirlik (ESG / Karbon) Uzmanı
Aranan Nitelikler:
- ISO 14001, atık/atıksu yönetimi, ÇED/çevre izin süreçleri ve güncel çevre mevzuatı uygulamalarına hakimiyet,
- Kurumsal karbon ayak izi (Scope 1-2-3), SKDM (CBAM), GRI sürdürülebilirlik raporlaması ve enerji verimliliği bilgisi,
- Üretim tesislerinde yasal uyumu gözetirken ekonomik ve çevreci dönüşüm projelerini yönlendirme becerisi.`,
  },

  // ===================== 14. GÜZELLİK, BAKIM & SOSYAL HİZMET =====================
  {
    id: 'beauty-aesthetics',
    sectorId: 'hizmet',
    sectorLabel: 'Güzellik, Bakım & Sosyal Hizmet',
    label: 'Estetisyen, Kuaför & Güzellik Uzmanı',
    keywords: ['estetisyen', 'güzellik', 'cilt bakımı', 'kuaför', 'berber', 'makyaj', 'spa', 'lazer', 'klinik'],
    text: `Pozisyon: Güzellik Uzmanı / Estetisyen / Kuaför & Bakım Uzmanı
Aranan Nitelikler:
- Cilt analizi, bakım/cihaz protokolleri, saç-makyaj teknikleri ve hijyen/sterilizasyon standartlarına tam uyum,
- Danışanın cilt/saç yapısına göre doğru işlem ve ürün önerisi yapabilme, işlem sonrası bakım bilgilendirmesi,
- Güler yüzlü, güven veren iletişim, randevu zamanlamasına sadakat ve yüksek müşteri memnuniyeti.`,
  },
  {
    id: 'social-worker-ngo',
    sectorId: 'hizmet',
    sectorLabel: 'Güzellik, Bakım & Sosyal Hizmet',
    label: 'Sosyal Hizmet Uzmanı & STK',
    keywords: ['sosyal hizmet', 'sosyolog', 'stk', 'vakıf', 'dernek', 'proje koordinatörü', 'vaka yönetimi', 'insani yardım'],
    text: `Pozisyon: Sosyal Hizmet Uzmanı / STK Proje & Vaka Koordinatörü
Aranan Nitelikler:
- Hassas gruplarla (çocuk, kadın, yaşlı, engelli, göçmen) vaka yönetimi, sosyal inceleme raporu ve yönlendirme deneyimi,
- Ulusal/uluslararası hibe (AB, BM) proje yazımı, saha izleme-değerlendirme (M&E) ve paydaş/kamu koordinasyonu,
- Etik sınırlar, kültürel duyarlılık, kriz anlarında soğukkanlılık ve tükenmişlikten korunarak empatik çalışma.`,
  },

  // ===================== 15. AKADEMİK & İLK STAJ =====================
  {
    id: 'academic-researcher',
    sectorId: 'akademik',
    sectorLabel: 'Akademik & İlk Staj',
    label: 'Akademisyen / Araştırma Görevlisi',
    keywords: ['akademisyen', 'araştırma görevlisi', 'yüksek lisans', 'doktora', 'tübitak', 'makale', 'öğretim görevlisi'],
    text: `Pozisyon: Araştırma Görevlisi / Akademik Bursiyer / TÜBİTAK Proje Araştırmacısı
Aranan Nitelikler:
- Literatür taraması, bilimsel araştırma metodolojisi, deney/veri analizi ve hakemli dergi (SCI/SSCI) yayın deneyimi,
- TÜBİTAK / Horizon proje yazımı, akademik sunum, ders/laboratuvar asistanlığı ve etik yayın standartlarına hakimiyet,
- Bağımsız araştırma yürütme, eleştirel düşünme ve akademik jüri önünde çalışma savunma yetkinliği.`,
  },
  {
    id: 'first-internship',
    sectorId: 'akademik',
    sectorLabel: 'Akademik & İlk Staj',
    label: 'Üniversite Öğrencisi & İlk Staj',
    keywords: ['staj', 'stajyer', 'intern', 'yeni mezun', 'öğrenci', 'genç yetenek', 'part-time', 'part time'],
    text: `Pozisyon: Üniversite Stajyeri / Uzun Dönem Stajyer / Yeni Mezun Genç Yetenek
Aranan Nitelikler:
- Akademik projeler, öğrenci kulübü veya gönüllü çalışmalarda sorumluluk almış, hızlı öğrenen ve meraklı yaklaşım,
- Temel dijital ofis araçları, zaman yönetimi, geri bildirime açıklık ve ekip içi uyumlu iletişim becerisi,
- Profesyonel iş hayatına güçlü motivasyonla katılma, soru sorma cesareti ve çözüm odaklı çalışma disiplini.`,
  },
];

export const EDITOR_INTERVIEW_SECTORS: string[] = INTERVIEW_SECTORS.filter(
  (s) => s.id !== 'all'
).map((s) => s.label);

export function normalizeTrSearch(text: string): string {
  return (text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

export function findBestMatchingInterviewPreset(
  title?: string,
  fallbackRole?: string
): InterviewJobPreset | null {
  const haystack = normalizeTrSearch(`${title || ''} ${fallbackRole || ''}`);
  if (!haystack) return null;

  let best: InterviewJobPreset | null = null;
  let bestScore = 0;

  for (const preset of INTERVIEW_JOB_PRESETS) {
    let score = 0;
    const normLabel = normalizeTrSearch(preset.label);
    const normSector = normalizeTrSearch(preset.sectorLabel);

    if (haystack.includes(normLabel) || normLabel.includes(haystack)) {
      score += 10;
    }

    for (const kw of preset.keywords) {
      const nkw = normalizeTrSearch(kw);
      if (nkw.length >= 2 && haystack.includes(nkw)) {
        score += nkw.length >= 5 ? 4 : 2;
      }
    }

    if (normSector && haystack.includes(normSector)) {
      score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      best = preset;
    }
  }

  return bestScore >= 2 ? best : null;
}
