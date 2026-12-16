export type RoleTemplateCategory =
  | 'all'
  | 'stajyer'
  | 'yazilim'
  | 'muhendis'
  | 'tasarim'
  | 'isletme'
  | 'saglik'
  | 'hukuk'
  | 'finans'
  | 'satis'
  | 'egitim'
  | 'lojistik_teknik'
  | 'turizm_gastronomi'
  | 'insan_kaynaklari'
  | 'gonulluluk';

export type TargetFieldSection = 'summary' | 'experience' | 'projects' | 'activities';

export interface PhraseSuggestion {
  id: string;
  section: TargetFieldSection;
  roleCategory: Exclude<RoleTemplateCategory, 'all'>;
  roleLabel: string;
  title: string;
  weakExample: string;
  strongTr: string;
  strongEn: string;
}

export const ROLE_CATEGORY_LABELS: Record<RoleTemplateCategory, string> = {
  all: 'Tüm Meslekler',
  stajyer: 'Staj & Yeni Mezun',
  yazilim: 'Yazılım & BT',
  muhendis: 'Mühendislik & Mimarlık',
  tasarim: 'Tasarım & Medya',
  isletme: 'İşletme & Yönetim',
  saglik: 'Sağlık, Tıp & Psikoloji',
  hukuk: 'Hukuk & Uyum',
  finans: 'Finans, Muhasebe & Sigorta',
  satis: 'Satış, Gayrimenkul & Perakende',
  egitim: 'Eğitim, Öğretmenlik & Spor',
  lojistik_teknik: 'Lojistik, İSG & Tekniker',
  turizm_gastronomi: 'Turizm, Şef, Havacılık & Estetik',
  insan_kaynaklari: 'İnsan Kaynakları',
  gonulluluk: 'STK & Gönüllülük',
};

