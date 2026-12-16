import {
  CommunitySuccessStory,
  HistoricalStoryCategory,
  HistoricalSuccessStory,
  SuccessStoryCategory,
} from '../types/cv';

export const SUCCESS_STORY_CATEGORY_LABELS: Record<SuccessStoryCategory, string> = {
  interview: 'Mülakat Başarısı',
  internship: 'İlk Staj Kabulü',
  offer: 'İş Teklifi',
  career_switch: 'Kariyer Geçişi',
  abroad: 'Yurt Dışı Kabul',
};

export const SUCCESS_STORY_SECTORS: string[] = [
  'Yazılım & Teknoloji',
  'Mühendislik & Ar-Ge',
  'Finans & Danışmanlık',
  'Tasarım & Ürün',
  'Pazarlama & İşletme',
  'Sağlık & Bilim',
  'Hukuk & Kamu',
  'Diğer',
];

export const ANONYMOUS_ALIAS_PRESETS: string[] = [
  'Anonim Yazılım Adayı',
  'Anonim Mühendislik Öğrencisi',
  'Anonim Tasarım Stajyeri',
  'Anonim Finans Analisti',
  'Anonim Yeni Mezun',
  'Anonim Kariyer Yolcusu',
  'Anonim Ürün Adayı',
  'Anonim Ar-Ge Mühendisi',
];

