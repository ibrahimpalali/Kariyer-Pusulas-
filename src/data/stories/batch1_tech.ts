import { BusinessLeaderStory } from './types';

export const TECH_LEADERS_STORIES: BusinessLeaderStory[] = [
  {
    id: 'steve-jobs',
    accessionNo: '01',
    name: 'Steve Jobs',
    monogram: 'SJ',
    role: 'Kurucu Ortak ve Eski CEO',
    company: 'Apple & Pixar',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'ABD',
    era: '1955–2011',
    birthInfo: '24 Şubat 1955, San Francisco, Kaliforniya, ABD',
    education: 'Homestead Lisesi · Reed College (1 dönem resmi, ardından misafir kaligrafi ve tasarım dersleri)',
    readTimeMinutes: 6,
    accentHex: '#1E3A8A',
    plateTheme: 'charcoal',
    headline: 'Kendi kurduğu şirketten çıkarılıp teknoloji, animasyon ve tasarım tarihini yeniden yazan vizyoner',
    netImpactStat: '3 trilyon dolar eşiğine ulaşan Apple ekosisteminin, iPhone çağının ve modern 3D animasyon sinemasının mimarı',
    shortSummary:
      'Silikon Vadisi’nde bir garajda başlayan kişisel bilgisayar devriminden Apple’dan kovulmasına; NeXT ve Pixar yıllarının ardından iflasın eşiğindeki Apple’ı dünyanın en değerli markasına dönüştüren tam biyografi.',
    biographyChapters: [
      {
        heading: 'Çocukluk, Eğitim ve Erken Merak',
        content:
          '24 Şubat 1955’te San Francisco’da doğan Steven Paul Jobs, makinist Paul Jobs ve muhasebeci Clara Jobs tarafından evlat edinilerek Silikon Vadisi’nin kalbi Mountain View ve Los Altos’ta büyütüldü. Babasının garajdaki çalışma tezgahında elektronik devreler ve marangozlukla tanışması, daha çocuk yaşta bir ürünün yalnızca dış görünüşünün değil görülmeyen iç işçiliğinin de kusursuz olması gerektiği anlayışını kazandırdı. 1972’de girdiği Reed College’ı maddi yük nedeniyle ilk dönem sonunda resmi olarak bıraksa da kampüste kalarak misafir olarak katıldığı kaligrafi dersi, yıllar sonra kişisel bilgisayarlara orantılı tipografi ve estetik yazı tiplerini getiren kıvılcım oldu.',
      },
      {
        heading: 'Apple’ın Doğuşu ve 1985 Kırılması',
        content:
          '1974’te Atari’de teknisyen olarak çalıştıktan ve Hindistan’da yedi aylık bir yolculuk yaptıktan sonra çocukluk arkadaşı mühendis Steve Wozniak ile 1 Nisan 1976’da ailesinin garajında Apple Computer’ı kurdu. Apple II’nin devasa başarısı ve 1980 halka arzı, onu 25 yaşında teknoloji dünyasının simgesine dönüştürdü. 1984’te grafik arayüzlü Macintosh’u tanıttı; ancak satışların ilk yılda yavaşlaması ve dönemin CEO’su John Sculley ile yaşadığı sert strateji çatışması sonucunda 1985’te yönetim kurulu kararıyla bizzat kurduğu şirketten uzaklaştırıldı.',
      },
      {
        heading: 'NeXT, Pixar ve Apple’a Tarihi Dönüş',
        content:
          'Apple’dan ayrılışını yıllar sonra hayatındaki en yaratıcı dönemin başlangıcı olarak tanımladı. Kurduğu NeXT şirketi, akademik ve kurumsal dünya için nesne yönelimli ileri bir işletim sistemi geliştirdi; Tim Berners-Lee World Wide Web’i bir NeXT bilgisayar üzerinde yazdı. Aynı dönemde Lucasfilm’in bilgisayar grafikleri bölümünü satın alarak Pixar’ı kurdu ve 1995’te vizyona giren Toy Story ile sinema tarihini değiştirdi. 1997’de iflasın eşiğine gelen Apple, NeXT’i 429 milyon dolara satın alarak Jobs’ı şirkete geri getirdi. Jobs ilk hamlede yüzlerce karmaşık ürünü iptal edip mühendislik enerjisini dört temel ürüne odakladı.',
      },
      {
        heading: 'Ürün Devrimleri, Liderlik ve Mirası',
        content:
          'Baş tasarımcı Jony Ive ile birlikte iMac (1998), iPod ve iTunes (2001), iPhone (2007) ve iPad (2010) ürünleriyle yalnızca donanım değil müzik dağıtımı, mobil uygulama ekonomisi ve endüstriyel tasarım standartlarını baştan yarattı. 2003’te pankreas kanseri teşhisi almasına rağmen uzun yıllar ürün lansmanlarını yönetmeyi sürdürdü; 24 Ağustos 2011’de CEO görevini Tim Cook’a devretti ve 5 Ekim 2011’de hayatını kaybetti. Mirası, mühendisliğin soğuk işlevselliğini sanat ve insan deneyimiyle buluşturabilen sade tasarım felsefesinde yaşamaya devam ediyor.',
      },
    ],
    turningPoint:
      '1997’de iflasın eşiğindeki Apple’a döndüğünde ürün hattının yüzde 70’ini iptal ederek tüm şirketi sade, kusursuz dört temel ürün ekseninde toplaması.',
    setbackOvercome:
      '1985’te kendi kurduğu şirketten yönetim kurulu tarafından kovulması ve NeXT donanım satışlarının başlangıçta zarar etmesi.',
    careerTimeline: [
      { year: '1976', title: 'Apple’ın Kuruluşu', detail: 'Steve Wozniak ile garajda Apple I’i geliştirip kişisel bilgisayar devrimini başlattı.' },
      { year: '1984', title: 'Macintosh Lansmanı', detail: 'Fare ve grafik arayüzü geniş kitlelerle buluşturarak bilgisayar kullanımını dönüştürdü.' },
      { year: '1985', title: 'Apple’dan Ayrılış, NeXT ve Pixar', detail: 'Kovulduktan sonra NeXT yazılım mimarisini ve animasyon devi Pixar’ı kurdu.' },
      { year: '1997', title: 'Apple’a Dönüş ve Yeniden Doğuş', detail: 'NeXT satın almasıyla döndüğü Apple’da ürün gamını sadeleştirip şirketi kâra geçirdi.' },
      { year: '2007', title: 'iPhone ve Mobil Çağ', detail: 'Akıllı telefon ve uygulama mağazası ekonomisinin küresel standardını belirledi.' },
    ],
    signatureQuote:
      'Noktaları ileriye bakarak birleştiremezsiniz; onları yalnızca geriye baktığınızda birleştirebilirsiniz.',
    cvAndCareerLessons: [
      { title: 'Radikal Sadeleştirme ve Odak', detail: 'CV’nde alakasız her detayı doldurmak yerine hedef pozisyona en yüksek değeri kanıtlayan 3–4 projeyi derinleştir.' },
      { title: 'Disiplinlerarası Merak', detail: 'Teknik bilgini tasarım, iletişim veya kullanıcı deneyimiyle birleştiren yan çalışmalar seni rakiplerden anında ayırır.' },
      { title: 'Kariyer Kesintisini Avantaja Çevir', detail: 'Reddedildiğin veya yarım kalan projelerden çıkardığın somut dersler, mülakatlarda stratejik olgunluğunu gösterir.' },
    ],
    keyTraits: ['Ürün Tasarımı', 'Radikal Sadeleştirme', 'Disiplinlerarası Vizyon'],
  },
  {
    id: 'jensen-huang',
    accessionNo: '02',
    name: 'Jensen Huang',
    monogram: 'JH',
    role: 'Kurucu Ortak ve CEO',
    company: 'NVIDIA',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'Tayvan / ABD',
    era: '1963–Günümüz',
    birthInfo: '17 Şubat 1963, Tainan, Tayvan',
    education: 'Oregon State Üniversitesi (Elektrik Mühendisliği Lisans) · Stanford Üniversitesi (Elektrik Mühendisliği Yüksek Lisans)',
    readTimeMinutes: 6,
    accentHex: '#14532D',
    plateTheme: 'forest',
    headline: 'Bir restoran masasında çizilen grafik çipi planından yapay zeka çağının küresel motoruna',
    netImpactStat: '30 yılı aşkın kesintisiz kurucu liderlikle NVIDIA’yı 3 trilyon dolarlık yapay zeka hesaplama altyapısına taşıyan mühendis',
    shortSummary:
      'Dokuz yaşında ABD’ye gönderilen göçmen bir çocuğun Denny’s restoranında bulaşıkçılık yaparken öğrendiği iş disiplininden, CUDA vizyonuyla yapay zeka çağını başlatan eksiksiz biyografisi.',
    biographyChapters: [
      {
        heading: 'Tayvan’dan Kentucky’ye Zorlu Çocukluk ve Eğitim',
        content:
          '17 Şubat 1963’te Tayvan’ın Tainan şehrinde kimya mühendisi bir baba ve öğretmen bir annenin oğlu olarak doğan Jen-Hsun (Jensen) Huang, henüz dokuz yaşındayken ağabeyiyle birlikte daha iyi bir eğitim alması için ABD’ye gönderildi. Akrabalarının yanlışlıkla yatılı okul sandığı Kentucky’deki Oneida Baptist Enstitüsü’nde her gün tuvalet temizleyip ağır koşullarda okuma disiplini edindi. Ailesi Oregon’a yerleştiğinde masatenisinde ulusal dereceye ulaştı, 15 yaşında bir Denny’s restoranında bulaşıkçılık ve garsonluk yaptı. Oregon State Üniversitesi’nde elektrik mühendisliği okurken laboratuvar partneri olan eşi Lori ile tanıştı, ardından AMD ve LSI Logic’te çip tasarımcısı olarak çalışırken Stanford Üniversitesi’nde yüksek lisansını tamamladı.',
      },
      {
        heading: 'Denny’s Masasında Kuruluş ve İflasın Eşiğinden Dönüş',
        content:
          '1993 yılında 30. yaş gününde, iki mikroçip mühendisi Chris Malachowsky ve Curtis Priem ile San Jose’deki bir Denny’s restoranının masasında NVIDIA’yı kurmaya karar verdiler. İlk ürünleri NV1, piyasanın benimsediği üçgen tabanlı grafik standardı yerine farklı bir geometri kullandığı için ticari fiyasko oldu ve NVIDIA’nın kasasında yalnızca 30 günlük nakit kaldı. Huang, dönemin oyun devi Sega’nın CEO’su Shoichiro Irimajiri’nin karşısına çıkıp sözleşmeyi tamamlayamayacaklarını dürüstçe itiraf etti ancak şirketin hayatta kalması için 5 milyon dolarlık son bir şans istedi. Bu radikal şeffaflık sayesinde alınan nefesle geliştirilen RIVA 128 dört ayda bir milyon adet sattı ve şirketi kurtardı.',
      },
      {
        heading: 'GPU İcadı ve 15 Yıl Önceden Görülen CUDA Vizyonu',
        content:
          '1999’da GeForce 256 ile “Grafik İşlem Birimi (GPU)” kavramını teknoloji literatürüne soktu ve NVIDIA halka arz edildi. Ancak Huang’ı teknoloji tarihine altın harflerle yazdıran karar 2006’da geldi: GPU’ların yalnızca oyun grafikleri için değil, paralel bilimsel hesaplamalar için de programlanabilmesini sağlayan CUDA yazılım platformuna milyarlarca dolar yatırdı. Wall Street analistleri kâr marjlarını düşürdüğü gerekçesiyle bu stratejiyi yıllarca eleştirdi. 2012’de AlexNet derin öğrenme modelinin NVIDIA GPU’ları üzerinde eğitilmesiyle yapay zeka devrimi ateşlendiğinde, tüm araştırmacıların elinde çalışan tek olgun ekosistem CUDA idi.',
      },
      {
        heading: 'Yapay Zeka Fabrikaları ve Yatay Liderlik Kültürü',
        content:
          'Huang, geleneksel hiyerarşik şirket yapıları yerine doğrudan 50’den fazla üst yöneticinin kendisine rapor verdiği düz bir organizasyon kurdu; bilgi akışını hızlandırmak için herkesin aynı gerçekleri duyduğu açık toplantılar yaptı. Veri merkezi GPU’ları (H100, Blackwell) ve DGX sistemleriyle modern büyük dil modellerinin ve otonom sistemlerin küresel hesaplama omurgasını kurdu. Bugün Silikon Vadisi’nin en uzun süre görev yapan kurucu CEO’larından biri olarak uzun vadeli mühendislik sabrının canlı kanıtı kabul ediliyor.',
      },
    ],
    turningPoint:
      '2006’da piyasa henüz yapay zeka talep etmiyorken CUDA platformuna yıllarca yatırım yaparak GPU’ları genel amaçlı yapay zeka motoruna dönüştürmesi.',
    setbackOvercome:
      'İlk çip NV1’in başarısız olup şirketi 30 gün içinde iflasın eşiğine getirmesi ve yıllar süren Wall Street eleştirileri.',
    careerTimeline: [
      { year: '1984–1992', title: 'Oregon State, Stanford ve Çip Tasarımı', detail: 'AMD ve LSI Logic’te mühendislik yaparken Stanford’da yüksek lisansını tamamladı.' },
      { year: '1993', title: 'Denny’s Masasında NVIDIA’nın Kuruluşu', detail: 'İki mühendis arkadaşıyla üç boyutlu grafik pazarına odaklanan NVIDIA’yı kurdu.' },
      { year: '1997', title: 'İflastan Kurtuluş: RIVA 128', detail: 'Sega ile kurduğu şeffaf güven sayesinde zaman kazanıp şirketi kurtaran çipi çıkardı.' },
      { year: '2006', title: 'CUDA Platformu', detail: 'Grafik işlemcileri bilim ve yapay zeka için programlanabilir paralel hesaplama platformuna dönüştürdü.' },
      { year: '2023–2025', title: 'Yapay Zeka Altyapı Liderliği', detail: 'Üretken yapay zeka çağının temel donanım ve yazılım altyapısıyla küresel zirveye ulaştı.' },
    ],
    signatureQuote:
      'Büyüklük zekadan değil karakterden gelir; karakter ise kolay yollardan değil acı ve dayanıklılıktan inşa edilir.',
    cvAndCareerLessons: [
      { title: '5 Yıl Sonrasının Becerisine Şimdiden Yatırım Yap', detail: 'Piyasa henüz doymadan yeni yükselen araç ve altyapıları öğrenmek seni erken dönem uzman konumuna taşır.' },
      { title: 'Krizde Radikal Şeffaflık Güven Yaratır', detail: 'Mülakatlarda hatalarını saklamak yerine nasıl sorumluluk alıp çözüm ürettiğini açıkça paylaş.' },
      { title: 'Gençlikteki İlk İşler Karakter İnşa Eder', detail: 'Öğrencilikteki yarı zamanlı ve saha işleri, baskı altında çalışma ve ekip koordinasyonunu kanıtlar.' },
    ],
    keyTraits: ['Uzun Vadeli Yatırım', 'Radikal Şeffaflık', 'Mühendislik Sabrı'],
  },
  {
    id: 'satya-nadella',
    accessionNo: '03',
    name: 'Satya Nadella',
    monogram: 'SN',
    role: 'Yönetim Kurulu Başkanı ve CEO',
    company: 'Microsoft',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'Hindistan / ABD',
    era: '1967–Günümüz',
    birthInfo: '19 Ağustos 1967, Haydarabad, Hindistan',
    education: 'Manipal Teknoloji Enstitüsü (Elektrik Mühendisliği) · Wisconsin–Milwaukee Üni. (Bilgisayar Bilimi YL) · Chicago Booth (MBA)',
    readTimeMinutes: 6,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: '“Her şeyi bilen” kültürden “her şeyi öğrenen” kültüre: Bir teknoloji devinin yeniden doğuşu',
    netImpactStat: 'Microsoft’un piyasa değerini 300 milyar dolardan 3 trilyon doların üzerine çıkaran kültür, bulut ve yapay zeka dönüşümü',
    shortSummary:
      'Haydarabad’da kriket sahalarında öğrenilen takım ruhundan Microsoft’ta 22 yıllık mühendislik yolculuğuna; mobil çağı kaçıran devi Azure, açık kaynak ve empati kültürüyle yeniden zirveye taşıyan tam biyografi.',
    biographyChapters: [
      {
        heading: 'Haydarabad’dan ABD’ye: Kriket, Mühendislik ve Eğitim',
        content:
          '19 Ağustos 1967’de Hindistan’ın Haydarabad kentinde kamu yöneticisi bir baba ve Sanskritçe profesörü bir annenin oğlu olarak dünyaya geldi. Gençliğinde tutkulu bir kriket oyuncusuydu; kendi ifadesiyle takım çalışmasını, baskı altında sakin kalmayı ve egoyu ekip başarısının gerisinde tutmayı kriket sahasında öğrendi. Manipal Teknoloji Enstitüsü’nde elektrik mühendisliği okuduktan sonra bilgisayar bilimleri yüksek lisansı için ABD’ye giderek Wisconsin–Milwaukee Üniversitesi’nden mezun oldu. Kariyerine Sun Microsystems’te başladı ve 1992’de henüz 25 yaşındayken Microsoft’a mühendis olarak katıldı; hafta sonları Chicago’ya uçarak University of Chicago Booth School of Business’ta MBA derecesini tamamladı.',
      },
      {
        heading: 'Microsoft’ta 22 Yıllık Sabırlı Yükseliş ve Kişisel Empati',
        content:
          'Microsoft içinde Windows’tan ziyade uzun yıllar geri planda görülen sunucu araçları, kurumsal yazılımlar, Bing arama motoru ve ardından yeni kurulan Azure bulut altyapısı ekiplerinde çalıştı. 2011’de Bulut ve Kurumsal Grup Başkanı olarak şirketin geleceğini sessizce bulut mimarisine hazırladı. İlk oğlu Zain’in ağır serebral palsi ile dünyaya gelmesi, Nadella’nın hayat felsefesini ve liderlik anlayışını derinden dönüştürdü; empatiyi yalnızca insani bir erdem değil, kullanıcıların söylenmemiş ihtiyaçlarını anlamanın ve büyük ürünler tasarlamanın temel şartı haline getirdi.',
      },
      {
        heading: '2014 CEO Görevi ve Kültürel Devrim',
        content:
          'Şubat 2014’te Steve Ballmer’ın ardından Microsoft’un üçüncü CEO’su olduğunda şirket akıllı telefon yarışını kaybetmiş, Nokia satın almasında milyarlarca dolar zarar yazmış ve departmanlar arası katı iç rekabetle hantallaşmıştı. Nadella stratejiden önce kültürü değiştirdi: “Her şeyi bilen (know-it-all) değil, her şeyi öğrenen (learn-it-all) bir şirket olacağız” ilkesini yerleştirdi. Yıllarca düşman ilan edilen Linux ve açık kaynak dünyasıyla barıştı, Office uygulamalarını rakip iOS ve Android cihazlara açtı ve şirketi “önce mobil, önce bulut” eksenine taşıdı.',
      },
      {
        heading: 'Azure, Stratejik Satın Almalar ve Yapay Zeka Çağı',
        content:
          'LinkedIn (2016), GitHub (2018) ve Activision Blizzard gibi hamlelerle Microsoft’u geliştirici, profesyonel iş ağı ve bulut ekosistemlerinin merkezine oturttu. Erken aşamada kurduğu yapay zeka ortaklıkları ve Copilot entegrasyonuyla üretken yapay zekayı milyonlarca kurumsal kullanıcının günlük iş akışına taşıdı. 2021’de Yönetim Kurulu Başkanlığı’nı da üstlenen Nadella, dev bir kurumun içeriden nasıl yeniden icat edilebileceğinin modern işletme ders kitabını yazdı.',
      },
    ],
    turningPoint:
      'Windows merkezli kapalı savunma stratejisini terk edip açık kaynak iş birliği, Azure bulut ve “her şeyi öğrenen” kültür dönüşümünü başlatması.',
    setbackOvercome:
      'Nokia/Windows Phone mobil girişimindeki milyarlarca dolarlık kayıp ve yıllardır süren kurum içi departman çatışmaları.',
    careerTimeline: [
      { year: '1992', title: 'Microsoft’a Mühendis Olarak Giriş', detail: 'Sun Microsystems’ten ayrılıp Microsoft’un kurumsal yazılım ve sunucu ekiplerine katıldı.' },
      { year: '2011', title: 'Bulut ve Kurumsal Grup Liderliği', detail: 'Azure bulut altyapısını büyüterek Microsoft’un yeni büyüme motorunu inşa etti.' },
      { year: '2014', title: 'Microsoft CEO’su ve Kültür Devrimi', detail: 'Empati, açık kaynak dostluğu ve gelişim zihniyetiyle şirketi dönüştürdü.' },
      { year: '2016–2018', title: 'LinkedIn ve GitHub Satın Almaları', detail: 'Küresel iş ağı ve yazılım geliştirici ekosistemlerini Microsoft çatısı altında güçlendirdi.' },
      { year: '2023–2025', title: 'Copilot ve Kurumsal Yapay Zeka', detail: 'Üretken yapay zekayı tüm bulut ve ofis ürünlerine entegre ederek tarihi değere ulaştı.' },
    ],
    signatureQuote:
      'Her şeyi bilen kişi her zaman her şeyi öğrenen kişiye yenilir.',
    cvAndCareerLessons: [
      { title: 'Gelişim Zihniyetini Kanıtla', detail: 'İşverenler her şeyi bildiğini iddia eden değil, yeni araçlara hızla adapte olup ekip içinde öğrenen adayları seçer.' },
      { title: 'Kurum İçi Kariyer de Dev Etki Yaratır', detail: 'Büyük başarı yalnızca sıfırdan şirket kurmakla değil, bir kurumda sürekli değer üretip sorumluluk büyüterek de kazanılır.' },
      { title: 'Empati ve İş Birliği Teknik Beceriyi Çarpar', detail: 'Farklı disiplinlerle uyum içinde yürüttüğün ortak projeleri CV’nde mutlaka görünür kıl.' },
    ],
    keyTraits: ['Gelişim Zihniyeti', 'Kurumsal Dönüşüm', 'Açık İş Birliği'],
  },
  {
    id: 'susan-wojcicki',
    accessionNo: '04',
    name: 'Susan Wojcicki',
    monogram: 'SW',
    role: 'Eski CEO (YouTube) & Google İlk Pazarlama Yöneticisi',
    company: 'YouTube / Google',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'ABD',
    era: '1968–2024',
    birthInfo: '5 Temmuz 1968, Santa Clara, Kaliforniya, ABD',
    education: 'Harvard Üniversitesi (Tarih & Edebiyat), UC Santa Cruz (Ekonomi Yüksek Lisans), UCLA Anderson (MBA)',
    readTimeMinutes: 5,
    accentHex: '#115E59',
    plateTheme: 'teal',
    headline: 'Garajını genç bir arama motoruna kiralayıp dijital video ekonomisini inşa eden lider',
    netImpactStat: 'YouTube’u 2,5 milyar+ aylık kullanıcıya ve yüz milyarlarca dolarlık içerik üretici ekonomisine taşıdı',
    shortSummary:
      'Menlo Park’taki evinin garajını Google’ın ilk ofisi olarak kiralamasıyla başlayan teknoloji yolculuğunun; AdSense’in kuruluşundan YouTube’un küresel bir medya devine dönüşümüne uzanan tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Akademik Kökler ve Teknolojiye Sıra Dışı Giriş',
        content:
          '5 Temmuz 1968’de Kaliforniya’da Stanford fizik profesörü bir baba ve eğitimci bir annenin kızı olarak doğan Susan Wojcicki, üniversite eğitimini Harvard’da Tarih ve Edebiyat alanında tamamladı. İlk hedefi akademisyen olmaktı; ancak son sınıfta aldığı bir bilgisayar bilimleri dersi teknoloji dünyasına olan bakışını kökten değiştirdi. UC Santa Cruz’da ekonomi yüksek lisansı ve UCLA Anderson’da MBA yaptıktan sonra Intel’in pazarlama ekibinde çalışmaya başladı. 1998 yılında yeni aldığı Menlo Park’taki evinin kredi taksitlerini ödeyebilmek için garajını iki Stanford doktora öğrencisine — Larry Page ve Sergey Brin’e — kiraladı.',
      },
      {
        heading: 'Google’ın 16. Çalışanı ve Reklam Motorunun Mimarisi',
        content:
          '1999 yılında Intel’deki güvenli kurumsal işini bırakarak dört aylık hamileyken henüz çok küçük bir girişim olan Google’a 16. çalışan ve ilk pazarlama yöneticisi olarak katıldı. Pazarlama bütçesi neredeyse sıfırdı; buna rağmen Google Doodles fikrini destekledi, Google Görseller ve Google Kitaplar projelerinin ilk aşamalarını yönetti. Asıl stratejik sıçramayı ise 2003’te internet sitelerinin içeriklerine uygun reklam yayınlayarak gelir elde etmesini sağlayan AdSense ürününü kurgulayarak gerçekleştirdi. Ardından 2006’da henüz zarar eden küçük bir video girişimi olan YouTube’un 1,65 milyar dolara satın alınması için yönetim kurulunu ikna eden isim oldu.',
      },
      {
        heading: 'YouTube CEO’luğu ve İçerik Üretici Ekonomisinin Doğuşu',
        content:
          '2014 yılında YouTube’un CEO’su olarak atandığında platform hızla büyüyordu ancak sürdürülebilir iş modeli, telif hakları, reklamveren güvenliği ve mobil dönüşüm gibi zorlu sorunlarla karşı karşıyaydı. Wojcicki dokuz yıllık liderliğinde YouTube’u yalnızca video izlenen bir site olmaktan çıkarıp milyonlarca insanın geçimini sağladığı küresel bir “içerik üretici ekonomisine” dönüştürdü. YouTube Music, YouTube TV, Shorts ve gelişmiş gelir paylaşım modelleriyle platformun yıllık reklam ve abonelik gelirlerini onlarca milyar dolar seviyesine çıkardı; aylık aktif kullanıcı sayısını 2,5 milyarın üzerine taşıdı.',
      },
      {
        heading: 'Teknolojide Kadın Liderliği ve Kalıcı Miras',
        content:
          'Silikon Vadisi’nin en yüksek kademelerinde yer alan az sayıdaki kadın yöneticiden biri olarak teknoloji sektöründe fırsat eşitliği, ücretli aile izni ve genç kızların mühendisliğe teşvik edilmesi için aktif politikalar geliştirdi. Google bünyesinde ücretli doğum iznini uzattıktan sonra kadın çalışanların şirketten ayrılma oranının yarı yarıya düştüğünü verilerle kanıtladı. 2023’te ailesine ve sağlık projelerine odaklanmak üzere CEO’luk görevinden ayrılan Wojcicki, 2024’teki vefatının ardından modern internet ekonomisinin en etkili stratejistlerinden biri olarak anılmaya devam ediyor.',
      },
    ],
    turningPoint:
      'Intel’deki güvenli pozisyonunu bırakıp Google’ın 16. çalışanı olarak katılması ve 2006’da YouTube’un satın alınmasını kararlılıkla savunması.',
    setbackOvercome:
      'YouTube’un reklamveren krizleri, içerik denetimi tartışmaları ve geleneksel medyanın yoğun rekabeti ortasında platformu güvenle ölçeklendirmesi.',
    careerTimeline: [
      { year: '1998', title: 'Menlo Park Garajı', detail: 'Ev kredisine destek için garajını Google’ın ilk çalışma alanı olarak kiraladı.' },
      { year: '1999', title: 'Google’ın İlk Pazarlama Yöneticisi', detail: '16. çalışan olarak sıfır bütçeyle küresel marka ve ürün lansmanlarını yönetti.' },
      { year: '2003–2006', title: 'AdSense ve YouTube Satın Alımı', detail: 'İnternet yayıncılığını finanse eden AdSense’i büyüttü ve YouTube’un alınmasına öncülük etti.' },
      { year: '2014–2023', title: 'YouTube CEO’su', detail: 'İçerik üretici ekonomisini, YouTube Music ve Shorts’u inşa ederek 2,5 milyar kullanıcıya ulaştı.' },
      { year: '2024', title: 'Teknoloji Tarihinde Kalıcı Miras', detail: 'Dijital medya, ürün stratejisi ve teknolojide kapsayıcı liderlik alanlarında referans figür oldu.' },
    ],
    signatureQuote:
      'Büyük fırsatlar nadiren hazır paketlenmiş olarak gelir; çoğu zaman ilk bakışta belirsiz görünen küçük kapıların ardında saklıdır.',
    cvAndCareerLessons: [
      { title: 'Farklı Disiplinleri Birleştirmek Güçtür', detail: 'Tarih, ekonomi ve teknolojiyi birleştiren Wojcicki gibi, farklı alanlardaki eğitim ve projelerini CV’nde ortak bir değer önerisi olarak sun.' },
      { title: 'Veriye Dayalı Stratejik Öneri Üret', detail: 'Sadece verilen görevi yapmak yerine, şirkete veya ekibe yeni büyüme alanı açan fikirlerini somut sonuçlarla CV’ne yaz.' },
      { title: 'Ekosistem Kurucusu Ol', detail: 'Başkalarının da üretip kazanmasını sağlayan projeler ve topluluk çalışmaları, liderlik potansiyelinin en güçlü kanıtıdır.' },
    ],
    keyTraits: ['Stratejik Öngörü', 'Ürün Liderliği', 'Kapsayıcı Yönetim'],
  },
  {
    id: 'bill-gates',
    accessionNo: '05',
    name: 'Bill Gates',
    monogram: 'BG',
    role: 'Kurucu Ortak ve Eş Başkan',
    company: 'Microsoft & Gates Foundation',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'ABD',
    era: '1955–Günümüz',
    birthInfo: '28 Ekim 1955, Seattle, Washington, ABD',
    education: 'Lakeside Okulu · Harvard Üniversitesi (Matematik ve Bilgisayar Bilimi — 1975’te Microsoft için ayrıldı)',
    readTimeMinutes: 6,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: 'Her masada bir bilgisayar vizyonundan yazılım endüstrisinin ve küresel hayırseverliğin mimarlığına',
    netImpactStat: 'Kişisel bilgisayar yazılım pazarını yaratan Windows ekosistemi ve küresel sağlıkta on milyonlarca hayatı etkileyen vakıf çalışmaları',
    shortSummary:
      'Lise yıllarında bilgisayar terminalinde sabahlara kadar kod yazan bir öğrencinin, yazılımı donanımdan bağımsız bir endüstriye dönüştürerek Microsoft’u kurması ve servetini küresel sağlık ile eğitime yönlendirmesinin tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Seattle’da Çocukluk ve Lakeside Bilgisayar Terminali',
        content:
          '28 Ekim 1955’te Seattle’da avukat bir baba ve sivil toplum lideri bir annenin oğlu olarak doğan William Henry Gates III, çocukluğunda ansiklopedileri baştan sona okuyacak kadar obsesif bir öğrenme tutkusuna sahipti. 13 yaşındayken gittiği Lakeside Okulu’nun okul aile birliği bir bilgisayar terminali kiraladığında hayatı değişti. Kendisinden iki yaş büyük Paul Allen ile birlikte geceleri bilgisayar merkezine gidip saatlerce program yazdı; henüz 14 yaşındayken okulun ders programını otomatikleştiren yazılımı geliştirdi ve 17 yaşında trafik verisi analiz eden Traf-O-Data girişimini kurdu.',
      },
      {
        heading: 'Harvard’dan Ayrılış ve Microsoft’un Doğuşu',
        content:
          '1973’te Harvard Üniversitesi’ne girdi, ancak 1975 başında Popular Electronics dergisinin kapağında Altair 8800 mikro bilgisayarını görünce büyük fırsatın donanımda değil yazılımda olduğunu fark etti. Paul Allen ile birlikte henüz ellerinde Altair bilgisayarı bile yokken kılavuzdan okuyarak BASIC yorumlayıcısını yazdılar ve ilk demo sunumda hatasız çalıştırdılar. Gates, “her masada ve her evde bir bilgisayar” vizyonuyla Harvard’dan ayrıldı ve Albuquerque’de Microsoft’u kurdu.',
      },
      {
        heading: 'IBM Anlaşması ve Yazılım Lisanslama Dehası',
        content:
          '1980 yılında bilgisayar devi IBM, ilk kişisel bilgisayarı için işletim sistemi ararken Microsoft’un kapısını çaldı. Gates tarihin en zeki ticari hamlelerinden birini yaptı: başka bir yazılımcıdan 86-DOS’u satın alıp geliştirdikten sonra, IBM’e münhasır hak vermek yerine MS-DOS’u lisansladı ve aynı işletim sistemini diğer tüm bilgisayar üreticilerine de satma hakkını elinde tuttu. 1985’te Windows’u piyasaya sürerek kişisel bilgisayar dünyasının yazılım standardını oluşturdu ve 31 yaşında dünyanın en genç milyarderlerinden biri oldu.',
      },
      {
        heading: 'Think Weeks, Stratejik Okuma ve Küresel Sağlık Mirası',
        content:
          'Gates, yoğun CEO yıllarında yılda iki kez bir hafta boyunca göl kenarındaki bir kulübeye kapanıp yalnızca yüzlerce araştırma makalesi ve kitap okuduğu “Düşünme Haftaları” (Think Weeks) düzenledi; internet dönüşümü gibi dev kararlar bu okumalardan doğdu. 2000’de CEO görevini devrettikten sonra enerjisini kurduğu vakfa adadı; sıtma, çocuk felci ve aşı erişimi gibi alanlarda milyarlarca dolarlık bilimsel araştırmaya öncülük etti. Yazılım stratejisi ve sistematik problem çözme disiplini hâlâ iş dünyasının temel referanslarından biri.',
      },
    ],
    turningPoint:
      '1980’de IBM’e işletim sisteminin mülkiyetini satmak yerine lisanslama modelini seçip diğer tüm bilgisayar üreticilerine satış hakkını koruması.',
    setbackOvercome:
      'İlk girişimi Traf-O-Data’nın ticari başarısızlığı ve 1990’ların sonunda ABD’de açılan büyük antitröst davaları.',
    careerTimeline: [
      { year: '1975', title: 'Microsoft’un Kuruluşu', detail: 'Paul Allen ile Altair 8800 için BASIC yazarak yazılım şirketini kurdu.' },
      { year: '1980', title: 'IBM ve MS-DOS Lisans Anlaşması', detail: 'Yazılımı donanımdan bağımsız ölçeklenen bir iş modeline dönüştürdü.' },
      { year: '1985–1995', title: 'Windows ve Office Çağı', detail: 'Windows 95 ile kişisel bilgisayar kullanımını dünya çapında standartlaştırdı.' },
      { year: '2000', title: 'Gates Vakfı ve Küresel Sağlık', detail: 'Aktif CEO rolünü devredip bulaşıcı hastalıklar, temiz enerji ve eğitime odaklandı.' },
    ],
    signatureQuote:
      'En mutsuz müşterileriniz, en büyük öğrenme kaynağınızdır.',
    cvAndCareerLessons: [
      { title: 'Derin Odaklanma Saatleri Yarat', detail: 'Sadece yüzeysel gezinmek yerine haftada birkaç saat derin proje ve teknik doküman çalışması yap.' },
      { title: 'İş Modeli ve Değer Üretimini Anla', detail: 'Teknik becerinin şirkete nasıl gelir, zaman veya ölçek kazandırdığını bilmek seni mühendisten stratejik adaya taşır.' },
      { title: 'İlk Denemenin Başarısızlığı Deneyimdir', detail: 'Traf-O-Data satmasa da Microsoft’un temelini attı; yarım kalan projelerinden öğrendiklerini portfolyonda değerlendir.' },
    ],
    keyTraits: ['Yazılım Stratejisi', 'Derin Okuma Disiplini', 'Sistematik Problem Çözme'],
  },
  {
    id: 'lisa-su',
    accessionNo: '06',
    name: 'Lisa Su',
    monogram: 'LS',
    role: 'Yönetim Kurulu Başkanı ve CEO',
    company: 'AMD',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'Tayvan / ABD',
    era: '1969–Günümüz',
    birthInfo: '7 Kasım 1969, Tainan, Tayvan',
    education: 'MIT (Elektrik Mühendisliği Lisans, Yüksek Lisans ve Doktora — 1994)',
    readTimeMinutes: 5,
    accentHex: '#7F1D1D',
    plateTheme: 'burgundy',
    headline: 'İflasın kıyısındaki yarı iletken şirketini 50 kat büyüten MIT doktoralı mühendis CEO',
    netImpactStat: 'AMD’yi borç batağından çıkarıp Ryzen ve EPYC işlemcileriyle veri merkezi ve süper bilgisayar liderliğine taşıyan dönüşüm',
    shortSummary:
      'Çocukluğunda oyuncak arabaları söküp tamir eden Tayvanlı göçmen bir kız çocuğunun, MIT doktorasından IBM’e ve iflas etmek üzere olan AMD’yi yarı iletken tarihinin en büyük geri dönüşüne taşıyan tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Tainan’dan New York’a ve MIT Laboratuvarlarına',
        content:
          '7 Kasım 1969’da Tayvan’ın Tainan kentinde istatistikçi bir baba ve muhasebeci-girişimci bir annenin kızı olarak doğan Lisa Tzwu-Fang Su, üç yaşında ailesiyle ABD’ye taşındı. Çocukluğunda ağabeyinin uzaktan kumandalı arabalarını söküp nasıl çalıştığını inceleyerek mühendislik merakını geliştirdi. New York’taki prestijli Bronx Fen Lisesi’nin ardından MIT’de elektrik mühendisliği alanında lisans, yüksek lisans ve 1994’te doktora derecelerini tamamladı. Doktora tezi, yarı iletkenlerin hızını artıran silisyum-yalıtkan (SOI) teknolojisi üzerineydi ve sektörde çığır açan bir referans oldu.',
      },
      {
        heading: 'IBM’de Bakır Çip Devrimi ve Yöneticilik Yılları',
        content:
          'Texas Instruments’ta kısa süre çalıştıktan sonra IBM’in araştırma merkezine katıldı. Alüminyum yerine bakır bağlantı kullanarak çiplerin yüzde 20 daha hızlı çalışmasını sağlayan ekibe liderlik etti. Dönemin IBM CEO’su Lou Gerstner’ın teknik asistanı seçilmesi, derin mühendislik bilgisini büyük ölçekli iş stratejisiyle birleştirmesini sağladı. Ardından Freescale Semiconductor’da CTO olarak görev yaptı ve 2012’de büyük kriz içindeki AMD’ye katıldı.',
      },
      {
        heading: '2014: İflasın Eşiğindeki AMD’yi Devralmak',
        content:
          'Ekim 2014’te AMD’nin ilk kadın CEO’su olduğunda şirketin hisseleri 2 doların altına düşmüş, ağır borç yükü birikmiş ve veri merkezi pazar payı neredeyse sıfıra inmişti. Birçok uzman AMD’nin birkaç yıl içinde batacağını öngörüyordu. Su, kısa vadeli ucuz çözümler peşinde koşmak yerine cesur ve odaklı bir mühendislik bahsi oynadı: şirketin tüm kaynaklarını yeni nesil “Zen” işlemci mimarisi ve modüler “chiplet” tasarımına yönlendirdi. “Yüksek performanslı işlemcilerde en iyiyi üretmezsek ayakta kalamayız” diyerek ekibe net ve ölçülebilir hedefler koydu.',
      },
      {
        heading: 'Ryzen, EPYC ve Yarı İletken Tarihinin En Büyük Geri Dönüşü',
        content:
          '2017’de piyasaya çıkan Ryzen masaüstü işlemcileri ve EPYC sunucu çipleri, yıllardır rakipsiz sanılan pazar dengelerini altüst etti. AMD hisseleri Su’nun liderliğinde 50 kattan fazla değer kazandı; dünyanın en hızlı süper bilgisayarları ve büyük bulut veri merkezleri AMD işlemcilerine geçti. Xilinx satın alması ve yapay zeka hızlandırıcılarıyla şirketi geleceğe taşıyan Lisa Su, teknik derinliğe sahip liderliğin en parlak modern sembolü oldu.',
      },
    ],
    turningPoint:
      '2014’te borç içindeki AMD’de dağınık projeleri kesip tüm mühendislik gücünü Zen mimarisi ve chiplet tasarımına odaklaması.',
    setbackOvercome:
      'AMD hisselerinin 2 doların altına düşmesi, ağır borç krizi ve şirketin iflas edeceğine dair piyasa önyargıları.',
    careerTimeline: [
      { year: '1994', title: 'MIT Elektrik Mühendisliği Doktorası', detail: 'Yarı iletken hızını artıran SOI teknolojisi üzerine çığır açan doktora tezini tamamladı.' },
      { year: '1995–2007', title: 'IBM Bakır Çip Atılımı', detail: 'Çip performansını sıçratan bakır bağlantı teknolojisinde ve CEO teknik danışmanlığında liderlik yaptı.' },
      { year: '2014', title: 'AMD CEO’su Atanması', detail: 'İflasın eşiğindeki yarı iletken şirketinin başına geçip uzun vadeli Zen mimarisi stratejisini başlattı.' },
      { year: '2017', title: 'Ryzen ve EPYC Çıkışı', detail: 'Tüketici ve veri merkezi pazarlarında tarihi bir geri dönüş başlatarak pazar payını hızla büyüttü.' },
      { year: '2022–Günümüz', title: 'Xilinx Birleşmesi ve Yapay Zeka Çipleri', detail: 'AMD’yi yüksek performanslı hesaplama ve yapay zeka veri merkezlerinin küresel liderlerinden biri yaptı.' },
    ],
    signatureQuote:
      'En zor problemlere doğru koşun; gerçekten fark yaratan kariyerler kolay işlerde değil zor çözümlerde inşa edilir.',
    cvAndCareerLessons: [
      { title: 'Zor Projelerden Kaçma, Sahiplen', detail: 'Ekibin çekindiği karmaşık bir hatayı veya zorlu bir teknik ödevi çözmek seni en hızlı öne çıkaran hamledir.' },
      { title: 'Teknik Derinliği İş Sonucuyla Bağla', detail: 'CV’nde sadece kullandığın teknolojiyi değil, performansı veya maliyeti yüzde kaç iyileştirdiğini yaz.' },
      { title: 'Kısa Vadeli Gürültü Yerine Temel Kaliteye Odaklan', detail: 'Sağlam temelli bir uzmanlık alanı inşa etmek, geçici trendlerin peşinden koşmaktan her zaman daha kalıcıdır.' },
    ],
    keyTraits: ['Mühendislik Liderliği', 'Stratejik Odak', 'Krizden Dönüşüm'],
  },
  {
    id: 'larry-page',
    accessionNo: '07',
    name: 'Larry Page',
    monogram: 'LP',
    role: 'Kurucu Ortak ve Eski CEO',
    company: 'Google / Alphabet',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'ABD',
    era: '1973–Günümüz',
    birthInfo: '26 Mart 1973, East Lansing, Michigan, ABD',
    education: 'Michigan Üniversitesi (Bilgisayar Mühendisliği) · Stanford Üniversitesi (Bilgisayar Bilimi Doktora Adayı)',
    readTimeMinutes: 5,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: 'Bir doktora tezi fikriyle insanlığın tüm bilgisini düzenleyen arama mimarı',
    netImpactStat: 'PageRank algoritmasıyla modern internetin bilgi erişim omurgasını kuran ve Alphabet’i inşa eden öncü',
    shortSummary:
      'Bilgisayar profesörü anne-babanın evinde teknolojiyle büyüyen bir gencin, Stanford yurt odasında Sergey Brin ile geliştirdiği PageRank algoritmasıyla interneti baştan organize etmesinin tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Akademik Bir Evde Büyümek ve Montessori Merakı',
        content:
          '26 Mart 1973’te Michigan’da bilgisayar bilimleri profesörü Carl Page ve veritabanı eğitmeni Gloria Page’in oğlu olarak doğdu. Evleri dergiler, bilgisayar parçaları ve bilim kitaplarıyla doluydu. Küçük yaşta gittiği Montessori okulunun bağımsız sorgulama kültürü, ona mevcut kuralları olduğu gibi kabul etmek yerine “neden böyle yapılıyor?” diye sorma alışkanlığı kazandırdı. Michigan Üniversitesi’nde bilgisayar mühendisliği okurken güneş enerjili araç takımında yer aldı ve LEGO parçalarından çalışan bir mürekkep püskürtmeli yazıcı inşa etti.',
      },
      {
        heading: 'Stanford’da Sergey Brin ile Tanışma ve BackRub',
        content:
          '1995’te Stanford Üniversitesi bilgisayar bilimleri doktora programına kabul edildiğinde kampüs turu sırasında Sergey Brin ile tanıştı; ilk başta neredeyse her konuda tartışsalar da kısa sürede ortak entelektüel frekansı yakaladılar. Page, bir gece rüyasında tüm interneti indirip sayfalar arasındaki bağlantıları akademik makale atıfları gibi sıralama fikriyle uyandı. Bir web sayfasına ne kadar güvenilir başka sayfalardan bağlantı veriliyorsa o sayfanın o kadar değerli olduğu fikrine dayanan PageRank algoritmasını ve “BackRub” adlı ilk arama motorunu yurt odasında geliştirdiler.',
      },
      {
        heading: 'Garajda Google ve Yaratıcı İş Modeli',
        content:
          '1997’de arama motoruna 10 üzeri 100 anlamına gelen “googol” teriminden esinlenerek Google adını verdiler. İlk başta algoritmayı dönemin büyük portallarına 1 milyon dolara satmak istediler ancak reddedildiler. Bunun üzerine 1998’de Sun Microsystems kurucu ortağı Andy Bechtolsheim’dan aldıkları 100 bin dolarlık çekle Susan Wojcicki’nin garajında Google’ı kurdular. Karmaşık reklam banner’larıyla dolu rakiplerin aksine bembeyaz, saniyenin altında yanıt veren sade ana sayfa kullanıcıları hızla fethetti; arama niyetine duyarlı AdWords reklam modeli ise sürdürülebilir dev bir gelir motoru yarattı.',
      },
      {
        heading: '10x Düşünce, Android ve Alphabet Mimarisi',
        content:
          'Page, yalnızca yüzde 10 iyileştirme yerine 10 kat sıçrama (10x / moonshot) hedefleyen projeleri savundu. 2005’te henüz küçük bir girişim olan Android’in satın alınmasına öncülük ederek dünyanın en yaygın mobil işletim sisteminin temelini attı. 2011’de yeniden CEO oldu, 2015’te ise ana arama işiyle otonom araçlar (Waymo), yapay zeka (DeepMind) ve yaşam bilimleri gibi uzun vadeli araştırmaları ayırmak için Alphabet çatı şirketini kurdu.',
      },
    ],
    turningPoint:
      'Web sayfalarını anahtar kelime tekrarına göre değil, akademik atıf mantığına benzeyen PageRank bağlantı otoritesiyle sıralaması.',
    setbackOvercome:
      '1990’ların sonunda dönemin dev internet portallarının arama teknolojisini satın almayı reddetmesi ve reklam gelir modeli olmadan ilk yılları finanse etme zorluğu.',
    careerTimeline: [
      { year: '1996', title: 'Stanford’da PageRank ve BackRub', detail: 'Sergey Brin ile birlikte internet sayfalarını bağlantı kalitesine göre sıralayan algoritmayı geliştirdi.' },
      { year: '1998', title: 'Google’ın Kuruluşu', detail: '100 bin dolarlık ilk çekle garajda Google’ı kurup sade ve hızlı arama deneyimini sundu.' },
      { year: '2004', title: 'Google Halka Arzı ve Gmail', detail: 'Halka arz edilip ücretsiz yüksek depolamalı e-posta ve harita servisleriyle büyüdü.' },
      { year: '2005', title: 'Android Satın Alması', detail: 'Mobil çağın en yaygın açık kaynaklı işletim sistemini Google bünyesine kattı.' },
      { year: '2015', title: 'Alphabet Yeniden Yapılanması', detail: 'Uzun vadeli yapay zeka ve otonom teknoloji yatırımlarını ayrı şirketler altında örgütledi.' },
    ],
    signatureQuote:
      'Her zaman beklediğinizden biraz daha fazlasını yapın; konfor alanınızın hafifçe dışına çıkmak en hızlı gelişim yoludur.',
    cvAndCareerLessons: [
      { title: 'Akademik Fikirleri Gerçek Ürüne Dönüştür', detail: 'Üniversitedeki bitirme tezin veya ders projen, gerçek bir problemi çözdüğünde kariyerinin en güçlü kartına dönüşür.' },
      { title: 'Sadelik Kullanıcı Güvenini Kazanır', detail: 'İster yazılım tasarla ister CV hazırla; gereksiz kalabalığı atıp hız ve netlik sunmak her zaman kazandırır.' },
      { title: 'Büyük Sorular Sormaktan Çekinme', detail: 'Mevcut süreçleri yalnızca tekrar etmek yerine “Bunu nasıl 10 kat daha verimli yapabiliriz?” sorusunu sor.' },
    ],
    keyTraits: ['Algoritmik Vizyon', '10x Düşünce', 'Bilgi Mimarisi'],
  },
  {
    id: 'brian-chesky',
    accessionNo: '08',
    name: 'Brian Chesky',
    monogram: 'BC',
    role: 'Kurucu Ortak ve CEO',
    company: 'Airbnb',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'ABD',
    era: '1981–Günümüz',
    birthInfo: '29 Ağustos 1981, Niskayuna, New York, ABD',
    education: 'Rhode Island School of Design — RISD (Endüstriyel Tasarım Lisans, 2004)',
    readTimeMinutes: 5,
    accentHex: '#7F1D1D',
    plateTheme: 'burgundy',
    headline: 'Kira ödemek için şişme yatak kiralayıp mısır gevreği satarak kurulan küresel konaklama ağı',
    netImpactStat: '220’den fazla ülke ve bölgede milyarlarca misafirliği mümkün kılan paylaşım ekonomisi öncüsü',
    shortSummary:
      'Sanat okulundan mezun olup San Francisco’da kirasını ödeyemeyen bir endüstriyel tasarımcının, seçim temalı mısır gevreği kutuları satarak şirketini ayakta tutması ve pandemi krizini atlatıp Airbnb’yi halka açmasının tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Sanat Okulu, Tasarım ve Kirayı Ödeyememe Anı',
        content:
          '29 Ağustos 1981’de New York eyaletinde sosyal hizmet uzmanı bir anne-babanın oğlu olarak büyüyen Brian Chesky, gençliğinde buz hokeyi ve çizimle ilgilendi. Rhode Island School of Design (RISD) Endüstriyel Tasarım bölümünde okurken gelecekteki kurucu ortağı Joe Gebbia ile tanıştı. 2007’de Los Angeles’taki işinden ayrılıp San Francisco’ya taşındığında kirasını ödeyecek parası kalmamıştı. Şehirde büyük bir tasarım konferansı nedeniyle tüm oteller dolunca, salonlarına üç şişme yatak koyup kahvaltı dahil konaklama sunan “AirBed & Breakfast” adlı basit bir web sitesi açtılar ve ilk üç misafirden 80’er dolar kazandılar.',
      },
      {
        heading: 'Yatırımcı Redleri ve Obama O’s Mısır Gevreği Kutuları',
        content:
          'Yazılım mühendisi Nathan Blecharczyk’in katılımıyla girişimi büyütmeye çalıştılar ancak 2008’de Silikon Vadisi yatırımcıları “yabancıların birbirinin evinde kalması çılgınca” diyerek fikri art arda reddetti. Kredi kartı borçları birikince tasarım becerilerini kullanarak 2008 ABD başkanlık seçimleri için özel tasarım “Obama O’s” ve “Cap’n McCain’s” mısır gevreği kutuları üretip tanesini 40 dolara sattılar ve 30 bin dolar nakit elde ettiler. Ünlü girişim hızlandırıcısı Y Combinator’ın kurucusu Paul Graham, fikirlerine değil bu inanılmaz hamaratlık ve vazgeçmeme gücüne (“hamam böceği gibi hayatta kalma azmi”) hayran kalarak onları programa kabul etti.',
      },
      {
        heading: 'Ölçeklenmeyen İşleri Yapmak ve Güven Mimarisi',
        content:
          'New York’taki ilanların neden rezervasyon almadığını anlamak için Chesky ve Gebbia bizzat uçakla gidip ev sahiplerinin kapısını çaldı. Sorunun amatör telefon fotoğrafları olduğunu görünce profesyonel kamera kiralayıp evlerin fotoğraflarını kendi elleriyle çektiler; haftalık gelir anında ikiye katlandı. Karşılıklı puanlama, kimlik doğrulama ve ev sahibi güvencesiyle internet tarihinin en büyük güven topluluklarından birini inşa ettiler.',
      },
      {
        heading: '2020 Pandemi Şoku ve Tarihi Halka Arz',
        content:
          '2020 baharında COVID-19 nedeniyle küresel seyahat durduğunda Airbnb’nin geliri sekiz hafta içinde yüzde 80 düştü ve 12 yıllık emeğin bir anda silinme riski doğdu. Chesky, zorunlu işten çıkarmaları tarihe geçen şeffaf ve insani bir destek paketiyle yönetti, şirket giderlerini sadeleştirdi ve uzun süreli uzaktan çalışma konaklamalarına odaklandı. Aynı yılın Aralık ayında Airbnb, teknoloji tarihinin en başarılı halka arzlarından birini gerçekleştirerek yeniden doğdu.',
      },
    ],
    turningPoint:
      'Ofiste veri beklemek yerine New York’a gidip ev sahiplerinin evlerini bizzat fotoğraflayarak gerçek kullanıcı sorununu sahada çözmesi.',
    setbackOvercome:
      'Kredi kartı borçları içinde yatırımcılardan art arda ret alması ve 2020 pandemisinde gelirin iki ayda yüzde 80 erimesi.',
    careerTimeline: [
      { year: '2007', title: 'Salon Ortasına 3 Şişme Yatak', detail: 'Kira ödemek için konferans katılımcılarına şişme yatak ve kahvaltı sunarak ilk fikri test etti.' },
      { year: '2008', title: 'Mısır Gevreği Kutuları ve Y Combinator', detail: 'Özel tasarım kutu satışıyla 30 bin dolar nakit yaratıp Y Combinator’a kabul edildi.' },
      { year: '2009', title: 'New York Saha Ziyareti', detail: 'Ev sahiplerinin fotoğraflarını bizzat çekerek ürün-pazar uyumunu ve büyümeyi ateşledi.' },
      { year: '2020', title: 'Pandemi Kriz Yönetimi ve Halka Arz', detail: 'Yüzde 80 gelir düşüşünden çıkıp aynı yıl Nasdaq’ta tarihi bir halka arz gerçekleştirdi.' },
    ],
    signatureQuote:
      '100 kişinin sizi sevmesi, 1 milyon kişinin sizi “idare eder” bulmasından çok daha değerlidir.',
    cvAndCareerLessons: [
      { title: 'Ölçeklenmeyen Özeni Göster', detail: 'Onlarca yere aynı kopyala-yapıştır başvuruyu atmak yerine hedeflediğin 5 şirkete özel hazırlanmış CV ve proje sun.' },
      { title: 'Tasarım Düşüncesi Her Alanda Fark Yaratır', detail: 'Kullanıcının gözünden bakıp gerçek sürtünme noktasını çözebilmek, teknik olmayan alanlarda bile kurucu güç sağlar.' },
      { title: 'Kriz Anında İnsani İletişim İtibar Kazandırır', detail: 'Zor kararlarda bile dürüst, empatik ve net iletişim kurmak profesyonel marka değerini korur.' },
    ],
    keyTraits: ['Tasarım Odaklı Liderlik', 'Saha Gözlemi', 'Kriz Dayanıklılığı'],
  },
  {
    id: 'patrick-collison',
    accessionNo: '09',
    name: 'Patrick Collison',
    monogram: 'PC',
    role: 'Kurucu Ortak ve CEO',
    company: 'Stripe',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'İrlanda / ABD',
    era: '1988–Günümüz',
    birthInfo: '9 Eylül 1988, Limerick, İrlanda',
    education: 'Castletroy Koleji · MIT (Matematik — Stripe için 2009’da ayrıldı)',
    readTimeMinutes: 5,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: 'Yedi satır kodla internetin ödeme altyapısını baştan kuran İrlandalı mühendis kurucu',
    netImpactStat: 'Yıllık trilyon doları aşan hacmiyle internet ekonomisinin finansal ödeme omurgasını sağlayan Stripe’ın kurucusu',
    shortSummary:
      'İrlanda’nın küçük bir köyünde uydu internetiyle programlama öğrenen genç bir bilim ödülü sahibinin, kardeşi John ile birlikte bankacılık bürokrasisini yedi satır koda indirgeyerek Stripe’ı kurmasının tam biyografisi.',
    biographyChapters: [
      {
        heading: 'İrlanda Kırsalında Erken Bilim ve Kodlama Tutkusu',
        content:
          '9 Eylül 1988’de İrlanda’nın Limerick kenti yakınlarındaki küçük Dromineer köyünde elektrik mühendisi bir baba ve mikrobiyolog bir annenin en büyük oğlu olarak büyüdü. Hızlı internetin olmadığı kırsalda uydu bağlantısıyla dünyaya açıldı, kendi kendine programlama öğrendi ve henüz 16 yaşındayken Croma adlı yeni bir programlama dili projesiyle İrlanda Genç Bilim İnsanı Yarışması’nda birincilik ödülü kazandı. 2007’de ABD’ye giderek MIT’de matematik eğitimine başladı.',
      },
      {
        heading: 'İlk Girişim Auctomatic ve 19 Yaşında Çıkış',
        content:
          'Üniversite yıllarında kardeşi John Collison ile birlikte eBay satıcılarının envanterini yönetmesini sağlayan Auctomatic adlı yazılım girişimini kurdu. 2008 yılında henüz 19 yaşındayken şirketlerini 5 milyon dolara sattılar. Bu ilk girişim sırasında bizzat yaşadıkları en büyük baş ağrısı, internet üzerinden kredi kartı ödemesi almanın haftalar süren banka evrakları, karmaşık entegrasyonlar ve yüksek teknik engellerle dolu olmasıydı.',
      },
      {
        heading: 'Yedi Satır Kodla Stripe’ın Doğuşu',
        content:
          '2010 yılında kardeşi John ile birlikte “internetin gayrisafi yurtiçi hasılasını büyütmek” misyonuyla Stripe’ı kurdular. O dönem ödeme sistemleri finans yöneticilerine hitap ediyordu; Collison kardeşler ise doğrudan yazılım geliştiricilere odaklandı. Haftalar süren ödeme entegrasyonunu temiz bir dokümantasyon ve yalnızca yedi satır kodla dakikalar içinde çalışır hale getirdiler. İlk kullanıcıların sorunlarını çözmek için “Collison kurulumu” adı verilen yöntemle, ilgilenen girişimcilerin bilgisayarını alıp Stripe’ı anında kendileri kurdular.',
      },
      {
        heading: 'Kalite Kültürü, Yayıncılık ve Bilimsel İlerleme',
        content:
          'Stripe kısa sürede Amazon, Shopify, OpenAI ve milyonlarca girişimin küresel ödeme ve abonelik altyapısına dönüştü. Patrick Collison aynı zamanda “ilerleme bilimi” (Progress Studies) kavramının öncülerinden biri oldu, Stripe Press yayınevini kurarak teknoloji ve tarih kitapları yayımladı ve pandemi döneminde bilim insanlarına hızlı hibe sağlayan Fast Grants girişimine öncülük etti.',
      },
    ],
    turningPoint:
      'Ödeme altyapısını banka bürokrasisi yerine yazılım geliştirici deneyimine ve kusursuz dokümantasyona odaklayarak yedi satır koda indirmesi.',
    setbackOvercome:
      'Geleneksel bankacılık düzenlemelerini, uluslararası kart ağlarının katı kurallarını ve köklü finans devlerinin yerleşik hakimiyetini genç yaşta aşma zorluğu.',
    careerTimeline: [
      { year: '2005', title: 'İrlanda Genç Bilim İnsanı Ödülü', detail: '16 yaşında kendi geliştirdiği programlama dili projesiyle ulusal birincilik kazandı.' },
      { year: '2008', title: 'Auctomatic Satışı', detail: 'Kardeşi John ile kurduğu ilk yazılım girişimini 19 yaşında 5 milyon dolara sattı.' },
      { year: '2010', title: 'Stripe’ın Kuruluşu', detail: 'İnternetten ödeme almayı dakikalar süren temiz bir geliştirici API’sine dönüştürdü.' },
      { year: '2021–2025', title: 'Trilyon Dolarlık Küresel Ödeme Hacmi', detail: 'Stripe’ı modern dijital ticaretin ve yapay zeka ekonomisinin temel ödeme altyapısı haline getirdi.' },
    ],
    signatureQuote:
      'İyi dokümantasyon ve titiz mühendislik detayları, en güçlü pazarlama kampanyasından daha hızlı güven inşa eder.',
    cvAndCareerLessons: [
      { title: 'Kendi Yaşadığın Sürtünmeyi Projeye Dönüştür', detail: 'Gündelik hayatta veya kod yazarken seni en çok yoran teknik engeli çözen bir araç üretmek en gerçekçi portfolyodur.' },
      { title: 'Dokümantasyon ve Sunum Kalitesi Fark Yaratır', detail: 'GitHub depolarının README dosyası ve CV’nin yazım titizliği, mühendislik kalitenin ilk göstergesidir.' },
      { title: 'Hızlı Eylem Al (“Collison Kurulumu”)', detail: 'Bir fırsat veya iş birliği doğduğunda “sonra bakalım” demek yerine aynı gün somut ilk adımı at.' },
    ],
    keyTraits: ['Geliştirici Odaklılık', 'Zanaat Titizliği', 'Hızlı Uygulama'],
  },
  {
    id: 'daniel-ek',
    accessionNo: '10',
    name: 'Daniel Ek',
    monogram: 'DE',
    role: 'Kurucu Ortak ve CEO',
    company: 'Spotify',
    sector: 'teknoloji-yz',
    sectorLabel: 'Teknoloji ve Yapay Zeka',
    country: 'İsveç',
    era: '1983–Günümüz',
    birthInfo: '21 Şubat 1983, Stockholm, İsveç',
    education: 'KTH Kraliyet Teknoloji Enstitüsü (Mühendislik — girişim için ilk yılda ayrıldı)',
    readTimeMinutes: 5,
    accentHex: '#14532D',
    plateTheme: 'forest',
    headline: 'Korsan müzik çağında müzik endüstrisini akış ekonomisiyle kurtaran İsveçli girişimci',
    netImpactStat: '600 milyonu aşkın kullanıcıya ulaşarak küresel müzik ve podcast dinleme alışkanlığını kalıcı olarak değiştiren platform',
    shortSummary:
      '14 yaşında sınıf arkadaşlarını işe alıp web sitesi kuran Stockholm’lü bir gencin, korsan indirmelerle çöken müzik endüstrisini milisaniyelik ses akışı teknolojisiyle yeniden ayağa kaldırmasının tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Stockholm’de Gitar, Kodlama ve 14 Yaşında İlk Şirket',
        content:
          '21 Şubat 1983’te Stockholm’ün işçi sınıfı mahallelerinden Rågsved’de büyüyen Daniel Ek, beş yaşında ilk gitarını ve ilk bilgisayarını edindi. Müzik ve teknoloji hayatının iki temel direği haline geldi. Henüz 14 yaşındayken yerel işletmelere web siteleri tasarlamaya başladı; talep büyüyünce okulun bilgisayar laboratuvarında arkadaşlarını yanına alıp ekip kurdu ve 18 yaşına gelmeden aylık on binlerce dolar ciro yapan bir web ajansını yönetti.',
      },
      {
        heading: 'İlk Zenginlik, Boşluk Hissi ve Büyük Problem Arayışı',
        content:
          '2006 yılında kurduğu reklam teknolojisi şirketi Advertigo’yu TradeDoubler’a satarak henüz 23 yaşında milyon dolarlık servete ulaştı. Kısa bir süre lüks bir hayat yaşasa da anlam boşluğu hissetti; her şeyi satıp ailesinin yanına döndü ve hayat boyu tutkuyla bağlı olduğu iki dünyayı—müzik ve yazılımı—birleştirecek büyük bir problem aradı. O yıllarda Napster ve The Pirate Bay nedeniyle müzik endüstrisi gelirlerinin yarısını kaybetmişti.',
      },
      {
        heading: 'Korsandan Daha İyi Yasal Ürün: Spotify’ın Doğuşu',
        content:
          'TradeDoubler kurucu ortağı Martin Lorentzon ile 2006’da Spotify’ı kurdu. Ek’in temel tezi basitti: yasaklar korsanı durduramaz, tek çözüm korsandan daha hızlı, daha kolay ve yasal bir deneyim sunmaktır. Şarkıya basıldığı anda 200 milisaniyenin altında çalmaya başlayan düşük gecikmeli akış mimarisini geliştirdiler. Ancak büyük plak şirketlerini lisans vermeye ikna etmek iki yıl sürdü; 2008’de Avrupa’da, 2011’de ABD’de yayına girerek freemium abonelik modelini tüm dünyaya kanıtladılar.',
      },
      {
        heading: 'Keşif Algoritmaları, Podcast ve Küresel Liderlik',
        content:
          '2018’de New York Borsası’nda geleneksel aracı bankalar olmadan doğrudan halka arz (Direct Listing) gerçekleştirerek finans dünyasında da yeni bir yol açtı. Discover Weekly ve kişiselleştirilmiş çalma listeleriyle yapay zeka destekli müzik keşfini yaygınlaştırdı, ardından podcast ve sesli kitaplarla ses ekonomisini büyüttü. Bugün Avrupa’nın yetiştirdiği en büyük küresel tüketici teknolojisi liderlerinden biri olarak gösteriliyor.',
      },
    ],
    turningPoint:
      'Korsan müzikle yasaklarla savaşmak yerine, 200 milisaniyenin altında çalışan ve korsandan daha konforlu yasal bir freemium akış ürünü inşa etmesi.',
    setbackOvercome:
      'Büyük plak şirketlerinin iki yıl boyunca lisans vermeyi reddetmesi ve ABD pazarına girişte yaşanan ağır telif müzakereleri.',
    careerTimeline: [
      { year: '1997', title: '14 Yaşında İlk Web Girişimi', detail: 'Okul arkadaşlarıyla yerel işletmelere web sitesi üreterek erken yaşta ekip yönetti.' },
      { year: '2006', title: 'Advertigo Satışı ve Spotify Kuruluşu', detail: 'Martin Lorentzon ile birlikte düşük gecikmeli müzik akış platformunun temellerini attı.' },
      { year: '2008–2011', title: 'Avrupa ve ABD Lansmanı', detail: 'Zorlu telif anlaşmalarını aşarak abonelik tabanlı müzik ekonomisini başlattı.' },
      { year: '2018', title: 'Doğrudan Halka Arz (NYSE)', detail: 'Spotify’ı New York Borsası’na doğrudan kote ederek Avrupa teknolojisi için dönüm noktası yarattı.' },
    ],
    signatureQuote:
      'Korsanla mücadele etmenin tek yolu, korsandan daha iyi ve daha zahmetsiz bir ürün yapmaktır.',
    cvAndCareerLessons: [
      { title: 'İki Tutkunu Kesiştir', detail: 'Daniel Ek’in müzik ve yazılımı birleştirmesi gibi, teknik becerini sevdiğin bir sektörle buluşturduğunda fark yaratırsın.' },
      { title: 'Hız ve Kullanım Kolaylığı Algıyı Belirler', detail: 'Bir ürün veya portfolyo saniyeler içinde değerini gösterebilmeli; karmaşık deneyimler kullanıcıyı kaybettirir.' },
      { title: 'Uzun Müzakerelerde Sabırlı Ol', detail: 'Büyük fırsatlar bazen aylar süren hazırlık ve ikna gerektirir; ilk retlerde hedefinden vazgeçme.' },
    ],
    keyTraits: ['Ürün Hızı Odaklılığı', 'Endüstri Dönüşümü', 'Freemium Stratejisi'],
  },
];