export const CAREER_PHRASES: PhraseSuggestion[] = [
  // --- SUMMARY (HAKKIMDA) TEMPLATES ---
  {
    id: 'ph-sum-1',
    section: 'summary',
    roleCategory: 'stajyer',
    roleLabel: 'İlk Staj Adayı (1-2. Sınıf)',
    title: 'Deneyimsiz Öğrenci İçin Güçlü İlk Staj Özeti',
    weakExample: 'Staj arayan çalışkan bir üniversite öğrencisiyim.',
    strongTr:
      'Analitik problem çözme becerisini akademik projeler ve öğrenci kulübü sorumluluklarıyla pekiştiren üniversite öğrencisi. Öğrenmeye açık, takım çalışmasına yatkın ve sonuç odaklı yapısıyla yaz dönemi stajında gerçek saha projelerine değer katmayı hedefliyor.',
    strongEn:
      'Analytical undergraduate combining strong academic project execution with active student club leadership. Eager to contribute to real-world deliverables and cross-functional teams during a summer internship.',
  },
  {
    id: 'ph-sum-2',
    section: 'summary',
    roleCategory: 'yazilim',
    roleLabel: 'Yazılım & Bilgisayar Müh.',
    title: 'Full-Stack / Yazılım Stajyeri & Yeni Mezun Özeti',
    weakExample: 'Bilgisayar mühendisliği okuyorum ve kod yazmayı seviyorum.',
    strongTr:
      'Modern web mimarileri, veri yapıları ve temiz kod prensipleri üzerine odaklanan Bilgisayar Mühendisliği öğrencisi. 3+ uçtan uca açık kaynak proje geliştirmiş olup, çevik (Agile/Scrum) yazılım ekiplerinde hızlı adapte olarak üretim kalitesinde kod geliştirmeye hazırdır.',
    strongEn:
      'Computer Engineering student focused on modern web architectures, data structures, and clean code practices. Built 3+ end-to-end open-source applications and ready to deliver production-grade code within Agile engineering teams.',
  },
  {
    id: 'ph-sum-3',
    section: 'summary',
    roleCategory: 'muhendis',
    roleLabel: 'Yeni Mezun Mühendis',
    title: 'Ar-Ge, Üretim ve Tasarım Mühendisi Özeti',
    weakExample: 'Makine mühendisliğinden yeni mezun oldum, iş arıyorum.',
    strongTr:
      'CAD modelleme, mühendislik simülasyonları ve yalın üretim süreçlerinde laboratuvar ve yarışma takımı deneyimine sahip yeni mezun mühendis. Teorik altyapısını saha uygulamalarıyla birleştirerek Ar-Ge ve üretim optimizasyonu projelerinde sorumluluk almayı hedefliyor.',
    strongEn:
      'Graduate Engineer with hands-on laboratory and competition team experience in CAD modeling, engineering simulations, and lean manufacturing. Aims to leverage strong analytical foundations in R&D and production optimization projects.',
  },
  {
    id: 'ph-sum-4',
    section: 'summary',
    roleCategory: 'tasarim',
    roleLabel: 'UI/UX & Grafik Tasarımcı',
    title: 'Kullanıcı Odaklı Tasarımcı Özeti',
    weakExample: 'Figma ve Photoshop biliyorum, tasarım yapıyorum.',
    strongTr:
      'Kullanıcı araştırması, etkileşimli prototipleme ve tasarım sistemleri (Design Systems) üzerine odaklanan genç tasarımcı. Erişilebilirlik standartlarına uygun, estetik ve ölçülebilir kullanıcı deneyimleri oluşturarak dijital ürün ekiplerine yaratıcı katkı sağlamayı amaçlıyor.',
    strongEn:
      'Product & Visual Designer focused on user research, interactive prototyping, and scalable Design Systems. Dedicated to crafting accessible, aesthetic, and high-converting digital experiences.',
  },
  {
    id: 'ph-sum-5',
    section: 'summary',
    roleCategory: 'isletme',
    roleLabel: 'İşletme, Finans & MT Adayı',
    title: 'Management Trainee (MT) & Kurumsal Staj Özeti',
    weakExample: 'İktisat okuyorum, finans veya pazarlama stajı istiyorum.',
    strongTr:
      'Veri odaklı karar alma becerisini kampüs etkinliklerindeki liderlik ve sponsorluk yönetimi deneyimiyle birleştiren İİBF öğrencisi. İleri Excel analitiği ve sunum yetkinliğiyle iş geliştirme, pazarlama veya finans departmanlarında yüksek etki yaratmayı hedefliyor.',
    strongEn:
      'Business & Economics undergraduate combining data-driven analysis with campus leadership and corporate sponsorship management. Proficient in Excel analytics and executive presentations, seeking a high-impact internship or MT role.',
  },
  {
    id: 'ph-sum-6',
    section: 'summary',
    roleCategory: 'gonulluluk',
    roleLabel: 'Sosyal Sorumluluk & Burs Adayı',
    title: 'Burs, Erasmus ve Sosyal Etki Odaklı Özet',
    weakExample: 'Gönüllülük projelerine katılan aktif bir öğrenciyim.',
    strongTr:
      'Akademik başarısını sivil toplum kuruluşlarındaki gönüllü eğitmenlik ve sürdürülebilirlik projeleriyle destekleyen üniversite öğrencisi. Toplumsal fayda üreten projelerde aktif koordinasyon üstlenerek disiplinlerarası iş birlikleri geliştirmeye odaklanır.',
    strongEn:
      'Honors student complementing academic excellence with active NGO volunteering and sustainability leadership. Dedicated to driving community impact and interdisciplinary collaboration.',
  },

  // --- EXPERIENCE (DENEYİM & STAJ) TEMPLATES ---
  {
    id: 'ph-exp-1',
    section: 'experience',
    roleCategory: 'stajyer',
    roleLabel: 'Kurumsal Ofis / Operasyon Stajyeri',
    title: 'Raporlama ve Süreç İyileştirme Maddesi',
    weakExample: 'Stajda Excel tablolarını düzenledim ve rapor hazırladım.',
    strongTr:
      '• Haftalık operasyon verilerini Excel pivot tabloları ve formüllerle otomatikleştirerek departman içi raporlama süresini haftada 3 saat kısalttı.\n• 4 farklı birim arasındaki veri akışını standartlaştırarak aylık sunum hazırlıklarındaki hata payını sıfıra indirdi.',
    strongEn:
      '• Automated weekly operational tracking using Excel pivot tables, reducing recurring departmental reporting time by 3 hours per week.\n• Standardized cross-departmental data entry workflows, eliminating reporting discrepancies.',
  },
  {
    id: 'ph-exp-2',
    section: 'experience',
    roleCategory: 'yazilim',
    roleLabel: 'Yazılım Mühendisliği Stajyeri',
    title: 'Frontend / Backend Geliştirme Staj Maddesi',
    weakExample: 'Şirketin web sitesindeki hataları düzelttim ve yeni sayfa yaptım.',
    strongTr:
      '• React ve TypeScript kullanarak müşteri paneli ekranlarını yeniden yapılandırdı; bileşen önbelleklemesi ile sayfa yüklenme hızını %28 artırdı.\n• RESTful API uç noktalarını entegre ederek 12+ kullanıcı hikayesini çevik (Agile) sprint hedefleri doğrultusunda canlı ortama taşıdı.',
    strongEn:
      '• Refactored customer dashboard views using React and TypeScript, improving page load performance by 28%.\n• Integrated RESTful API endpoints and delivered 12+ user stories into production within Agile sprints.',
  },
  {
    id: 'ph-exp-3',
    section: 'experience',
    roleCategory: 'muhendis',
    roleLabel: 'Üretim / Ar-Ge Mühendis Stajyeri',
    title: 'CAD Tasarım ve Kalite Kontrol Staj Maddesi',
    weakExample: 'Fabrikada çizim yaptım ve üretim hattını inceledim.',
    strongTr:
      '• SolidWorks üzerinde 15+ mekanik alt montaj parçasının 3B modellemesini ve GD&T standartlarında teknik resimlerini hazırladı.\n• Montaj hattındaki darboğazları zaman etüdü ile analiz ederek istasyon geçiş süresini %12 iyileştiren yerleşim önerisi sundu.',
    strongEn:
      '• Created 3D CAD models and GD&T technical drawings for 15+ mechanical sub-assemblies in SolidWorks.\n• Conducted time-motion studies on the assembly line, proposing layout improvements that reduced cycle time by 12%.',
  },
  {
    id: 'ph-exp-4',
    section: 'experience',
    roleCategory: 'tasarim',
    roleLabel: 'UI/UX & Grafik Tasarım Stajyeri',
    title: 'Arayüz ve Sosyal Medya Tasarım Maddesi',
    weakExample: 'Müşteriler için sosyal medya postları ve mobil ekranlar tasarladım.',
    strongTr:
      '• Figma üzerinde yeniden kullanılabilir 30+ bileşenden oluşan tasarım sistemi (Design System) kurgulayarak tasarım-yazılım teslim süresini hızlandırdı.\n• Dijital kampanya görsellerini marka kimliğine uygun yenileyerek sosyal medya etkileşim oranlarında %40 artış sağladı.',
    strongEn:
      '• Built a scalable Figma Design System with 30+ reusable components, streamlining developer handoff.\n• Redesigned digital campaign visuals aligned with brand identity, boosting social engagement by 40%.',
  },
  {
    id: 'ph-exp-5',
    section: 'experience',
    roleCategory: 'stajyer',
    roleLabel: 'Yarı Zamanlı / Kafe / Mağaza Deneyimi',
    title: 'Müşteri İletişimi ve Kriz Yönetimi Maddesi',
    weakExample: 'Yazın kafede garsonluk ve kasa işi yaptım.',
    strongTr:
      '• Günlük ortalama 250+ müşteriye hızlı ve çözüm odaklı hizmet sundu; yoğun saatlerde sipariş ve kasa operasyonunu hatasız yönetti.\n• Ekibe yeni katılan 3 çalışma arkadaşına iş başı oryantasyon eğitimi vererek vardiya uyum süresini hızlandırdı.',
    strongEn:
      '• Delivered fast, customer-first service to 250+ daily guests, managing peak-hour POS operations accurately.\n• Onboarded and trained 3 new team members, accelerating shift readiness and team coordination.',
  },

  // --- PROJECTS (PROJELER) TEMPLATES ---
  {
    id: 'ph-proj-1',
    section: 'projects',
    roleCategory: 'yazilim',
    roleLabel: 'Yazılım & Web/Mobil Proje',
    title: 'Full-Stack / Bitirme Projesi Açıklaması',
    weakExample: 'Arkadaşlarla dönem ödevi olarak web sitesi yaptık.',
    strongTr:
      '• 4 kişilik proje ekibinde görev dağılımını koordine ederek kullanıcı doğrulamalı ve veritabanı bağlantılı tam kapsamlı web uygulamasını geliştirdi.\n• Otomatik test ve modüler API mimarisi kurarak 500+ eşzamanlı isteği gecikmesiz yanıtlayan bir yapı oluşturdu.',
    strongEn:
      '• Coordinated a 4-student team to architect and deploy a full-stack web application with authentication and relational database integration.\n• Implemented modular API endpoints capable of handling 500+ concurrent requests with low latency.',
  },
  {
    id: 'ph-proj-2',
    section: 'projects',
    roleCategory: 'muhendis',
    roleLabel: 'TEKNOFEST / TÜBİTAK / Mühendislik Projesi',
    title: 'Yarışma ve Ar-Ge Projesi Açıklaması',
    weakExample: 'TEKNOFEST yarışması için İHA kanadı tasarladık.',
    strongTr:
      '• Disiplinlerarası 10 kişilik öğrenci takımında aerodinamik ve yapısal analiz süreçlerini yürüttü; prototip ağırlığını dayanımı koruyarak %15 azalttı.\n• Teknik tasarım raporunu hazırlayarak yüzlerce takım arasından Türkiye finallerine yükselme başarısına katkıda bulundu.',
    strongEn:
      '• Led aerodynamic and structural simulation workflows in a 10-member interdisciplinary team, reducing prototype weight by 15% while maintaining strength.\n• Authored the technical design report, qualifying for the national finals among hundreds of teams.',
  },
  {
    id: 'ph-proj-3',
    section: 'projects',
    roleCategory: 'isletme',
    roleLabel: 'Pazar Araştırması & Vaka Analizi',
    title: 'İşletme / Ekonomi Araştırma Projesi',
    weakExample: 'Anket yapıp tüketici davranışlarını inceledik.',
    strongTr:
      '• 350+ katılımcıdan toplanan saha verisini istatistiksel yöntemlerle analiz ederek genç tüketicilerin dijital alışveriş eğilimlerini modelledi.\n• Bulguları yönetici özeti ve veri görselleştirme panolarıyla jüriye sunarak dönem içi en yüksek proje puanını aldı.',
    strongEn:
      '• Analyzed field survey data from 350+ respondents using statistical modeling to map Gen-Z digital purchasing behavior.\n• Presented actionable insights and data visualizations to faculty panel, earning top project honors.',
  },

  // --- ACTIVITIES & VOLUNTEERING (GÖNÜLLÜLÜK & KULÜP) TEMPLATES ---
  {
    id: 'ph-act-1',
    section: 'activities',
    roleCategory: 'gonulluluk',
    roleLabel: 'Sivil Toplum Kuruluşu (STK) Gönüllüsü',
    title: 'Eğitim ve Sosyal Sorumluluk Gönüllülüğü (TEGV, LÖSEV, TEMA vb.)',
    weakExample: 'Vakıfta çocuklara ders anlattım ve etkinliklere katıldım.',
    strongTr:
      '• Dönem boyunca haftada 4 saat ilköğretim öğrencilerine yönelik matematik ve bilim atölyeleri yürüterek 45 öğrencinin akademik gelişimine destek oldu.\n• Kampüs içi farkındalık ve bağış kampanyalarında 60+ yeni gönüllünün oryantasyon sürecini koordine etti.',
    strongEn:
      '• Facilitated weekly 4-hour math and science workshops for 45 elementary students throughout the academic year.\n• Coordinated campus awareness campaigns and onboarded 60+ new student volunteers.',
  },
  {
    id: 'ph-act-2',
    section: 'activities',
    roleCategory: 'isletme',
    roleLabel: 'Öğrenci Kulübü Yönetim Kurulu / Koordinatör',
    title: 'Zirve, Etkinlik ve Sponsorluk Liderliği',
    weakExample: 'Okul kulübünde etkinlik düzenledik ve sponsor bulduk.',
    strongTr:
      '• 750+ katılımcılı Kampüs Kariyer Zirvesi için 14 kurumsal şirketle sponsorluk görüşmelerini yürüttü ve etkinlik bütçesini %35 büyüttü.\n• 15 kişilik organizasyon ekibinin görev takibini yöneterek 2 günlük zirvenin sıfır aksamayla tamamlanmasını sağladı.',
    strongEn:
      '• Spearheaded corporate sponsorship outreach with 14 companies for a 750+ attendee Campus Career Summit, expanding event budget by 35%.\n• Managed a 15-member organizing committee to execute a 2-day summit seamlessly.',
  },

  // --- YENİ MESLEK ÖZETLERİ (SUMMARY) ---
  {
    id: 'ph-sum-saglik-1',
    section: 'summary',
    roleCategory: 'saglik',
    roleLabel: 'Hekim, Diş Hekimi & Klinik Sağlık',
    title: 'Klinik Hekim / Diş Hekimi / Hemşire Özeti',
    weakExample: 'Hastanede çalıştım, hastalarla ilgileniyorum.',
    strongTr:
      'Kanıta dayalı tanı-tedavi protokolleri, hasta güvenliği ve multidisipliner ekip çalışması alanında deneyimli sağlık profesyoneli. Yüksek hasta memnuniyeti, enfeksiyon kontrol standartları ve güncel klinik teknolojilerle kaliteli sağlık hizmeti sunmaya odaklanır.',
    strongEn:
      'Patient-centered healthcare professional experienced in evidence-based clinical protocols, safety standards, and multidisciplinary care. Committed to clinical precision and compassionate patient outcomes.',
  },
  {
    id: 'ph-sum-saglik-2',
    section: 'summary',
    roleCategory: 'saglik',
    roleLabel: 'Psikolog, Diyetisyen & Fizyoterapist',
    title: 'Danışan Odaklı Uzman (Psikolog / Diyetisyen / Fzt.) Özeti',
    weakExample: 'Psikoloji / beslenme mezunuyum, danışan kabul ediyorum.',
    strongTr:
      'Bireysel değerlendirme, bilimsel terapi/takip protokolleri ve sürdürülebilir danışan uyumu konularında uzmanlaşmış klinik uygulayıcı. Etik ilkelere bağlı, ölçülebilir iyileşme hedefleriyle çalışan ve yüz yüze/online danışmanlık süreçlerini uçtan uca yöneten bir yaklaşıma sahiptir.',
    strongEn:
      'Clinical practitioner specializing in evidence-based assessment, tailored intervention plans, and high client adherence across in-person and telehealth settings.',
  },
  {
    id: 'ph-sum-hukuk-1',
    section: 'summary',
    roleCategory: 'hukuk',
    roleLabel: 'Avukat, Hukuk Müşaviri & Uyum',
    title: 'Avukat & Kurumsal Hukuk Müşaviri Özeti',
    weakExample: 'Hukuk mezunuyum, dava ve sözleşme işlerine bakıyorum.',
    strongTr:
      'Ticaret hukuku, iş hukuku, sözleşme müzakereleri ve KVKK uyum süreçlerinde deneyimli avukat. Dava risk analizini ticari hedeflerle dengeleyerek kurumlara önleyici hukuki danışmanlık ve etkin uyuşmazlık çözümü sunar.',
    strongEn:
      'Attorney experienced in commercial law, contract negotiation, labor compliance, and GDPR/KVKK frameworks. Delivers proactive legal risk mitigation aligned with business objectives.',
  },
  {
    id: 'ph-sum-finans-1',
    section: 'summary',
    roleCategory: 'finans',
    roleLabel: 'SMMM, Mali İşler & Sigorta Uzmanı',
    title: 'Muhasebe, Denetim & Sigortacılık Özeti',
    weakExample: 'Muhasebe ve finans alanında çalışmak istiyorum.',
    strongTr:
      'Tek Düzen Hesap Planı, UFRS/TFRS raporlama, vergi mevzuatı, bütçe kontrolü ve ERP (SAP/Logo) süreçlerinde deneyimli finans uzmanı. Hatasız mali kapanış, nakit akışı optimizasyonu ve mevzuata tam uyum sağlamaya odaklanır.',
    strongEn:
      'Finance and accounting specialist experienced in IFRS reporting, tax compliance, budgeting, and ERP operations. Focused on accurate period-end closings and cash flow optimization.',
  },
  {
    id: 'ph-sum-satis-1',
    section: 'summary',
    roleCategory: 'satis',
    roleLabel: 'Satış, Gayrimenkul & Mağaza Müdürü',
    title: 'Hedef Odaklı Satış / Gayrimenkul / Perakende Özeti',
    weakExample: 'İnsan ilişkilerim iyidir, satış yapmayı severim.',
    strongTr:
      'B2B/B2C portföy geliştirme, müzakere yönetimi, CRM analitiği ve müşteri memnuniyeti odaklı satış profesyoneli. Düzenli ciro hedefi aşımı, yüksek dönüşüm oranı ve uzun vadeli müşteri sadakati oluşturmada kanıtlanmış performansa sahiptir.',
    strongEn:
      'Results-driven sales and retail professional with proven success in pipeline growth, negotiation, CRM tracking, and consistently exceeding revenue KPIs.',
  },
  {
    id: 'ph-sum-egitim-1',
    section: 'summary',
    roleCategory: 'egitim',
    roleLabel: 'Öğretmen, Okul Öncesi & Spor Koçu',
    title: 'Branş / Okul Öncesi Öğretmeni & Antrenör Özeti',
    weakExample: 'Öğretmenim, çocuklarla iyi anlaşıyorum.',
    strongTr:
      'Öğrenci/danışan merkezli öğretim tasarımı, bireysel gelişim takibi ve modern eğitim teknolojilerini sınıf/saha pratiğine entegre eden eğitmen. Güçlü iletişim, ölçülebilir öğrenme çıktıları ve motive edici rehberlik anlayışıyla çalışır.',
    strongEn:
      'Dedicated educator and coach integrating personalized instruction, modern learning tools, and measurable progress tracking to maximize student engagement and outcomes.',
  },
  {
    id: 'ph-sum-lojistik-1',
    section: 'summary',
    roleCategory: 'lojistik_teknik',
    roleLabel: 'Lojistik, İSG, CNC & Tekniker',
    title: 'Tedarik Zinciri, İSG & Teknik Operasyon Özeti',
    weakExample: 'Fabrikada / depoda teknisyen veya sorumlu olarak çalıştım.',
    strongTr:
      'Kesintisiz üretim/lojistik operasyonu, teknik standartlar, iş güvenliği (İSG) ve sıfır hata kalite disipliniyle çalışan saha uzmanı. Maliyet ve duruş sürelerini azaltan pratik iyileştirmelerle operasyonel verimliliği artırır.',
    strongEn:
      'Hands-on operations and technical specialist committed to zero-defect quality, workplace safety (HSE), and continuous efficiency improvements across production and logistics.',
  },
  {
    id: 'ph-sum-turizm-1',
    section: 'summary',
    roleCategory: 'turizm_gastronomi',
    roleLabel: 'Şef, Otelcilik, Havacılık & Estetisyen',
    title: 'Hizmet, Gastronomi, Havacılık & Güzellik Uzmanı Özeti',
    weakExample: 'Otelde / mutfakta / güzellik merkezinde çalıştım.',
    strongTr:
      'Yüksek hizmet kalitesi, hijyen/emniyet protokolleri ve çok kültürlü misafir memnuniyeti standartlarında deneyimli hizmet sektörü profesyoneli. Yoğun operasyon temposunda ekip koordinasyonu ve marka sadakati oluşturma konusunda uzmandır.',
    strongEn:
      'Service excellence professional experienced in hospitality, safety/hygiene protocols, and high-touch guest experiences under fast-paced operational standards.',
  },
  {
    id: 'ph-sum-ik-1',
    section: 'summary',
    roleCategory: 'insan_kaynaklari',
    roleLabel: 'İK Uzmanı, HRBP & İşe Alım',
    title: 'İnsan Kaynakları & Yetenek Yönetimi Özeti',
    weakExample: 'İnsan kaynakları alanında işe alım ve özlük işleri yapıyorum.',
    strongTr:
      'Uçtan uca işe alım, yetkinlik bazlı mülakat, 4857 sayılı İş Kanunu, bordro/özlük süreçleri ve çalışan bağlılığı projelerinde deneyimli İK uzmanı. Veri odaklı İK metrikleriyle doğru yeteneği kuruma kazandırmaya odaklanır.',
    strongEn:
      'HR specialist skilled in end-to-end talent acquisition, competency-based interviewing, labor law compliance, and data-driven employee engagement initiatives.',
  },

  // --- YENİ MESLEK DENEYİM MADDELERİ (EXPERIENCE) ---
  {
    id: 'ph-exp-saglik-1',
    section: 'experience',
    roleCategory: 'saglik',
    roleLabel: 'Klinik Hekim / Diş Hekimi / Hemşire',
    title: 'Poliklinik, Hasta Takibi & Protokol İyileştirme Maddesi',
    weakExample: 'Hastalara baktım ve tedavilerini yaptım.',
    strongTr:
      '• Günlük ortalama 25+ hastanın tanı, tedavi planlama ve takip süreçlerini uluslararası klinik kılavuzlara uygun olarak yönetti.\n• Dijital kayıt ve hasta bilgilendirme protokolünü standardize ederek randevu uyumunu ve hasta memnuniyetini %30 artırdı.',
    strongEn:
      '• Managed diagnosis, treatment planning, and follow-up for 25+ daily patients in full alignment with clinical guidelines.\n• Standardized digital charting and patient education workflows, improving care adherence by 30%.',
  },
  {
    id: 'ph-exp-saglik-2',
    section: 'experience',
    roleCategory: 'saglik',
    roleLabel: 'Psikolog / Diyetisyen / Fizyoterapist',
    title: 'Danışan Seans & Ölçülebilir İyileşme Maddesi',
    weakExample: 'Danışanlarla seans yaptım ve program yazdım.',
    strongTr:
      '• Haftalık 20+ bireysel seans yürüterek her danışan için bilimsel ölçeklere dayalı kişiselleştirilmiş ilerleme planı oluşturdu.\n• Yapılandırılmış haftalık ara takip sistemiyle 3 aylık danışan devam oranını %80’in üzerine çıkardı.',
    strongEn:
      '• Delivered 20+ weekly client sessions utilizing standardized assessments and personalized progress plans.\n• Implemented structured weekly check-ins, elevating 3-month client retention above 80%.',
  },
  {
    id: 'ph-exp-hukuk-1',
    section: 'experience',
    roleCategory: 'hukuk',
    roleLabel: 'Avukat & Hukuk Müşaviri',
    title: 'Sözleşme, Dava & KVKK Uyum Maddesi',
    weakExample: 'Sözleşme inceledim ve duruşmalara girdim.',
    strongTr:
      '• Ticari dağıtım, NDA, hizmet ve kira sözleşmelerini inceleyip revize ederek yıllık 60+ sözleşmede hukuki riskleri minimize etti.\n• UYAP üzerinden 120+ dava ve icra dosyasının süreli takiplerini sıfır hak kaybıyla yürüttü.',
    strongEn:
      '• Reviewed and negotiated 60+ commercial, NDA, and vendor agreements annually, mitigating contractual liability.\n• Managed 120+ litigation and enforcement dockets with zero missed statutory deadlines.',
  },
  {
    id: 'ph-exp-finans-1',
    section: 'experience',
    roleCategory: 'finans',
    roleLabel: 'Muhasebe / SMMM / Sigorta Uzmanı',
    title: 'Mali Kapanış, Bütçe & Risk Analizi Maddesi',
    weakExample: 'Faturaları girdim, beyanname ve poliçe hazırladım.',
    strongTr:
      '• Aylık mizan, KDV/Muhtasar beyannameleri ve cari mutabakat süreçlerini yasal sürelerden 3 gün önce hatasız tamamladı.\n• Gider kalemleri ve tahsilat yaşlandırma analiziyle nakit akışı verimliliğini %14 iyileştirdi.',
    strongEn:
      '• Completed monthly trial balances, tax filings, and reconciliations accurately 3 days ahead of statutory deadlines.\n• Analyzed expense variances and receivables aging, improving cash flow efficiency by 14%.',
  },
  {
    id: 'ph-exp-satis-1',
    section: 'experience',
    roleCategory: 'satis',
    roleLabel: 'Satış / Gayrimenkul / Mağaza Yöneticisi',
    title: 'Ciro Hedefi, Portföy & Dönüşüm Maddesi',
    weakExample: 'Müşterilerle görüştüm ve satış yaptım.',
    strongTr:
      '• Çeyreklik satış kotasını üst üste 4 dönem %115+ oranında aşarak bölge sıralamasında ilk 3’te yer aldı.\n• CRM takip disiplini ve çapraz satış (cross-sell) stratejisiyle ortalama sepet/işlem değerini %22 büyüttü.',
    strongEn:
      '• Exceeded quarterly revenue quotas at 115%+ for 4 consecutive quarters, ranking in the regional top 3.\n• Increased average deal/basket size by 22% through disciplined CRM follow-ups and cross-selling.',
  },
  {
    id: 'ph-exp-muhendis-2',
    section: 'experience',
    roleCategory: 'muhendis',
    roleLabel: 'Mimar / İnşaat Müh. / Elektrik-Otomasyon',
    title: 'Proje, Şantiye, BIM & Saha Devreye Alma Maddesi',
    weakExample: 'Şantiyede ve ofiste projelere baktım.',
    strongTr:
      '• Uygulama çizimleri, metraj-hakediş ve disiplinlerarası koordinasyon süreçlerini yöneterek saha revizyon maliyetini %18 azalttı.\n• İş programı ve taşeron kalite kontrollerini titizlikle yürüterek projeyi planlanan teslim tarihinden önce tamamladı.',
    strongEn:
      '• Managed technical drawings, BOQ/progress billing, and cross-disciplinary coordination, reducing site rework costs by 18%.\n• Supervised subcontractor quality and schedules to deliver project milestones ahead of deadline.',
  },
  {
    id: 'ph-exp-egitim-1',
    section: 'experience',
    roleCategory: 'egitim',
    roleLabel: 'Öğretmen / Okul Öncesi / Spor Koçu',
    title: 'Ders Tasarımı, Gelişim Takibi & Başarı Maddesi',
    weakExample: 'Ders anlattım ve sınav/antrenman yaptırdım.',
    strongTr:
      '• Farklı öğrenme hızlarına uygun etkileşimli ders/antrenman planları geliştirerek dönem sonu ölçme başarısında %24 artış sağladı.\n• Düzenli gelişim raporlaması ve birebir geri bildirim görüşmeleriyle veli/üye memnuniyetini %95 seviyesine taşıdı.',
    strongEn:
      '• Designed differentiated instructional/training plans that boosted end-of-term performance metrics by 24%.\n• Maintained 95% parent/client satisfaction through structured progress reports and feedback sessions.',
  },
  {
    id: 'ph-exp-lojistik-1',
    section: 'experience',
    roleCategory: 'lojistik_teknik',
    roleLabel: 'Lojistik / İSG / CNC & Teknik Bakım',
    title: 'Saha Operasyonu, Kalite & Verimlilik Maddesi',
    weakExample: 'Sevkiyat / tezgâh / bakım işlerini yaptım.',
    strongTr:
      '• Günlük sevkiyat/üretim çizelgesini ve kalite tolerans kontrollerini %99,4 zamanında ve hatasız teslimat oranıyla gerçekleştirdi.\n• Periyodik önleyici bakım ve 5S düzenlemeleriyle plansız makine/operasyon duruşlarını %26 azalttı.',
    strongEn:
      '• Executed daily production/dispatch schedules with 99.4% on-time and defect-free quality compliance.\n• Cut unplanned equipment/operational downtime by 26% through preventive maintenance and 5S practices.',
  },
  {
    id: 'ph-exp-turizm-1',
    section: 'experience',
    roleCategory: 'turizm_gastronomi',
    roleLabel: 'Şef / Otelcilik / Havacılık / Estetisyen',
    title: 'Misafir Deneyimi, Hijyen & Operasyon Maddesi',
    weakExample: 'Müşterilere hizmet verdim ve hijyene dikkat ettim.',
    strongTr:
      '• Uluslararası hijyen, emniyet ve servis protokollerine %100 uyumla yoğun sezon operasyonunu yüksek puanla (4.9/5) yönetti.\n• Maliyet/stok kontrolü ve kişiselleştirilmiş misafir önerileriyle tekrar ziyaret ve paket yenileme oranını %28 artırdı.',
    strongEn:
      '• Delivered peak-season operations with 100% hygiene/safety compliance and a 4.9/5 guest satisfaction rating.\n• Boosted repeat visits and service retention by 28% via tailored recommendations and cost control.',
  },
  {
    id: 'ph-exp-ik-1',
    section: 'experience',
    roleCategory: 'insan_kaynaklari',
    roleLabel: 'İnsan Kaynakları & Yetenek Kazanımı',
    title: 'İşe Alım Süresi, Oryantasyon & Bağlılık Maddesi',
    weakExample: 'Aday aradım, mülakat yaptım ve evrak topladım.',
    strongTr:
      '• Yılda 50+ beyaz ve mavi yaka pozisyonu için uçtan uca işe alım yürütüp ortalama pozisyon kapatma süresini 36 günden 21 güne indirdi.\n• Yapılandırılmış 90 günlük oryantasyon programıyla ilk yıl çalışan devir hızını (turnover) %16 azalttı.',
    strongEn:
      '• Managed end-to-end recruitment for 50+ annual hires, cutting average time-to-fill from 36 to 21 days.\n• Launched a structured 90-day onboarding framework that reduced first-year turnover by 16%.',
  },
];