export const SEED_COMMUNITY_STORIES: CommunitySuccessStory[] = [
  {
    id: 'seed-story-1',
    authorAlias: 'Anonim Yazılım Adayı #418',
    category: 'internship',
    sector: 'Yazılım & Teknoloji',
    title: '43 Retten Sonra İlk Büyük Teknoloji Şirketi Yaz Stajımı Aldım',
    story:
      'Üçüncü sınıfta neredeyse her gün başvuru yapıp haftalarca sessizlik veya otomatik ret mailleri aldım. Sorunun bilgimde değil, CV’mdeki projeleri "yaptım, kullandım" diye pasif anlatmamda olduğunu fark ettim. Tüm proje açıklamalarını ölçülebilir sonuçlara çevirdim, GitHub linkimi QR kod olarak ekledim ve her mülakat öncesi STAR metoduyla 5 soruya sesli prova yaptım. Sonraki 9 başvurudan 4 teknik mülakat daveti geldi ve ilk tercih ettiğim ekipten kabul aldım.',
    keyTip:
      'Teknik mülakatta bilmediğiniz bir soru geldiğinde susmak yerine yüksek sesle düşünme sürecinizi paylaşın; mülakatçılar ezberden çok problem çözme yaklaşımına bakıyor.',
    inspiredCount: 64,
    helpfulCount: 41,
    congratsCount: 52,
    createdAt: '2026-10-18T11:20:00.000Z',
    isSeed: true,
  },
  {
    id: 'seed-story-2',
    authorAlias: 'Anonim Endüstri Müh. Mezunu #209',
    category: 'interview',
    sector: 'Finans & Danışmanlık',
    title: 'Sıfır Kurumsal Deneyimle Vaka Mülakatını Nasıl Geçtim?',
    story:
      'Mezun olduğumda hiç kurumsal stajım yoktu ve bunun mülakatlarda elenme sebebim olacağını düşünüyordum. Kulüp organizasyonlarında yönettiğim bütçe ve sponsorluk çalışmalarını gerçek bir iş deneyimi gibi rakamlarla CV’me yazdım. Panel mülakatta bana "Neden deneyimsiz bir adayı seçelim?" diye sorduklarında, öğrenci topluluğunda 600 kişilik etkinliği 3 haftada nasıl krizsiz yönettiğimi verilerle anlattım. İki gün sonra teklif telefonu geldi.',
    keyTip:
      'Deneyiminiz azsa okul projelerinizi ve kulüp görevlerinizi küçümsemeyin; sorumluluk, sayısal çıktı ve zaman baskısı altında aldığınız kararları öne çıkarın.',
    inspiredCount: 49,
    helpfulCount: 38,
    congratsCount: 31,
    createdAt: '2026-10-25T15:40:00.000Z',
    isSeed: true,
  },
  {
    id: 'seed-story-3',
    authorAlias: 'Anonim UX Tasarımcısı #774',
    category: 'career_switch',
    sector: 'Tasarım & Ürün',
    title: 'Mimarlıktan Ürün Tasarımına Geçişte 3. Mülakatta Teklif Aldım',
    story:
      'İki yıl mimarlık ofisinde çalıştıktan sonra dijital ürün tasarımına geçmeye karar verdim. İlk iki başvuruda "doğrudan sektör deneyiminiz yok" geri bildirimi aldım. Bunun üzerine mevcut iki gerçek uygulamanın kullanıcı akışını baştan tasarlayıp vaka çalışması (case study) haline getirdim ve CV’me tek taramayla açılan portfolyo QR kodu koydum. İK görüşmesinde portfolyomu telefondan anında incelediler ve tasarım direktörüyle yapılan final turundan sonra kabul aldım.',
    keyTip:
      'Alan değiştirirken "ben bu işi yapabilirim" demek yerine, hedef şirketle benzer bir problemi çözen 2 somut vaka çalışması hazırlayıp masaya koyun.',
    inspiredCount: 57,
    helpfulCount: 45,
    congratsCount: 39,
    createdAt: '2026-11-02T09:15:00.000Z',
    isSeed: true,
  },
  {
    id: 'seed-story-4',
    authorAlias: 'Anonim Makine Adayı #531',
    category: 'offer',
    sector: 'Mühendislik & Ar-Ge',
    title: 'TEKNOFEST Projem Savunma Sanayii Ar-Ge Mülakatında Fark Yarattı',
    story:
      'Not ortalamam 2.85 olduğu için büyük Ar-Ge firmalarına çağrılmayacağımı sanıyordum. CV’min ilk yarısını tamamen bitirme projem ve TEKNOFEST’te yaptığım termal analiz sonuçlarına ayırdım. Teknik görüşmede 45 dakika boyunca sadece tasarım hatalarımı nasıl tespit edip iyileştirdiğimi konuştuk. Mühendislik yöneticisi, başarısız prototipi açıkça anlatıp çözdüğüm için ekibe uygun olduğumu söyledi.',
    keyTip:
      'Mülakatlarda sadece kusursuz başarıları değil, bozulan bir sistemi veya yanlış giden bir testi nasıl analiz edip düzelttiğinizi anlatmak büyük güven verir.',
    inspiredCount: 73,
    helpfulCount: 54,
    congratsCount: 61,
    createdAt: '2026-11-08T18:05:00.000Z',
    isSeed: true,
  },
  {
    id: 'seed-story-5',
    authorAlias: 'Anonim Veri Bilimi Adayı #116',
    category: 'abroad',
    sector: 'Yazılım & Teknoloji',
    title: 'Almanya’da Uzaktan İngilizce Mülakatla İlk Yurt Dışı Teklifim',
    story:
      'Avrupa başvurularında ATS sistemine takılmamak için CV’mi İngilizceye çevirip ilan anahtar kelimeleriyle eşleştirdim. İlk İngilizce mülakatta heyecandan cümlelerim dağılmıştı; ikinci mülakattan önce beklenen zorlu soruları çıkarıp kısa anahtar cümlelerle çalıştım. Özellikle "Bize sormak istediğiniz bir soru var mı?" kısmında ekibin ilk 90 günlük beklentisini sorduğumda konuşma tamamen samimi bir sohbete döndü ve kabul aldım.',
    keyTip:
      'Mülakatın sonunda mutlaka "Bu rolde ilk 90 günde başarılı sayılmam için hangi çıktılar en kritik?" sorusunu sorun; sizi hemen çalışan gibi konumlandırır.',
    inspiredCount: 82,
    helpfulCount: 67,
    congratsCount: 74,
    createdAt: '2026-11-12T14:30:00.000Z',
    isSeed: true,
  },
  {
    id: 'seed-story-6',
    authorAlias: 'Anonim Pazarlama Adayı #892',
    category: 'offer',
    sector: 'Pazarlama & İşletme',
    title: 'Kısa ve Kişiselleştirilmiş Ön Yazı Sayesinde 24 Saatte Görüşme Aldım',
    story:
      'Aynı genel CV’yi onlarca ilana göndermek yerine, gerçekten çalışmak istediğim 5 markayı seçtim. Her birinin sosyal medya kampanyasını inceleyip 3 maddelik küçük bir gözlem notunu ön yazıma ve başvuru e-postama ekledim. Başvurduğum günün ertesi sabahı İK müdürü doğrudan aradı ve "Ön yazını ekip lideriyle paylaştık, yarın görüşebilir miyiz?" dedi.',
    keyTip:
      'Başvurduğunuz şirketin ürününe dair 2 cümlelik gerçek bir gözlem yazmak, yüzlerce kopyala-yapıştır başvuru arasından anında sıyrılmanızı sağlar.',
    inspiredCount: 44,
    helpfulCount: 51,
    congratsCount: 29,
    createdAt: '2026-11-15T10:10:00.000Z',
    isSeed: true,
  },
];

export const HISTORICAL_CATEGORY_LABELS: Record<
  HistoricalStoryCategory | 'all',
  string
> = {
  all: 'Tüm Efsaneler',
  teknoloji: 'Teknoloji',
  sanayi: 'Sanayi & Otomotiv',
  girisimcilik: 'Girişimcilik',
  medya: 'Medya & Yaratıcılık',
  bilim: 'Bilim & Öncülük',
};

export const HISTORICAL_SUCCESS_STORIES: HistoricalSuccessStory[] = [
  {
    id: 'hist-steve-jobs',
    name: 'Steve Jobs',
    roleTitle: 'Kurucu Ortak & CEO',
    companyOrField: 'Apple, NeXT, Pixar',
    era: '1955 – 2011',
    origin: 'ABD',
    category: 'teknoloji',
    categoryLabel: 'Teknoloji',
    monogram: 'SJ',
    accentHex: '#1D4ED8',
    turningPointTitle: '30 Yaşında Kendi Kurduğu Şirketten Kovuldu',
    turningPointSummary:
      '1985 yılında kendi garajında kurduğu Apple’ın yönetim kurulu tarafından görevden alındı. Kamuoyu önünde yaşadığı bu büyük başarısızlık, kariyerinin en yaratıcı dönemini başlattı.',
    storyParagraphs: [
      'Steve Jobs, 20 yaşında ailesinin garajında Steve Wozniak ile Apple’ı kurdu ve 10 yıl içinde milyar dolarlık bir teknoloji şirketine dönüştürdü. Ancak 1985’te yönetim kuruluyla yaşadığı görüş ayrılıklarının ardından bizzat işe aldığı CEO ile ters düşerek kendi kurduğu şirketten çıkarıldı.',
      'Jobs o dönemi "Hayatımın en yıkıcı ama başıma gelebilecek en iyi şey" diye tanımladı. Başarılı olmanın getirdiği ağırlık yerini yeniden başlamanın hafifliğine bıraktı. NeXT bilgisayar şirketini kurdu ve animasyon stüdyosu Pixar’ı satın alarak sinema tarihini değiştirdi.',
      '1997’de iflasın eşiğindeki Apple, NeXT’i satın aldığında Jobs şirkete geri döndü. iMac, iPod, iPhone ve iPad ile yalnızca Apple’ı kurtarmakla kalmadı; çağdaş kişisel teknoloji, müzik ve tasarım anlayışını yeniden tanımladı.',
    ],
    careerLessons: [
      'Bir kapının sertçe kapanması, daha büyük bir yeniden doğuşun başlangıcı olabilir.',
      'Tasarım ve sadelik sadece görünüm değil, bir ürünün nasıl çalıştığıdır.',
      'Farklı disiplinleri (kaligrafi, mühendislik, hikaye anlatımı) birleştirmek benzersiz bir kariyer avantajı yaratır.',
    ],
    quote:
      'Noktaları ileriye bakarak birleştiremezsiniz; onları yalnızca geriye baktığınızda birleştirebilirsiniz.',
    initialInspiredCount: 248,
  },
  {
    id: 'hist-henry-ford',
    name: 'Henry Ford',
    roleTitle: 'Kurucu & Sanayici',
    companyOrField: 'Ford Motor Company',
    era: '1863 – 1947',
    origin: 'ABD',
    category: 'sanayi',
    categoryLabel: 'Sanayi & Otomotiv',
    monogram: 'HF',
    accentHex: '#0F766E',
    turningPointTitle: 'İki Kez İflas Etti, 40 Yaşında Devrim Yaptı',
    turningPointSummary:
      'Detroit Automobile Company ve Henry Ford Company girişimleri yatırımcı baskısı ve üretim sorunları nedeniyle battı. Ford, üçüncü denemesinde modern montaj hattını kurarak dünyayı değiştirdi.',
    storyParagraphs: [
      'Michigan’da bir çiftlikte doğan Henry Ford, genç yaşta saat tamir ederek mekaniğe olan tutkusunu keşfetti. Edison Illuminating Company’de başmühendis olarak çalışırken geceleri kendi benzinli motorunu geliştirdi.',
      'İlk otomobil şirketi 1899’da kuruldu fakat yüksek maliyetler ve yavaş üretim yüzünden kısa sürede kapandı. İkinci şirketinden ise ortaklarıyla yaşadığı anlaşmazlık sonucu ayrılmak zorunda kaldı. Çevresindekiler 40 yaşına yaklaşmış bir mühendisin artık vazgeçmesi gerektiğini söylüyordu.',
      '1903’te üçüncü kez Ford Motor Company’yi kurdu. 1908’de piyasaya sürdüğü Model T ve 1913’te devreye aldığı hareketli montaj hattı sayesinde bir otomobilin üretim süresini 12 saatten 93 dakikaya indirdi; otomobili zenginlerin lüksü olmaktan çıkarıp milyonlarca insanın erişebileceği bir araca dönüştürdü.',
    ],
    careerLessons: [
      'İlk iki denemenin başarısız olması yeteneksizlik değil, doğru sistemi bulana kadar ödenen öğrenme bedelidir.',
      'Süreci sadeleştirmek ve ölçeklenebilir bir sistem kurmak, tekil çabadan çok daha büyük etki yaratır.',
      'Başarı için geç kalmış sayılmazsınız; Henry Ford devrimini 40 yaşından sonra gerçekleştirdi.',
    ],
    quote:
      'Başarısızlık, yalnızca daha akıllıca yeniden başlama fırsatıdır.',
    initialInspiredCount: 214,
  },
  {
    id: 'hist-vehbi-koc',
    name: 'Vehbi Koç',
    roleTitle: 'Kurucu & İş İnsanı',
    companyOrField: 'Koç Holding',
    era: '1901 – 1996',
    origin: 'Türkiye',
    category: 'sanayi',
    categoryLabel: 'Sanayi & Otomotiv',
    monogram: 'VK',
    accentHex: '#B45309',
    turningPointTitle: 'Ankara’da Küçük Bir Bakkal Dükkânından Sanayi Devine',
    turningPointSummary:
      '16 yaşında okuldan ayrılıp babasının açtığı mütevazı bakkal dükkânında ticarete başladı; disiplin, güvenilirlik ve kurumsallaşma vizyonuyla Türkiye’nin en büyük sanayi topluluğunu inşa etti.',
    storyParagraphs: [
      'Vehbi Koç, 1917 yılında Ankara’da küçük bir bakkal dükkânında ayakkabı lastiği, şeker ve zeytin satarak iş hayatına adım attı. Ankara’nın başkent olmasıyla birlikte şehrin altyapı ve inşaat ihtiyacını erken fark ederek nalburiye ve inşaat malzemeleri ticaretiyle işini büyüttü.',
      'Ticaretle yetinmeyip Türkiye’nin kendi sanayisini kurması gerektiğine inandı. Ford ve Mobil gibi uluslararası şirketlerin temsilciliklerini aldıktan sonra yerli üretim hamlesini başlattı; ampul, buzdolabı, traktör ve otomobil fabrikalarıyla ülkenin modern sanayi altyapısına öncülük etti.',
      'Kariyerinin en büyük başarısını yalnızca ticari büyümede değil, işi tek kişiye bağımlı olmaktan çıkarıp profesyonel yöneticilerle kalıcı bir kurum kültürü oluşturmakta gördü.',
    ],
    careerLessons: [
      'Küçük başlamak engel değildir; önemli olan her işi titizlikle yapmak ve verilen sözü tutmaktır.',
      'Dönemin değişen ihtiyaçlarını erken gözlemlemek kariyerde ve girişimcilikte en büyük kaldıraçtır.',
      'Kalıcı başarı, tek başına çalışmakla değil güçlü ekip ve güven kültürü kurmakla gelir.',
    ],
    quote:
      'En önemli sermayemiz insan kaynağımızdır; güven kaybetmektense para kaybetmeyi tercih ederim.',
    initialInspiredCount: 193,
  },
  {
    id: 'hist-soichiro-honda',
    name: 'Soichiro Honda',
    roleTitle: 'Kurucu & Mühendis',
    companyOrField: 'Honda Motor Co.',
    era: '1906 – 1991',
    origin: 'Japonya',
    category: 'sanayi',
    categoryLabel: 'Sanayi & Otomotiv',
    monogram: 'SH',
    accentHex: '#DC2626',
    turningPointTitle: 'Toyota İş Mülakatından Reddedildi, Kendi İmparatorluğunu Kurdu',
    turningPointSummary:
      'Mühendislik iş başvurusunda reddedildi, fabrikası savaş ve depremle iki kez yerle bir oldu. Pes etmeyip bisikletlere küçük motor takarak Honda’yı kurdu.',
    storyParagraphs: [
      'Bir demircinin oğlu olan Soichiro Honda, 1938’de okula giderken bir yandan da kendi atölyesinde piston segmanı tasarladı. Tüm birikimini harcadı, hatta eşinin mücevherlerini rehin verdi; ancak Toyota ilk prototipleri standart dışı bulup reddetti.',
      'Honda yılmadı, üniversitede metalürji derslerine girerek iki yıl boyunca tasarımını mükemmelleştirdi ve sonunda sözleşmeyi kazandı. Tam fabrikasını kurmuşken II. Dünya Savaşı bombardımanı ve ardından gelen deprem tesisini iki kez yıktı.',
      'Savaş sonrası yakıt kıtlığında bisikletlere küçük yedek motorlar takarak ürettiği motorlu bisikletler büyük talep gördü. Bu küçük atölye kısa sürede dünyanın en büyük motosiklet ve otomobil üreticilerinden biri haline geldi.',
    ],
    careerLessons: [
      'Bir iş mülakatından veya müşteriden alınan ret, teknik becerilerinizi keskinleştirmek için en dürüst geri bildirimdir.',
      'Kontrolünüz dışındaki krizler (ekonomi, talihsizlik) planınızı bozabilir ama öğrendiğiniz mühendislik ve azim sizde kalır.',
      'Gerçek başarı, çoğu zaman art arda gelen %99 başarısız denemenin sonunda gelen %1’lik kırılmadır.',
    ],
    quote:
      'Başarı, yüzde doksan dokuz başarısızlıktan doğar.',
    initialInspiredCount: 176,
  },
  {
    id: 'hist-walt-disney',
    name: 'Walt Disney',
    roleTitle: 'Kurucu & Yapımcı',
    companyOrField: 'The Walt Disney Company',
    era: '1901 – 1966',
    origin: 'ABD',
    category: 'medya',
    categoryLabel: 'Medya & Yaratıcılık',
    monogram: 'WD',
    accentHex: '#4338CA',
    turningPointTitle: '“Hayal Gücü Yetersiz” Denilerek İşten Kovuldu',
    turningPointSummary:
      'Genç bir çizerken çalıştığı gazeteden "yeterince yaratıcı olmadığı" gerekçesiyle kovuldu; ilk animasyon stüdyosu iflas etti ve bankalardan yüzlerce kez ret aldı.',
    storyParagraphs: [
      '1919’da Kansas City Star gazetesinde çalışan genç Walt Disney, editörünün "yeterince hayal gücü ve özgün fikri yok" değerlendirmesiyle işten çıkarıldı. Kendi kurduğu Laugh-O-Gram animasyon stüdyosu da 1923’te iflas edince cebinde 40 dolarla Hollywood’a gitti.',
      'İlk popüler karakteri Oswald the Lucky Rabbit’in telif haklarını dağıtımcı şirket elinden aldığında ekibinin büyük kısmı ayrıldı. Dönüş treninde karaladığı yeni karakter Mickey Mouse, sesli animasyon teknolojisiyle birleşerek dünya çapında fenomene dönüştü.',
      'Disneyland fikrini hayata geçirmek için 300’den fazla finansman görüşmesinden ret almasına rağmen vizyonundan vazgeçmedi ve modern eğlence endüstrisinin standartlarını belirledi.',
    ],
    careerLessons: [
      'Bir yöneticinin veya kurumun sizin potansiyelinizi görememesi, gerçek değerinizi belirlemez.',
      'Kendi fikrinizin ve emeğinizin telifini, değerini ve hikayesini korumayı erken yaşta öğrenin.',
      'Yüzlerce kez "hayır" duymak, fikrinizin yanlış olduğu değil doğru muhatabı henüz bulmadığınız anlamına gelebilir.',
    ],
    quote:
      'Hayal edebiliyorsanız, gerçekleştirebilirsiniz.',
    initialInspiredCount: 184,
  },
  {
    id: 'hist-jack-ma',
    name: 'Jack Ma',
    roleTitle: 'Kurucu Ortak',
    companyOrField: 'Alibaba Group',
    era: '1964 – Günümüz',
    origin: 'Çin',
    category: 'teknoloji',
    categoryLabel: 'Teknoloji',
    monogram: 'JM',
    accentHex: '#EA580C',
    turningPointTitle: '30 İş Başvurusundan Ret Aldı, KFC’de 24 Kişiden Elenen Tek Adaydı',
    turningPointSummary:
      'Üniversite sınavında iki kez kaldı, Harvard’dan 10 kez reddedildi ve KFC’ye başvuran 24 kişi arasında işe alınmayan tek kişi oldu. Ardından küresel e-ticaret devini kurdu.',
    storyParagraphs: [
      'İngilizce öğrenmek için dokuz yıl boyunca her sabah turistlere ücretsiz rehberlik yapan Jack Ma, akademik ve kurumsal sistemin tüm kapılarından defalarca geri çevrildi. Polis teşkilatına başvurduğunda "yeterince iyi değilsin" cevabını aldı; bir fast-food zincirine başvuran 24 adaydan 23’ü kabul edilirken yalnızca kendisi elendi.',
      '1995’te ABD’ye yaptığı kısa bir seyahatte internetle tanıştı ve arama motorunda "Çin" yazdığında neredeyse hiçbir yerel işletme verisi olmadığını gördü. Kendi dairesinde 17 arkadaşıyla birlikte küçük işletmeleri dünyaya bağlayacak Alibaba’yı kurdu.',
      'İlk üç yıl tek kuruş kâr edemeyen girişim, kullanıcı güvenine odaklanan ödeme ve ticaret altyapısıyla dünyanın en büyük e-ticaret ekosistemlerinden birine dönüştü.',
    ],
    careerLessons: [
      'Art arda iş başvurularından reddedilmek sizi yenilmiş yapmaz; retlere karşı bağışıklık kazandırır.',
      'Herkesin sıradan gördüğü bir alanda çözülmemiş bir boşluğu fark etmek teknik diplomadan bile güçlü olabilir.',
      'İletişim becerisi ve ekip ikna gücü, teknik eksiklikleri doğru ortaklarla kapatmanızı sağlar.',
    ],
    quote:
      'Bugün zor, yarın daha da zor olacak ama öbür gün güneş doğacak.',
    initialInspiredCount: 205,
  },
  {
    id: 'hist-oprah-winfrey',
    name: 'Oprah Winfrey',
    roleTitle: 'Medya Lideri & Yapımcı',
    companyOrField: 'Harpo Studios / OWN',
    era: '1954 – Günümüz',
    origin: 'ABD',
    category: 'medya',
    categoryLabel: 'Medya & Yaratıcılık',
    monogram: 'OW',
    accentHex: '#9333EA',
    turningPointTitle: '“Televizyona Uygun Değilsin” Denilerek Ana Haberden Kovuldu',
    turningPointSummary:
      'Baltimore’daki televizyon kanalında haber spikerliği yaparken "haberlere fazla duygusal yaklaştığı" gerekçesiyle görevden alındı. Bu zayıflık sandıkları özellik, onu medya tarihinin en etkili ismine dönüştürdü.',
    storyParagraphs: [
      'Zorlu bir çocukluk ve yoksulluk içinde büyüyen Oprah Winfrey, genç yaşta yerel radyoda çalışmaya başladı ve 19 yaşında televizyon haberciliğine geçti. Ancak Baltimore’da ana haber sunucusuyken yöneticiler onun ekrana uygun olmadığını söyleyerek işine son verdi.',
      'Düşük reytingli bir sabah sohbet programına kaydırıldığında, soğuk haber dilini bırakıp insanlarla gerçek empati kuran samimi bir format oluşturdu. Program kısa sürede izlenme rekorları kırarak The Oprah Winfrey Show’a dönüştü.',
      'Sadece sunucu kalmak yerine kendi yapım şirketi Harpo Studios’u kurarak programının haklarını sahiplendi ve kendi medya ağını yöneten öncü bir iş lideri oldu.',
    ],
    careerLessons: [
      'Yanlış pozisyonda "zayıflık" gibi görünen bir özelliğiniz, doğru rolde en büyük süper gücünüz olabilir.',
      'Kariyerinizde sadece maaşlı çalışan değil, ürettiğiniz değerin sahibi ve yöneticisi olmayı hedefleyin.',
      'Samimiyet ve hazırlık birleştiğinde izleyiciyi de mülakatçıyı da anında etkiler.',
    ],
    quote:
      'Şans, hazırlığın fırsatla buluştuğu andır.',
    initialInspiredCount: 152,
  },
  {
    id: 'hist-harland-sanders',
    name: 'Albay Harland Sanders',
    roleTitle: 'Kurucu & Girişimci',
    companyOrField: 'KFC (Kentucky Fried Chicken)',
    era: '1890 – 1980',
    origin: 'ABD',
    category: 'girisimcilik',
    categoryLabel: 'Girişimcilik',
    monogram: 'HS',
    accentHex: '#B91C1C',
    turningPointTitle: '65 Yaşında Emekli Maaşıyla Yola Çıktı, 1.009 Restorandan Ret Aldı',
    turningPointSummary:
      'Yeni otoyol restoranının müşterilerini kesince her şeyini sattı. 65 yaşında arabasında uyuyarak tarifini restoran restoran dolaşıp anlattı ve 1.010’uncu görüşmede ilk "evet"i aldı.',
    storyParagraphs: [
      'Harland Sanders hayatı boyunca çiftlik işçiliği, itfaiyecilik, sigortacılık ve benzin istasyonu işletmeciliği dahil onlarca işte çalıştı ve pek çoğundan ayrılmak zorunda kaldı. 40’lı yaşlarında kurduğu yol kenarı restoranı tam oturmuşken, inşa edilen yeni eyaletler arası otoyol trafiği başka yöne kaydırdı ve işletmesi kapandı.',
      '65 yaşında elinde yalnızca 105 dolarlık emekli çeki ve 11 baharatlı özel tarifi kalmıştı. Vazgeçmek yerine arabasına düdüklü tenceresini koyup şehir şehir dolaşmaya başladı; restoran sahiplerine tarifi pişirip sattığı her porsiyondan birkaç sent komisyon önerdi.',
      'Efsanevi ısrarıyla 1.009 kez "hayır" cevabı aldıktan sonra ilk ortaklığını kurdu. 10 yıl içinde yüzlerce şubeye ulaşarak küresel franchise modelinin öncülerinden biri oldu.',
    ],
    careerLessons: [
      'Kariyerde "artık çok geç" diye bir yaş yoktur; önemli olan elinizdeki beceriyi doğru iş modeline dönüştürmektir.',
      'Büyük bir hayal tek bir "evet"e bakar; ondan önceki yüzlerce "hayır" sadece eleme sürecidir.',
      'İşiniz değişen koşullar yüzünden sarsıldığında ürününüzü yeni bir dağıtım modeliyle yeniden konumlandırabilirsiniz.',
    ],
    quote:
      'Önemli olan kaç kez reddedildiğiniz değil, bir sonraki kapıyı aynı inançla çalabilmenizdir.',
    initialInspiredCount: 169,
  },
  {
    id: 'hist-thomas-edison',
    name: 'Thomas Edison',
    roleTitle: 'Mucit & Sanayici',
    companyOrField: 'General Electric / Menlo Park',
    era: '1847 – 1931',
    origin: 'ABD',
    category: 'bilim',
    categoryLabel: 'Bilim & Öncülük',
    monogram: 'TE',
    accentHex: '#D97706',
    turningPointTitle: '“Öğrenemez” Denilerek Okuldan Uzaklaştırıldı, 1.093 Patent Aldı',
    turningPointSummary:
      'Çocukken öğretmeni tarafından "aklı karışık ve öğrenmeye elverişsiz" bulundu. Annesinin evde eğitimi ve binlerce deney disipliniyle modern elektrik çağını başlattı.',
    storyParagraphs: [
      'Küçük yaşta işitme kaybı yaşayan ve okulda sürekli sorular sorduğu için disiplinsiz görülen Thomas Edison, yalnızca birkaç ay örgün eğitim aldı. Annesi Nancy Edison onu okuldan alıp evde merakını besleyen bir öğrenme ortamı kurdu.',
      'Gençliğinde trenlerde gazete satarak kurduğu küçük kimya laboratuvarında deneyler yaptı. İlk iki işinden deneyleri yüzünden kovulsa da telgraf teknolojisinde geliştirdiği yeniliklerle ilk sermayesini kazandı.',
      'Menlo Park’ta dünyanın ilk sistematik endüstriyel Ar-Ge laboratuvarını kurdu. Ampulün dayanıklı flamanını bulana kadar binlerce malzeme denedi ve buluşu tek başına laboratuvarda bırakmayıp elektrik dağıtım sistemine dönüştürerek General Electric’in temellerini attı.',
    ],
    careerLessons: [
      'Sistematik deneme-yanılma, ilham beklemekten her zaman daha güvenilir bir kariyer stratejisidir.',
      'Bir tekniği icat etmek kadar, onu insanların kullanabileceği bir sisteme dönüştürmek de kritiktir.',
      'Geleneksel kalıplara uymamak eksiklik değil, farklı düşünme kapasitesinin işaretidir.',
    ],
    quote:
      'Başarısız olmadım; yalnızca işe yaramayan 10.000 yöntem keşfettim.',
    initialInspiredCount: 161,
  },
  {
    id: 'hist-sara-blakely',
    name: 'Sara Blakely',
    roleTitle: 'Kurucu & CEO',
    companyOrField: 'Spanx',
    era: '1971 – Günümüz',
    origin: 'ABD',
    category: 'girisimcilik',
    categoryLabel: 'Girişimcilik',
    monogram: 'SB',
    accentHex: '#DB2777',
    turningPointTitle: '5.000 Dolar Birikimle 2 Yıl Boyunca Tüm Fabrikalardan Ret Aldı',
    turningPointSummary:
      'Kapı kapı faks makinesi satarken gündüz işine devam etti, geceleri kendi patentini yazdı. Tüm tekstil fabrikaları fikrine gülerken bir fabrika sahibinin kızlarının desteğiyle ilk üretimi yaptı.',
    storyParagraphs: [
      'Hukuk sınavında iki kez başarısız olan Sara Blakely, yedi yıl boyunca kapı kapı dolaşarak faks makinesi sattı. Bu dönem ona hayır cevabını kişisel almamayı ve saniyeler içinde ikna edici sunum yapmayı öğretti.',
      'Günlük bir giyim problemini çözmek için 5.000 dolarlık tüm birikimiyle yola çıktı. Avukat parası olmadığı için kütüphaneden kitaplar okuyarak patent başvurusunu kendisi hazırladı. Üretim için aradığı her tekstil fabrikası "bu fikri büyük markalar düşünürdü" diyerek onu reddetti.',
      'Sonunda bir üretici kızlarına danıştıktan sonra prototipi üretmeyi kabul etti. Blakely, büyük bir mağaza zincirinin satın alma yöneticisini bizzat sunuma ikna ederek sıfır dış yatırımla milyar dolarlık bir marka kurdu.',
    ],
    careerLessons: [
      'Satış ve ret yönetme becerisi, hangi meslekte olursanız olun kariyerinizi hızlandıran en güçlü kastır.',
      'İşi hemen bırakmak zorunda değilsiniz; mevcut işinizde geçiminizi sağlarken akşamları kendi projenizi inşa edebilirsiniz.',
      'Bir alanda "uzman" olmamanız, sektörün kör noktalarını taze gözle görmenize yardımcı olabilir.',
    ],
    quote:
      'Beni farklı kılan şey korkmamak değil, korkuya rağmen adım atmaktı.',
    initialInspiredCount: 138,
  },
  {
    id: 'hist-aziz-sancar',
    name: 'Prof. Dr. Aziz Sancar',
    roleTitle: 'Biyokimyager & Nobel Ödüllü Bilim İnsanı',
    companyOrField: 'DNA Onarımı / Nobel Kimya Ödülü (2015)',
    era: '1946 – Günümüz',
    origin: 'Türkiye',
    category: 'bilim',
    categoryLabel: 'Bilim & Öncülük',
    monogram: 'AS',
    accentHex: '#0284C7',
    turningPointTitle: 'Mardin Savur’dan Nobel’e: Yıllar Süren Laboratuvar Azmi',
    turningPointSummary:
      'Sekiz çocuklu bir ailede büyüdü; doktora sonrası ilk akademik başvurularında birçok laboratuvardan ret aldı ama DNA onarım mekanizması üzerine yılmadan çalışarak Nobel Kimya Ödülü’nü kazandı.',
    storyParagraphs: [
      'Mardin’in Savur ilçesinde okuma yazma bilmeyen ancak eğitime büyük değer veren bir anne babanın çocuğu olarak dünyaya gelen Aziz Sancar, İstanbul Tıp Fakültesi’ni birincilikle bitirdi. Memleketinde iki yıl hekimlik yaptıktan sonra temel bilim tutkusunun peşinden giderek moleküler biyoloji alanında uzmanlaşmaya karar verdi.',
      'ABD’de dil ve uyum zorlukları yaşadığı ilk yıllarda laboratuvarda haftada 7 gün çalıştı. Doktora sonrası başvurduğu pek çok prestijli akademik pozisyondan ret almasına rağmen, Yale’de bir laboratuvar teknisyeni kadrosunu kabul ederek araştırmasına devam etti.',
      'Hücrelerin hasarlı DNA’yı nasıl onardığını haritalandıran çalışmaları 2015 yılında Nobel Kimya Ödülü’ne layık görüldü. Sancar, başarısını dehadan çok düzenli ve sabırlı çalışmaya borçlu olduğunu her fırsatta vurguladı.',
    ],
    careerLessons: [
      'Doğduğunuz şehir veya başlangıç koşullarınız, ulaşabileceğiniz zirvenin sınırını belirlemez.',
      'Hedefiniz netse geçici olarak daha mütevazı bir pozisyonda başlayıp içeriden fark yaratmak stratejik bir hamledir.',
      'Süreklilik ve günlük çalışma disiplini, kısa süreli motivasyon patlamalarından çok daha büyük sonuç üretir.',
    ],
    quote:
      'Çoğu insan zekâya inanır, ben inanmıyorum; bizi birbirimizden ayıran emektir, çalışmaya inanıyorum.',
    initialInspiredCount: 231,
  },
  {
    id: 'hist-sabiha-gokcen',
    name: 'Sabiha Gökçen',
    roleTitle: 'Dünyanın İlk Kadın Savaş Pilotu',
    companyOrField: 'Havacılık Öncüsü & Başöğretmen',
    era: '1913 – 2001',
    origin: 'Türkiye',
    category: 'bilim',
    categoryLabel: 'Bilim & Öncülük',
    monogram: 'SG',
    accentHex: '#0369A1',
    turningPointTitle: '“Kadınlar Askeri Pilot Olamaz” Kalıbını Aşıp Tarihe Geçti',
    turningPointSummary:
      'Dönemin katı toplumsal kalıplarına rağmen havacılık eğitimini üstün başarıyla tamamladı; 8.000 saatten fazla uçuş gerçekleştirerek yüzlerce yeni pilot yetiştirdi.',
    storyParagraphs: [
      '1935’te Türkkuşu Sivil Havacılık Okulu’nun açılışında planör gösterilerini izlerken gökyüzüne olan tutkusunu keşfeden Sabiha Gökçen, havacılık eğitimi almak istediğini açıkladığında dönemin alışılmış kalıplarına meydan okudu.',
      'Planör ve yüksek pilotaj eğitimlerini başarıyla tamamladıktan sonra Eskişehir Hava Okulu’nda zorlu askeri uçuş testlerinden geçti. 1938’de beş gün süren Balkan turunu tek başına uçarak tamamlayınca uluslararası havacılık çevrelerinin saygısını kazandı.',
      'Kariyeri boyunca 22 farklı tipte uçakla 8.000 saati aşkın uçuş yaptı ve Türkkuşu’nda başöğretmen olarak kendisinden sonraki kuşaklara yol açtı.',
    ],
    careerLessons: [
      'Bir alanda "daha önce kimse yapmadı" cümlesi bir engel değil, öncü olma fırsatıdır.',
      'Önyargıları tartışarak değil, teknik yeterlilik ve somut başarıyla aşmak en kalıcı cevaptır.',
      'Zirveye ulaştıktan sonra bilgiyi paylaşmak ve yeni yetenekler yetiştirmek kariyeri mirasa dönüştürür.',
    ],
    quote:
      'Cesaret, bilinmeyene karşı hazırlıklı ve kararlı bir şekilde kanat açabilmektir.',
    initialInspiredCount: 187,
  },
];
