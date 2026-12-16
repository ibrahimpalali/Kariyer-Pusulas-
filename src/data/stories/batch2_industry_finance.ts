import { BusinessLeaderStory } from './types';

export const INDUSTRY_AND_FINANCE_STORIES: BusinessLeaderStory[] = [
  {
    id: 'jeff-bezos',
    accessionNo: '11',
    name: 'Jeff Bezos',
    monogram: 'JB',
    role: 'Kurucu ve Yönetim Kurulu Başkanı',
    company: 'Amazon & Blue Origin',
    sector: 'e-ticaret-otomotiv',
    sectorLabel: 'E-Ticaret, Sanayi ve Otomotiv',
    country: 'ABD',
    era: '1964–Günümüz',
    birthInfo: '12 Ocak 1964, Albuquerque, New Mexico, ABD',
    education: 'Princeton Üniversitesi (Elektrik Mühendisliği ve Bilgisayar Bilimi, Yüksek Onur — 1986)',
    readTimeMinutes: 6,
    accentHex: '#115E59',
    plateTheme: 'teal',
    headline: 'Garajda dizlerinin üzerinde kitap paketlemekten küresel ticaret ve bulut altyapısı liderliğine',
    netImpactStat: 'E-ticaret lojistiğini ve AWS ile modern internetin bulut bilişim omurgasını kuran ölçek mimarı',
    shortSummary:
      'Wall Street’teki yüksek maaşlı yöneticiliği “pişmanlığı en aza indirme” çerçevesiyle bırakıp kapılardan masa yapılan garajda Amazon’u kuran ve AWS bulut devrimini yaratan tam biyografi.',
    biographyChapters: [
      {
        heading: 'Çocukluk, Büyükbaba Çiftliği ve Princeton Yılları',
        content:
          '12 Ocak 1964’te Albuquerque’de doğan Jeffrey Preston Jorgensen, annesinin Küba göçmeni petrol mühendisi Miguel Bezos ile evlenmesiyle Bezos soyadını aldı. Yazlarını Teksas’ta eski ABD Atom Enerjisi Komisyonu yöneticisi olan büyükbabası Lawrence Gise’in çiftliğinde geçirerek yel değirmeni tamir etmeyi, kaynak yapmayı ve karmaşık mekanik sorunları kendi başına çözmeyi öğrendi. Lisede okul birincisi oldu, Princeton Üniversitesi’nde elektrik mühendisliği ve bilgisayar bilimi bölümlerini 4.2 ortalama ve Phi Beta Kappa onuruyla bitirdi.',
      },
      {
        heading: 'Wall Street’ten Ayrılış ve Garajda Amazon',
        content:
          'Mezuniyet sonrası Wall Street’te finans ve teknoloji şirketlerinde hızla yükseldi; 30 yaşında yatırım fonu D. E. Shaw’da başkan yardımcısı oldu. 1994’te internet kullanımının yılda yüzde 2.300 büyüdüğünü görünce “80 yaşımda bunu denemediğim için pişman olur muyum?” sorusuyla (Pişmanlığı En Aza İndirme Çerçevesi) işinden ayrıldı. Eşi MacKenzie ile Seattle’a giderken arabada iş planını yazdı. 5 Temmuz 1994’te bir garajda, ahşap kapılardan yapılan masalarda Amazon’u kurdu; ilk aylarda ekip geceleri dizlerinin üzerinde kitap kolileri paketledi.',
      },
      {
        heading: 'Dot-Com Çöküşü, Prime ve AWS Bulut Devrimi',
        content:
          '1997’de halka açılan Amazon, 2000 yılındaki dot-com balonunun patlamasıyla hisse değerinin yüzde 90’ından fazlasını kaybetti. Bezos, hissedarlara yazdığı mektupta “hisse fiyatı şirket değildir” diyerek tüm enerjiyi teslimat hızı, depo otomasyonu ve müşteri memnuniyetine yönlendirdi. 2005’te Amazon Prime ile hızlı teslimat sadakatini başlattı. 2006’da ise Amazon’un kendi sunucu altyapısını yönetmek için kurduğu sistemi dış dünyaya açarak Amazon Web Services’ı (AWS) başlattı ve modern bulut bilişim endüstrisini doğurdu.',
      },
      {
        heading: '“1. Gün” Kültürü, 6 Sayfalık Metinler ve Uzay Vizyonu',
        content:
          'Bezos, kurumsal hantallığa karşı her gün “1. Gün” (Day 1) girişimci refleksini korumayı savundu; toplantılarda PowerPoint sunumlarını yasaklayıp derin düşünce gerektiren 6 sayfalık yazılı doküman okuma kültürünü yerleştirdi. 2013’te The Washington Post’u satın aldı, 2000’de kurduğu uzay şirketi Blue Origin ile yeniden kullanılabilir roket teknolojisine odaklandı. 2021’de Amazon CEO görevini Andy Jassy’ye devrederek yönetim kurulu başkanlığına geçti.',
      },
    ],
    turningPoint:
      'Amazon’un iç sunucu altyapısını 2006’da dış müşterilere açarak AWS ile yepyeni bir küresel bulut bilişim sektörü yaratması.',
    setbackOvercome:
      '2000 dot-com krizinde şirket değerinin yüzde 90’dan fazla erimesi ve Fire Phone gibi milyonlarca dolar zarar eden ürün denemeleri.',
    careerTimeline: [
      { year: '1986', title: 'Princeton Mezuniyeti', detail: 'Elektrik mühendisliği ve bilgisayar bilimini yüksek onur derecesiyle tamamladı.' },
      { year: '1994', title: 'Garajda Amazon Kuruluşu', detail: 'Wall Street kariyerini bırakıp çevrimiçi kitap satışıyla e-ticareti başlattı.' },
      { year: '2000', title: 'Dot-Com Krizinde Operasyonel Odak', detail: 'Hisse düşüşüne rağmen müşteri ve lojistik metriklerini güçlendirerek lider çıktı.' },
      { year: '2006', title: 'AWS Bulut Devrimi', detail: 'Şirket içi altyapıyı teknoloji dünyasına açarak internetin bulut omurgasını kurdu.' },
      { year: '2021', title: 'Yönetim Kurulu Başkanlığı ve Blue Origin', detail: 'CEO görevini devredip uzun vadeli inovasyon ve uzay projelerine yoğunlaştı.' },
    ],
    signatureQuote:
      'Rakiplere değil müşteriye odaklanın; rakipler size para ödemez, müşteriler öder.',
    cvAndCareerLessons: [
      { title: 'Veriye Dayalı Yazılı Anlatım', detail: 'CV’nde süslü sıfatlar yerine somut, kanıtlanabilir metrikler ve net sonuç ifadeleri kullan.' },
      { title: 'Hesaplı Risk ve Küçük Deneyler', detail: 'Kariyer değişikliğinde önce küçük projeler, stajlar veya sertifikalarla yetkinliğini kanıtla.' },
      { title: 'Son Kullanıcıya Katkıyı Öne Çıkar', detail: 'Yürüttüğün her projede kullanıcının zamanını veya deneyimini nasıl iyileştirdiğini mutlaka belirt.' },
    ],
    keyTraits: ['Müşteri Takıntısı', 'Uzun Vadeli Düşünce', 'Ölçek Mimarisi'],
  },
  {
    id: 'elon-musk',
    accessionNo: '12',
    name: 'Elon Musk',
    monogram: 'EM',
    role: 'CEO ve Baş Mühendis',
    company: 'Tesla & SpaceX',
    sector: 'e-ticaret-otomotiv',
    sectorLabel: 'E-Ticaret, Sanayi ve Otomotiv',
    country: 'Güney Afrika / ABD',
    era: '1971–Günümüz',
    birthInfo: '28 Haziran 1971, Pretoria, Güney Afrika',
    education: 'Queen’s Üniversitesi · Pensilvanya Üniversitesi (Fizik ve Wharton Ekonomi Çift Lisans, 1995)',
    readTimeMinutes: 6,
    accentHex: '#18181B',
    plateTheme: 'charcoal',
    headline: 'Üç roket patlaması ve iflasın kıyısından elektrikli araç ile yeniden kullanılabilir roket çağına',
    netImpactStat: 'Otomotiv endüstrisini elektrikli dönüşüme zorlayan Tesla ve uzay fırlatma maliyetlerini kökten düşüren SpaceX’in lideri',
    shortSummary:
      'Güney Afrika’da 12 yaşında oyun kodu satan bir çocuğun, Zip2 ve PayPal’dan kazandığı tüm serveti riske atarak SpaceX ve Tesla’yı 2008’in son gününde iflastan kurtarmasının tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Pretoria’dan Kanada ve Pensilvanya’ya İlk İlkeler',
        content:
          '28 Haziran 1971’de Güney Afrika’nın Pretoria kentinde doğan Elon Reeve Musk, çocukluğunda günde saatlerce bilim kurgu ve mühendislik kitapları okudu. Henüz 12 yaşındayken kendi yazdığı Blastar adlı uzay oyununu bir bilgisayar dergisine 500 dolara sattı. 17 yaşında Kanada’ya göç ederek çiftlik ve kazan dairesi temizliği gibi ağır işlerde çalıştı; Queen’s Üniversitesi’nin ardından bursla Pensilvanya Üniversitesi’ne geçerek hem fizik hem de Wharton İşletme Okulu’ndan ekonomi diploması aldı. Stanford’daki doktora programına girdikten iki gün sonra internet devrimine katılmak için ayrıldı.',
      },
      {
        heading: 'Zip2, X.com ve PayPal Çıkışı',
        content:
          '1995’te kardeşi Kimbal ile 28 bin dolarlık sermayeyle çevrimiçi şehir rehberi Zip2’yu kurdu; ofis kiralayıp kanepede uyuyarak kod yazdı. 1999’da Compaq şirketi 307 milyon dolara satın alınca Musk payına düşen parayla çevrimiçi bankacılık girişimi X.com’u kurdu. Confinity ile birleşerek PayPal adını alan şirket 2002’de eBay tarafından 1,5 milyar dolara satın alındığında Musk, elindeki tüm sermayeyi çoğu uzmanın imkansız dediği iki alana yatırdı: özel uzay roketleri ve elektrikli otomobiller.',
      },
      {
        heading: '2008 Kâbusu: Üç Roket Kazası ve Son Şans',
        content:
          '2002’de kurduğu SpaceX’in ilk üç Falcon 1 roket fırlatması 2006–2008 arasında art arda başarısız oldu. Aynı dönemde liderliğini üstlendiği Tesla’da üretim gecikmeleri ve 2008 küresel finans krizi nakitleri tamamen tüketti. Musk’ın yalnızca tek bir fırlatmalık parası kalmıştı. Eylül 2008’de dördüncü Falcon 1 fırlatması kusursuz biçimde yörüngeye ulaştı ve NASA’dan 1,6 milyar dolarlık kargo sözleşmesi geldi. Noel’den hemen önce son anda kapanan yatırım turuyla Tesla da iflastan kıl payı kurtuldu.',
      },
      {
        heading: 'Yeniden Kullanılabilir Roketler ve Elektrikli Dönüşüm',
        content:
          'SpaceX, 2015’te Falcon 9 roketini dikey olarak dünyaya geri indirerek uzay taşımacılığının ekonomisini kalıcı olarak değiştirdi ve Starlink uydu ağıyla küresel internet altyapısı kurdu. Tesla ise Model S, Model 3 ve dev batarya fabrikalarıyla geleneksel otomotiv devlerini elektrikli araç yatırımlarına yöneltti. Musk’ın karmaşık maliyetleri fizik kanunlarına kadar parçalayarak yeniden kurguladığı “İlk İlkeler Düşüncesi” (First Principles) modern mühendislik stratejisinin temel kavramlarından biri oldu.',
      },
    ],
    turningPoint:
      'Üç başarısız denemenin ardından kalan son bütçeyle Eylül 2008’de dördüncü Falcon 1 roketini başarıyla yörüngeye oturtması.',
    setbackOvercome:
      '2008’de hem SpaceX’in üç roketinin art arda patlaması hem de Tesla’nın nakit kriziyle eş zamanlı iflasın eşiğine gelmesi.',
    careerTimeline: [
      { year: '1995–1999', title: 'Zip2 Kuruluşu ve Satışı', detail: 'Kardeşiyle ofiste uyuyarak geliştirdiği yazılımı 307 milyon dolara sattı.' },
      { year: '2002', title: 'PayPal Çıkışı ve SpaceX', detail: 'PayPal satışından elde ettiği sermayeyle özel uzay şirketi SpaceX’i kurdu.' },
      { year: '2008', title: 'Falcon 1 Başarısı ve Tesla’nın Kurtuluşu', detail: 'Dördüncü denemede yörüngeye ulaşıp NASA sözleşmesi aldı ve Tesla’yı ayakta tuttu.' },
      { year: '2015–Günümüz', title: 'Geri İnen Roketler ve Model 3', detail: 'Yeniden kullanılabilir roketler ve seri üretim elektrikli araçlarla iki endüstriyi dönüştürdü.' },
    ],
    signatureQuote:
      'Bir şey yeterince önemliyse, ihtimaller aleyhinize olsa bile onu yine de denemelisiniz.',
    cvAndCareerLessons: [
      { title: 'İlk İlkelerle Problem Çöz', detail: 'Mülakat vaka sorularında ezber cevaplar yerine problemi en temel bileşenlerine ayırıp mantıksal çözüm üret.' },
      { title: 'Çok Disiplinli Öğrenme Gücü', detail: 'Fizik, yazılım ve ekonomi gibi farklı alanları bir arada okuyabilmek seni dar kalıpların dışına çıkarır.' },
      { title: 'Yüksek Baskıda Pes Etmemek', detail: 'İlk denemede sonuç alamadığın projelerde hatayı analiz edip hızla yeni iterasyon üret.' },
    ],
    keyTraits: ['İlk İlkeler Düşüncesi', 'Yüksek Risk Toleransı', 'Mühendislik İterasyonu'],
  },
  {
    id: 'henry-ford',
    accessionNo: '13',
    name: 'Henry Ford',
    monogram: 'HF',
    role: 'Kurucu',
    company: 'Ford Motor Company',
    sector: 'e-ticaret-otomotiv',
    sectorLabel: 'E-Ticaret, Sanayi ve Otomotiv',
    country: 'ABD',
    era: '1863–1947',
    birthInfo: '30 Temmuz 1863, Greenfield Township, Michigan, ABD',
    education: 'Tek odalı köy okulu · Detroit’te makine atölyesi çıraklığı ve işletme kursu',
    readTimeMinutes: 5,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: 'İki iflasın ardından hareketli montaj hattıyla otomobili lüksten halkın aracına dönüştüren sanayici',
    netImpactStat: 'Seri üretim, 5 dolarlık günlük ücret ve 5 günlük çalışma haftasıyla modern sanayi ekonomisini şekillendiren öncü',
    shortSummary:
      'Çiftlikte cep saatlerini söküp tamir eden bir çocuğun, iki başarısız otomobil şirketinin ardından 40 yaşında Ford Motor Company’yi kurarak Model T ve montaj hattıyla dünyayı tekerleğe kavuşturmasının biyografisi.',
    biographyChapters: [
      {
        heading: 'Michigan Çiftliğinden Saat Tamirciliğine ve Edison’a',
        content:
          '30 Temmuz 1863’te Michigan’da İrlanda göçmeni bir çiftçi ailesinin çocuğu olarak doğdu. Tarla işlerinden hiç hoşlanmayan Henry, 12 yaşında babasının hediye ettiği cep saatini kendi yaptığı aletlerle söküp tekrar topladı ve kısa sürede çevredeki komşuların saatlerini tamir eden genç usta oldu. 16 yaşında çiftliği terk edip Detroit’te makinist çırağı olarak çalıştı. 1891’de Edison Illuminating Company’de mühendis oldu ve boş zamanlarında evinin arkasındaki kulübede 1896’da ilk benzinli aracı Quadricycle’ı üretti.',
      },
      {
        heading: 'İki Başarısız Şirket ve 40 Yaşında Yeni Başlangıç',
        content:
          'Ford’un başarı yolu hiç düz değildi. 1899’da kurduğu Detroit Automobile Company üretim kalitesi ve maliyet sorunları yüzünden 1901’de kapandı. Aynı yıl kurduğu Henry Ford Company’de ise yatırımcılarla anlaşamayıp 1902’de ayrılmak zorunda kaldı (bu şirket sonradan Cadillac adını aldı). Pes etmeden yarış otomobilleri geliştirerek teknik güvenilirliğini kanıtladı ve 16 Haziran 1903’te, 40 yaşındayken 28 bin dolarlık sermayeyle Ford Motor Company’yi kurdu.',
      },
      {
        heading: 'Model T ve Hareketli Montaj Hattı Devrimi',
        content:
          '1908’de tanıttığı Model T, sade, dayanıklı, tamiri kolay ve sıradan ailelerin alabileceği bir otomobil olarak tasarlandı. Talebe yetişebilmek için 1913’te Highland Park fabrikasında tarihin ilk büyük ölçekli hareketli montaj hattını devreye aldı. Bir otomobilin şasi montaj süresi 12 saatten 93 dakikaya düştü; üretim maliyetleri keskin biçimde azaldıkça Ford, Model T’nin fiyatını 850 dolardan 300 doların altına çekerek 15 milyondan fazla satışa ulaştı.',
      },
      {
        heading: '5 Dolarlık Ücret Devrimi ve Modern Çalışma Düzeni',
        content:
          '1914’te iş dünyasını şaşkına çeviren bir kararla fabrika işçilerinin günlük ücretini iki katından fazla artırarak 5 dolara çıkardı ve çalışma gününü 9 saatten 8 saate indirdi; 1926’da ise haftada 5 gün çalışma düzenini yaygınlaştırdı. Amacı yalnızca işçi devir hızını düşürmek değil, kendi işçilerinin ürettikleri otomobilleri satın alabilecek bir orta sınıf oluşturmaktı. Henry Ford, modern seri üretim ve verimlilik mühendisliğinin temel kurucusu olarak tarihe geçti.',
      },
    ],
    turningPoint:
      '1913’te hareketli montaj hattını kurarak otomobil üretim süresini 12 saatten 93 dakikaya indirmesi ve ürünü geniş halk kitlelerinin alabileceği fiyata çekmesi.',
    setbackOvercome:
      '40 yaşına gelmeden önce kurduğu iki otomobil şirketinin kapanması ve ayrılmasıyla yaşadığı art arda girişim başarısızlıkları.',
    careerTimeline: [
      { year: '1896', title: 'İlk Araç: Quadricycle', detail: 'Edison şirketinde mühendis olarak çalışırken geceleri kendi ilk motorlu aracını üretti.' },
      { year: '1899–1902', title: 'İki Şirket Başarısızlığı', detail: 'İlk iki otomobil girişiminden çekilmek zorunda kaldı ancak üretim dersleri çıkardı.' },
      { year: '1903', title: 'Ford Motor Company’nin Kuruluşu', detail: '40 yaşında üçüncü denemesinde Ford Motor Company’yi kurdu.' },
      { year: '1908–1913', title: 'Model T ve Hareketli Montaj Hattı', detail: 'Üretim süresini 8 kat hızlandırarak seri üretim çağını başlattı.' },
      { year: '1914', title: '5 Dolarlık Ücret ve 8 Saatlik İş Günü', detail: 'İşçi verimliliğini ve orta sınıf tüketim gücünü artıran ücret reformunu uyguladı.' },
    ],
    signatureQuote:
      'Başarısızlık, yalnızca aynı işe daha akıllıca yeniden başlama fırsatıdır.',
    cvAndCareerLessons: [
      { title: 'Geç Başlamak Engel Değildir', detail: 'Ford en büyük şirketini 40 yaşında ve iki başarısızlıktan sonra kurdu; kariyer bir sprint değil maratondur.' },
      { title: 'Süreç Verimliliğini Ölçerek Göster', detail: 'Bir işin süresini veya hata oranını düşürdüğün her iyileştirme CV’nde en güçlü başarı maddesidir.' },
      { title: 'Uygulamalı Merak Diplomanın Önüne Geçer', detail: 'Kendi elinle kurduğun, söktüğün veya geliştirdiğin somut projeler pratik yetkinliğini doğrudan kanıtlar.' },
    ],
    keyTraits: ['Süreç Mühendisliği', 'Ölçek Ekonomisi', 'Sarsılmaz Sebat'],
  },
  {
    id: 'kiichiro-toyoda',
    accessionNo: '14',
    name: 'Kiichiro Toyoda',
    monogram: 'KT',
    role: 'Kurucu',
    company: 'Toyota Motor Corporation',
    sector: 'e-ticaret-otomotiv',
    sectorLabel: 'E-Ticaret, Sanayi ve Otomotiv',
    country: 'Japonya',
    era: '1894–1952',
    birthInfo: '11 Haziran 1894, Shizuoka, Japonya',
    education: 'Tokyo İmparatorluk Üniversitesi (Makine Mühendisliği, 1920)',
    readTimeMinutes: 5,
    accentHex: '#7F1D1D',
    plateTheme: 'burgundy',
    headline: 'Dokuma tezgahı patentinin geliriyle “Tam Zamanında” üretim felsefesini ve Toyota’yı kuran mühendis',
    netImpactStat: 'Dünya endüstrisinin referans aldığı Toyota Üretim Sistemi ve yalın üretim (Lean) kültürünün temel mimarı',
    shortSummary:
      'Otomatik dokuma tezgahı mucidi babasının mirasını otomobil sanayisine taşıyarak sıfırdan yerli motor geliştiren ve “Just-in-Time” (Tam Zamanında) üretim sistemini doğuran Kiichiro Toyoda’nın biyografisi.',
    biographyChapters: [
      {
        heading: 'Babasının Dokuma Atölyesi ve Tokyo Üniversitesi',
        content:
          '11 Haziran 1894’te Japonya’nın mucit sanayicisi Sakichi Toyoda’nın oğlu olarak doğdu. Babası, iplik koptuğunda kendi kendine durarak hatalı üretimi önleyen otomatik dokuma tezgahını icat etmişti (bu “otonomasyon / Jidoka” ilkesi sonradan Toyota kalite felsefesinin temel direği oldu). Kiichiro, Tokyo İmparatorluk Üniversitesi Makine Mühendisliği bölümünü bitirdikten sonra 1929’da Avrupa ve ABD’ye seyahat ederek batı otomobil fabrikalarını inceledi ve Japonya’nın geleceğinin kendi yerli otomobil sanayisinde olduğuna ikna oldu.',
      },
      {
        heading: 'Tekstil Patentinin Sermayesiyle Otomobile Cesur Geçiş',
        content:
          'Babasının meşhur otomatik dokuma tezgahı patent haklarını İngiliz Platt Brothers şirketine satmasından elde edilen 100 bin sterlinlik gelir, babasının vasiyetiyle Kiichiro’nun otomobil araştırmalarına aktarıldı. 1933’te dokuma şirketinin köşesinde gizli bir otomobil bölümü kurdu. O dönemde Japonya’da neredeyse tüm araçlar Amerikan markalarının montajıydı ve şirketteki yaşlı yöneticiler bu girişimin iflasla sonuçlanacağını savunuyordu. Kiichiro, ABD motorlarını söküp metalurji ve döküm teknolojilerini sıfırdan öğrenerek 1935’te ilk prototip A1 otomobilini üretti.',
      },
      {
        heading: 'Toyota’nın Kuruluşu ve “Tam Zamanında” (Just-in-Time) İcadı',
        content:
          '1937’de Toyota Motor Co. resmen kuruldu. Japonya’da ham madde kıtlığı ve sermaye darlığı olduğu için ABD fabrikalarındaki gibi dev depo stokları tutmak imkansızdı. Kiichiro bu kısıtı deha dolu bir üretim felsefesine çevirdi: her parça tam ihtiyaç duyulan anda, tam ihtiyaç duyulan miktarda üretim hattına gelmeliydi. “Just-in-Time” (Tam Zamanında) adını verdiği bu sistem, sonradan Taiichi Ohno ile birleşerek tüm dünyanın taklit ettiği Yalın Üretim (Lean Manufacturing) ve Kaizen (sürekli iyileştirme) modeline dönüştü.',
      },
      {
        heading: 'Savaş Sonrası Kriz, Sorumluluk Bilinci ve Küresel Miras',
        content:
          'II. Dünya Savaşı sonrası Japonya’daki ağır ekonomik bunalım 1950’de Toyota’yı iflasın eşiğine getirdi. Banka kredisi için zorunlu işten çıkarmalar gündeme geldiğinde, Kiichiro yaşanan acı sürecin tüm ahlaki sorumluluğunu üstlenerek başkanlıktan istifa etti. İki yıl sonra, 1952’de şirkete dönmeye hazırlanırken henüz 57 yaşında hayatını kaybetti. Ancak kurduğu israfsız üretim ve bitmeyen kalite iyileştirme kültürü, Toyota’yı dünyanın en büyük ve en güvenilir otomotiv devlerinden biri yaptı.',
      },
    ],
    turningPoint:
      'Sermaye ve depo kıtlığını avantaja çevirerek her parçanın yalnızca gerektiği anda üretildiği “Tam Zamanında” (Just-in-Time) felsefesini tasarlaması.',
    setbackOvercome:
      'Yönetim kurulunun otomobil yatırımına direnmesi, yerli parça tedarik zincirinin yokluğu ve 1950’deki savaş sonrası ağır likidite krizi.',
    careerTimeline: [
      { year: '1920', title: 'Tokyo Üniversitesi Makine Mühendisliği', detail: 'Mühendislik eğitiminin ardından babasının dokuma fabrikasında üretim sistemlerini modernize etti.' },
      { year: '1933', title: 'Otomobil Araştırma Bölümü', detail: 'Dokuma tezgahı patent geliriyle sıfırdan Japon otomobil motoru geliştirmeye başladı.' },
      { year: '1937', title: 'Toyota Motor Co. Kuruluşu', detail: 'Bağımsız otomobil şirketini kurup “Tam Zamanında” üretim sisteminin temellerini attı.' },
      { year: '1950', title: 'Kriz Sorumluluğu ve Kalıcı Kültür', detail: 'Savaş sonrası krizde sorumluluk alarak ayrıldı; kurduğu yalın sistem Toyota’yı dünya lideri yaptı.' },
    ],
    signatureQuote:
      'Büyük bir hedefe ulaşmak için önce kendi ellerinizi yağa bulayıp sahada denemeniz gerekir.',
    cvAndCareerLessons: [
      { title: 'Kısıtları Yaratıcı Sisteme Dönüştür', detail: 'Az kaynakla yüksek verimlilik üreten (yalın) çözümler kurabilmek iş dünyasının en aranan mühendislik ve yönetim becerisidir.' },
      { title: 'Kaizen: Her Gün %1 Daha İyi', detail: 'Kariyer gelişiminde büyük sıçramalar beklemek yerine her hafta CV’ne ve becerilerine küçük ama istikrarlı katkılar ekle.' },
      { title: 'Sorumluluk Sahipliği Liderliktir', detail: 'Zor anlarda bahane üretmek yerine sorumluluk almak, kurumsal güvenin en yüksek göstergesidir.' },
    ],
    keyTraits: ['Yalın Üretim (Lean)', 'Sürekli İyileştirme', 'Saha Mühendisliği'],
  },
  {
    id: 'ingvar-kamprad',
    accessionNo: '15',
    name: 'Ingvar Kamprad',
    monogram: 'IK',
    role: 'Kurucu',
    company: 'IKEA',
    sector: 'e-ticaret-otomotiv',
    sectorLabel: 'E-Ticaret, Sanayi ve Otomotiv',
    country: 'İsveç',
    era: '1926–2018',
    birthInfo: '30 Mart 1926, Pjätteryd, Småland, İsveç',
    education: 'Gothenburg Ticaret Lisesi (Disleksiye rağmen uygulamalı ticaret eğitimi)',
    readTimeMinutes: 5,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: 'Bisikletle kibrit satarak başlayıp demonte mobilyayla ev yaşamını demokratikleştiren girişimci',
    netImpactStat: '60’tan fazla ülkede yüzlerce mağazayla iyi tasarlanmış mobilyayı herkes için erişilebilir kılan IKEA’nın kurucusu',
    shortSummary:
      'İsveç’in taşlı ve yoksul Småland bölgesinde beş yaşında kibrit satmaya başlayan, disleksi nedeniyle ürünlere kod yerine İskandinav isimleri veren ve düz paket (flat-pack) devrimini başlatan Ingvar Kamprad’ın biyografisi.',
    biographyChapters: [
      {
        heading: 'Småland’da Tutumluluk ve Beş Yaşında Ticaret',
        content:
          '30 Mart 1926’da İsveç’in güneyindeki taşlık ve tarıma elverişsiz Småland bölgesinde doğan Ingvar Kamprad, bölgenin tutumluluk ve yaratıcılık kültürüyle büyüdü. Henüz beş yaşındayken Stockholm’den toptan kibrit alıp bisikletiyle komşulara tek tek satmaya başladı; ardından çiçek tohumu, yılbaşı kartı, kalem ve balık satarak kâr marjını öğrendi. Disleksi nedeniyle okulda zorlansa da derslerindeki başarısı üzerine babasının verdiği küçük nakit ödülle 1943’te, henüz 17 yaşındayken IKEA’yı kurdu (adını kendi baş harfleri I.K., çiftliği Elmtaryd ve köyü Agunnaryd’den aldı).',
      },
      {
        heading: 'Rakiplerin Boykotu ve Polonya’ya Açılım',
        content:
          '1948’de yerel marangozlarla anlaşarak kataloğuna ucuz mobilyalar ekledi. 1953’te müşterilerin sipariş vermeden önce ürünlere dokunabilmesi için Älmhult’ta ilk teşhir salonunu açtı. Fiyatları o kadar rekabetçiydi ki geleneksel İsveç mobilya satıcıları tedarikçilere baskı yapıp IKEA’yı boykot ettirdi ve İsveçli üreticiler IKEA’ya mal vermeyi kesti. Kamprad pes etmek yerine 1961’de Polonya’daki fabrikalarla anlaştı; bu zorunlu hamle maliyetleri daha da düşürerek IKEA’nın uluslararası tedarik zincirini doğurdu.',
      },
      {
        heading: 'Araba Bagajına Sığmayan Masa ve Düz Paket (Flat-Pack) Devrimi',
        content:
          '1956’da IKEA tasarımcısı Gillis Lundgren, LÖVET sehpasını fotoğraf çekimi için arabasının bagajına sığdıramayınca ayaklarını söküp düz şekilde yerleştirdi. Kamprad bu anın önemini hemen kavradı: mobilyayı monte edilmemiş düz kutularda satmak nakliye, depolama ve hasar maliyetlerini dramatik biçimde düşürüyordu. Müşteri kurulumu kendisi üstlenerek fiyat avantajından pay aldı. Ayrıca disleksi yüzünden uzun stok numaralarını ezberleyemediği için her ürüne İsveç ve İskandinav şehir, nehir ve insan adları verme geleneğini başlattı.',
      },
      {
        heading: 'Küresel Ev Kültürü ve Alçakgönüllü Liderlik',
        content:
          'Mağazaların içine ailelerin saatlerce vakit geçirebilmesi için uygun fiyatlı restoranlar ekledi (“aç mideyle iş yapılmaz”). Dünyanın en zengin iş insanları arasına girdiğinde bile yıllarca eski bir Volvo kullandı, ekonomi sınıfında uçtu ve israftan kaçınmayı şirket kültürü haline getirdi. 2018’de 91 yaşında hayatını kaybettiğinde, iyi tasarımın yalnızca zenginlerin ayrıcalığı olmadığını tüm dünyaya kanıtlamış bir sistem bıraktı.',
      },
    ],
    turningPoint:
      'İsveçli tedarikçilerin boykotunu Polonya üretimiyle aşması ve 1956’da düz paket (flat-pack) demonte mobilya modelini tüm işin merkezine koyması.',
    setbackOvercome:
      'Ağır disleksi, rakiplerin organize tedarikçi boykotu ve ilk yıllarda nakliye sırasında mobilyaların sürekli kırılması.',
    careerTimeline: [
      { year: '1943', title: '17 Yaşında IKEA’nın Kuruluşu', detail: 'Babasının verdiği küçük ödülle posta yoluyla satış yapan IKEA’yı kurdu.' },
      { year: '1956', title: 'Düz Paket (Flat-Pack) İcadı', detail: 'Demonte paketleme ile lojistik ve maliyet kurallarını kökten değiştirdi.' },
      { year: '1961', title: 'Boykotu Aşan Polonya Tedariki', detail: 'Yerel boykot üzerine uluslararası üretime geçerek maliyet liderliğini pekiştirdi.' },
      { year: '1973–Günümüz', title: 'Küresel Mağaza Ağı', detail: 'İsviçre ve Almanya ile başlayan dış açılımı 60’tan fazla ülkeye yaydı.' },
    ],
    signatureQuote:
      'Maliyetsiz tasarım yapmak kolaydır; gerçek tasarım, hem güzel hem de sıradan insanın bütçesine uygun olanı üretmektir.',
    cvAndCareerLessons: [
      { title: 'Zayıflığını Özgün Bir Sisteme Çevir', detail: 'Kamprad disleksisini ikonik ürün isimlendirme markasına dönüştürdü; farklı çalışma biçimlerin yaratıcı avantajın olabilir.' },
      { title: 'Engel Çıktığında Alternatif Tedarik ve Yol Bul', detail: 'Bir kapı kapandığında (boykot gibi) coğrafyanı veya yöntemini genişletmek beklenmedik avantajlar doğurur.' },
      { title: 'İsraftan Kaçın, Değer Odaklı Ol', detail: 'Gereksiz karmaşıklığı atıp sade, ekonomik ve erişilebilir çözümler sunmak her sektörde kazandırır.' },
    ],
    keyTraits: ['Maliyet İnovasyonu', 'Erişilebilir Tasarım', 'Tutumlu Liderlik'],
  },
  {
    id: 'jack-ma',
    accessionNo: '16',
    name: 'Jack Ma',
    monogram: 'JM',
    role: 'Kurucu Ortak ve Eski Başkan',
    company: 'Alibaba Group',
    sector: 'e-ticaret-otomotiv',
    sectorLabel: 'E-Ticaret, Sanayi ve Otomotiv',
    country: 'Çin',
    era: '1964–Günümüz',
    birthInfo: '10 Eylül 1964, Hangzhou, Zhejiang, Çin',
    education: 'Hangzhou Öğretmen Koleji — şimdiki Hangzhou Normal Üniversitesi (İngilizce Lisans, 1988)',
    readTimeMinutes: 5,
    accentHex: '#78350F',
    plateTheme: 'bronze',
    headline: 'KFC’den, Harvard’dan ve 30’dan fazla işten reddedilip Çin’in dijital ticaret devini kuran öğretmen',
    netImpactStat: 'Milyonlarca küçük işletmeyi küresel ticarete bağlayan Alibaba, Taobao ve Alipay ekosisteminin kurucusu',
    shortSummary:
      'İngilizce öğrenmek için dokuz yıl boyunca her sabah bisikletle turist oteline giden, 30’dan fazla iş başvurusundan reddedilen bir İngilizce öğretmeninin 18 kişiyle evinde Alibaba’yı kurmasının tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Hangzhou’da Turist Rehberliği ve Retlerle Dolu Gençlik',
        content:
          '10 Eylül 1964’te Çin’in Hangzhou kentinde geleneksel sahne sanatçısı bir ailenin oğlu olarak doğan Ma Yun (Jack Ma), 12 yaşında İngilizce öğrenmeye karar verdi. Dokuz yıl boyunca her sabah güneş doğmadan bisikletiyle Hangzhou Oteli’ne gidip yabancı turistlere ücretsiz rehberlik yaptı ve karşılığında İngilizce pratik etti. Üniversite giriş sınavında matematikten iki kez kaldıktan sonra üçüncü denemede Hangzhou Öğretmen Koleji’ne girdi. Mezuniyet sonrası başvurduğu 30’dan fazla işten reddedildi; KFC’nin şehirdeki şubesine başvuran 24 kişiden 23’ü kabul edildi, yalnızca Jack Ma reddedildi. Harvard’a yaptığı 10 başvuru da olumsuz sonuçlandı.',
      },
      {
        heading: '1995 ABD Seyahati ve İnternette “Çin” Kelimesini Aramak',
        content:
          'Aylık 12 dolar maaşla üniversitede İngilizce öğretmenliği yaptıktan sonra küçük bir çeviri ajansı kurdu. 1995’te çevirmen olarak gittiği ABD’de ilk kez internetle tanıştı. Arama motoruna “bira” ve “Çin” yazdığında Çin’e dair neredeyse hiçbir ticari sonuç çıkmadığını gördü. Arkadaşıyla birkaç saat içinde Çinli şirketler için ilk temel web sayfasını hazırladı ve saatler içinde dünyanın farklı yerlerinden e-postalar gelince internetin Çin’in küçük işletmelerini dünyaya açabileceğini fark etti.',
      },
      {
        heading: 'Apartman Dairesinde 18 Kurucu ve eBay’e Karşı Taobao',
        content:
          'İlk iki internet girişiminin başarısız olmasının ardından 1999’da 17 arkadaşını Hangzhou’daki küçük dairesinde toplayıp 60 bin dolarlık birikimle Alibaba’yı kurdu. İlk üç yıl neredeyse hiç gelir elde edemediler. 2003’te küresel dev eBay Çin pazarına girdiğinde, Jack Ma ücretsiz ilan modeli ve alıcı-satıcı arasında emanet güvencesi sağlayan Alipay ödeme sistemiyle Taobao’yu başlattı. Güven sorununu çözen Alipay sayesinde Taobao, Çin e-ticaret pazarında eBay’i geride bıraktı.',
      },
      {
        heading: 'Tarihi Halka Arz ve Öğretmenlik Felsefesi',
        content:
          '2014 yılında Alibaba, New York Borsası’nda 25 milyar dolarla o güne kadar tarihin en büyük halka arzını gerçekleştirdi. Tek satır kod yazmayı bilmeyen Jack Ma, liderliğini her zaman bir “öğretmen” gibi tanımladı: kendisinden daha zeki insanları bir araya getirip ortak bir misyon etrafında kenetlemek. 2019’da yönetim kurulu başkanlığını devredip eğitim ve kırsal öğretmen destek vakıflarına odaklandı.',
      },
    ],
    turningPoint:
      '1999’da dairesinde 18 kişiyle Alibaba’yı kurması ve 2003’te Çin’deki çevrimiçi güven sorununu emanet ödeme sistemi Alipay ile çözmesi.',
    setbackOvercome:
      'Üniversite sınavında iki kez başarısız olması, 30’dan fazla iş başvurusundan ve KFC’den reddedilmesi, Harvard’dan 10 kez ret alması.',
    careerTimeline: [
      { year: '1988', title: 'İngilizce Öğretmenliği ve Ret Yılları', detail: '30’u aşkın iş reddinin ardından üniversitede İngilizce öğretmenliği yapmaya başladı.' },
      { year: '1995', title: 'İnternetle İlk Tanışma', detail: 'ABD ziyaretinde internetin Çin’in KOBİ’leri için yaratacağı küresel potansiyeli gördü.' },
      { year: '1999', title: 'Alibaba’nın Kuruluşu', detail: 'Hangzhou’daki dairesinde 17 arkadaşıyla B2B ticaret platformu Alibaba’yı kurdu.' },
      { year: '2003', title: 'Taobao ve Alipay', detail: 'Emanet ödeme güvencesiyle Çin’de e-ticaret güven devrimini başlattı.' },
      { year: '2014', title: '25 Milyar Dolarlık Tarihi Halka Arz', detail: 'New York Borsası’nda o dönemin en büyük halka arzına imza attı.' },
    ],
    signatureQuote:
      'Bugün zor, yarın daha da zor olacak; ama yarından sonraki gün güneş doğacak.',
    cvAndCareerLessons: [
      { title: 'Retler Değerini Değil Yönünü Belirler', detail: '30’dan fazla işten reddedilmek son değil; her reddin ardından İngilizce, iletişim ve ağ becerini güçlendir.' },
      { title: 'Yabancı Dil Küresel Kapıları Açar', detail: 'Jack Ma’nın turistlere rehberlik ederek öğrendiği İngilizce, ABD’ye gidip interneti keşfetmesini sağladı.' },
      { title: 'Teknik Olmasan da Ekip Kurabilirsin', detail: 'İletişim, problem tespiti ve insanları ortak hedefte birleştirme gücü en az kodlama kadar değerlidir.' },
    ],
    keyTraits: ['Reddedilmeye Dayanıklılık', 'Ekip Birleştiricilik', 'Güven Mimarisi'],
  },
  {
    id: 'soichiro-honda',
    accessionNo: '17',
    name: 'Soichiro Honda',
    monogram: 'SH',
    role: 'Kurucu',
    company: 'Honda Motor Co.',
    sector: 'e-ticaret-otomotiv',
    sectorLabel: 'E-Ticaret, Sanayi ve Otomotiv',
    country: 'Japonya',
    era: '1906–1991',
    birthInfo: '17 Kasım 1906, Tenryū, Shizuoka, Japonya',
    education: 'Resmi üniversite diploması yok · Tokyo oto tamirhanesi çıraklığı ve metalurji dersleri',
    readTimeMinutes: 5,
    accentHex: '#7F1D1D',
    plateTheme: 'charcoal',
    headline: 'Üniversite diploması olmadan savaş, deprem ve iflasların içinden küresel motor devini yaratan mucit',
    netImpactStat: 'Dünyanın en büyük motosiklet ve içten yanmalı motor üreticisi Honda’nın kurucusu ve efsanevi baş mühendisi',
    shortSummary:
      'Demirci babanın yanında büyüyen, Toyota’nın piston sözleşmesinden ilk seferde elenen, fabrikası hem bombardımanda hem depremde yıkılan Soichiro Honda’nın bisikletlere küçük motor takarak dünya markası kurmasının biyografisi.',
    biographyChapters: [
      {
        heading: 'Demirci Ocağı, Tokyo Çıraklığı ve İlk Motor Tutkusu',
        content:
          '17 Kasım 1906’da Japonya’da demirci ve bisiklet tamircisi bir babanın oğlu olarak yoksulluk içinde doğdu. 15 yaşında resmi lise eğitimi olmadan Tokyo’ya giderek Art Shokai tamirhanesinde çıraklığa başladı; ilk aylarda patronun çocuğuna bakıp yerleri süpürdü ama geceleri motor parçalarını inceleyerek ustalaştı. 22 yaşında kendi tamirhanesini açtı ve 1937’de piston segmanı üretmek için Tokai Seiki şirketini kurdu.',
      },
      {
        heading: 'Toyota Reddi, Metalurji Eğitimi ve İki Büyük Yıkım',
        content:
          'Honda ilk piston segmanlarını Toyota’ya sunduğunda 50 numuneden yalnızca 3’ü kalite testini geçebildi ve sözleşme reddedildi. Gurur yapmak yerine iki yıl boyunca gece gündüz üniversitede yarı zamanlı metalurji derslerine girip döküm kimyasını öğrendi ve sonunda Toyota’nın tedarikçisi oldu. Ancak II. Dünya Savaşı sırasında fabrikası bombardımanla ağır hasar aldı; 1945 Mikawa Depremi ise ayakta kalan tesisini tamamen yıktı. Honda, kalan hurda makineleri Toyota’ya satıp bir yıl boyunca yeniden toparlanmak için düşündü.',
      },
      {
        heading: 'Bisikletlere Takılan Küçük Motorlar ve Honda’nın Doğuşu',
        content:
          'Savaş sonrası Japonya’da yakıt kıtlığı ve ulaşım çöküşü yaşanıyordu. Honda, ordudan kalan küçük jeneratör motorlarını sıradan bisikletlere takarak pratik bir motorlu bisiklet üretti; talep patlayınca kendi motorunu tasarlayıp 1948’de Honda Motor Company’yi kurdu. Finans ve satış ustası Takeo Fujisawa ile ortaklığı mükemmel bir ikili yarattı: Honda tüm enerjisini kusursuz motor mühendisliğine, Fujisawa ise büyüme ve finansmana verdi. 1958’de çıkardıkları Super Cub motosikleti tarihin en çok satan motorlu aracı oldu.',
      },
      {
        heading: 'Otomobil ve Formula 1 Zaferi',
        content:
          'Japonya hükümeti yeni otomobil üreticilerine soğuk bakarken Honda, 1960’larda hem otomobil üretimine girdi hem de dünyanın en zorlu mühendislik arenası Formula 1’e katılıp 1965’te yarış kazandı. 1970’lerin çevre krizi sırasında geliştirdiği CVCC motoruyla ABD’nin en sert emisyon standartlarını katalitik konvertörsüz geçen ilk üretici oldu ve Civic modeliyle küresel devler arasına yerleşti. 1991’de vefat ettiğinde “başarısızlığın yüzde 99’unu kucaklayan” mühendislik kültürüyle tarihe geçti.',
      },
    ],
    turningPoint:
      'Savaş sonrası ulaşım krizinde bisikletlere küçük motor takıp 1948’de Honda’yı kurması ve finans dehası Takeo Fujisawa ile güçlerini birleştirmesi.',
    setbackOvercome:
      'Toyota kalite testinden kalması, fabrikasının savaşta bombalanıp ardından 1945 depreminde tamamen yıkılması.',
    careerTimeline: [
      { year: '1922', title: 'Tokyo’da Tamirhane Çıraklığı', detail: '15 yaşında diploma olmadan motor mekaniğini sahada öğrenmeye başladı.' },
      { year: '1937–1945', title: 'Piston Segmanı, Ret ve Yıkım', detail: 'Metalurji öğrenip Toyota tedarikçisi oldu ancak savaş ve deprem tesislerini yıktı.' },
      { year: '1948', title: 'Honda Motor Co. Kuruluşu', detail: 'Ekonomik motorlu bisikletlerden yola çıkarak küresel motor şirketini kurdu.' },
      { year: '1958–1972', title: 'Super Cub ve Civic Devrimi', detail: 'Tarihin en çok satan motosikletini ve temiz emisyonlu Civic otomobilini üretti.' },
    ],
    signatureQuote:
      'Başarı, yüzde 99 başarısızlıktır; başarısızlık olmadan gerçek yenilik doğmaz.',
    cvAndCareerLessons: [
      { title: 'Eksik Bilgiyi Gurur Yapmadan Tamamla', detail: 'Honda testten kalınca hemen metalurji öğrendi; mülakatta eksik görülen tekniği hızla öğrenip geri dön.' },
      { title: 'Tamamlayıcı Ortaklarla Çalış', detail: 'Teknik gücünü iletişim veya strateji gücü yüksek ekip arkadaşlarıyla birleştirmek projeleri ölçekler.' },
      { title: 'Diploma Eksikliği Öğrenmeye Engel Değildir', detail: 'Ürettiğin çalışan prototipler ve somut çıktılar her zaman kağıt üzerindeki unvanlardan güçlü konuşur.' },
    ],
    keyTraits: ['Mucit Mühendislik', 'Yıkımdan Doğuş', 'Tamamlayıcı Ortaklık'],
  },
  {
    id: 'warren-buffett',
    accessionNo: '18',
    name: 'Warren Buffett',
    monogram: 'WB',
    role: 'Yönetim Kurulu Başkanı ve CEO',
    company: 'Berkshire Hathaway',
    sector: 'finans-yatirim',
    sectorLabel: 'Finans, Yatırım ve Yönetim',
    country: 'ABD',
    era: '1930–Günümüz',
    birthInfo: '30 Ağustos 1930, Omaha, Nebraska, ABD',
    education: 'Nebraska Üniversitesi (İşletme Lisans, 1950) · Columbia İşletme Okulu (Ekonomi Yüksek Lisans, 1951)',
    readTimeMinutes: 6,
    accentHex: '#78350F',
    plateTheme: 'bronze',
    headline: 'Günde 500 sayfa okuyarak bileşik büyümenin kitabını yazan “Omaha Kâhini”',
    netImpactStat: '60 yılı aşkın kesintisiz değer yatırımı disipliniyle Berkshire Hathaway’i küresel yatırım ekolüne dönüştüren lider',
    shortSummary:
      '11 yaşında ilk hissesini alan, Harvard’dan reddedilip Columbia’da akıl hocası Benjamin Graham’ı bulan ve Wall Street gürültüsünden uzakta Omaha’da servet inşa eden Warren Buffett’ın tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Omaha’da Gazete Dağıtımı ve 11 Yaşında İlk Yatırım',
        content:
          '30 Ağustos 1930’da Büyük Buhran’ın ortasında Nebraska’nın Omaha kentinde borsa komisyoncusu ve kongre üyesi Howard Buffett’ın oğlu olarak doğdu. Sayılara karşı olağanüstü bir ilgisi vardı; altı yaşında altılı paket Coca-Cola alıp tek tek satarak, ardından Washington Post gazetesi dağıtarak ve berber dükkanlarına tilt makineleri yerleştirerek daha lise bitmeden küçük bir çiftlik alacak kadar tasarruf biriktirdi. 11 yaşında ilk hisse senedini aldı ve sabırsızlıkla erken sattığı için hissenin sonradan fırlamasını izleyerek hayatının ilk büyük sabır dersini öğrendi.',
      },
      {
        heading: 'Harvard Reddi ve Benjamin Graham ile Buluşma',
        content:
          'Nebraska Üniversitesi’nden 19 yaşında mezun olduktan sonra büyük hayallerle başvurduğu Harvard İşletme Okulu’ndan mülakatta reddedildi. Bu reddediliş, hayatının en büyük şansına dönüştü: “Akıllı Yatırımcı” kitabının yazarı ve değer yatırımının kurucusu Benjamin Graham’ın ders verdiği Columbia İşletme Okulu’na başvurdu ve kabul edildi. Graham’dan tek bir cümleyle tüm kariyerini şekillendiren prensibi öğrendi: hisse senedi ekranda yanıp sönen bir kod değil, gerçek bir işletmenin küçük bir ortaklığıdır.',
      },
      {
        heading: 'Berkshire Hathaway ve Charlie Munger Ortaklığı',
        content:
          '1956’da Omaha’ya dönüp kendi yatırım ortaklığını kurdu ve Wall Street’in günlük paniğinden uzak durdu. 1959’da hayat boyu ortağı olacak Charlie Munger ile tanıştı; Munger ona yalnızca “ucuz ama sıradan şirketler” yerine “makul fiyata harika şirketler” almayı öğretti. 1965’te zor durumdaki tekstil şirketi Berkshire Hathaway’in kontrolünü devraldı ve şirketi sigorta (GEICO), demiryolu (BNSF), enerji, Coca-Cola, American Express ve Apple gibi güçlü rekabet hendeklerine sahip şirketlerin toplandığı dev bir holdinge dönüştürdü.',
      },
      {
        heading: 'Günde 500 Sayfa Okuma, İtibar ve Hayırseverlik',
        content:
          'Buffett çalışma gününün yaklaşık yüzde 80’ini yıllık mali raporlar, gazeteler ve kitaplar okuyarak geçirir; bilginin de tıpkı bileşik faiz gibi zamanla katlanarak büyüdüğünü savunur. 1958’de aldığı aynı mütevazı evde yaşamaya devam eden Buffett, 2006’da servetinin neredeyse tamamını hayır kurumlarına bağışlama taahhüdü vererek Bill Gates ile Giving Pledge hareketini başlattı.',
      },
    ],
    turningPoint:
      'Harvard’dan reddedilip Columbia’da Benjamin Graham’ın öğrencisi olması ve ardından Charlie Munger ile “makul fiyata harika şirket” stratejisine geçmesi.',
    setbackOvercome:
      'Harvard İşletme Okulu reddi, tekstil sektöründeki ilk Berkshire Hathaway yatırımlarının küçülmesi ve 1999 teknoloji balonunda “modası geçti” eleştirileri.',
    careerTimeline: [
      { year: '1941', title: '11 Yaşında İlk Hisse Senedi', detail: 'Erken satmanın maliyetini görerek uzun vadeli sabır ilkesini çocuk yaşta öğrendi.' },
      { year: '1950–1951', title: 'Harvard Reddi ve Columbia’da Graham', detail: 'Değer yatırımının bilimsel temellerini Benjamin Graham’dan öğrendi.' },
      { year: '1965', title: 'Berkshire Hathaway Kontrolü', detail: 'Zor durumdaki tekstil şirketini dünyanın en saygın yatırım holdingine dönüştürdü.' },
      { year: '1988–2016', title: 'Coca-Cola ve Apple Yatırımları', detail: 'Güçlü müşteri sadakatine sahip küresel markalara uzun vadeli ortak oldu.' },
      { year: '2006', title: 'Büyük Hayırseverlik Taahhüdü', detail: 'Servetinin büyük bölümünü toplumsal fayda vakıflarına aktarma kararı aldı.' },
    ],
    signatureQuote:
      'Bir itibar inşa etmek yirmi yıl sürer, onu kaybetmek ise beş dakika. Bunu düşündüğünüzde işleri farklı yaparsınız.',
    cvAndCareerLessons: [
      { title: 'Bilgi Bileşik Büyür: Her Gün Oku', detail: 'Sektör raporları ve teknik makaleleri düzenli okumak mülakatlarda analitik derinliğini anında gösterir.' },
      { title: 'Ret Daha Doğru Mentora Götürebilir', detail: 'İlk hedeflediğin okul veya stajdan ret aldığında B planındaki doğru mentor ve öğrenme ortamını ara.' },
      { title: 'İtibar ve Doğruluk En Güçlü Referanstır', detail: 'CV’nde abartılı değil doğrulanabilir, şeffaf ve gerçek başarılarına yer ver.' },
    ],
    keyTraits: ['Bileşik Öğrenme', 'Analitik Sabır', 'Yüksek İtibar'],
  },
  {
    id: 'indra-nooyi',
    accessionNo: '19',
    name: 'Indra Nooyi',
    monogram: 'IN',
    role: 'Eski CEO ve Yönetim Kurulu Başkanı',
    company: 'PepsiCo',
    sector: 'finans-yatirim',
    sectorLabel: 'Finans, Yatırım ve Yönetim',
    country: 'Hindistan / ABD',
    era: '1955–Günümüz',
    birthInfo: '28 Ekim 1955, Chennai (Madras), Tamil Nadu, Hindistan',
    education: 'Madras Christian College (Fizik, Kimya, Mat.) · IIM Calcutta (MBA) · Yale School of Management (Kamu ve Özel Yönetim YL, 1980)',
    readTimeMinutes: 6,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: 'Gece resepsiyonistliğinden Fortune 500 devinin 12 yıllık sürdürülebilir dönüşüm liderliğine',
    netImpactStat: 'PepsiCo’nun yıllık gelirini 35 milyar dolardan 63,5 milyar dolara taşıyarak “Amaçla Performans” ekolünü kuran lider',
    shortSummary:
      'Chennai’de akşam yemeklerinde liderlik konuşmaları yaparak büyüyen, Yale’de gece vardiyasında resepsiyonistlik yaparak okuyan ve PepsiCo’yu 12 yıl boyunca dönüştüren Indra Nooyi’nin tam biyografisi.',
    biographyChapters: [
      {
        heading: 'Chennai’de Aile Sofrası ve Yale’de Gece Vardiyası',
        content:
          '28 Ekim 1955’te Hindistan’ın Chennai kentinde doğan Indra Krishnamurthy Nooyi, gençliğinde hem okul kriket takımında oynadı hem de kadınlardan oluşan bir rock grubunda gitar çaldı. Annesi her akşam yemekte kızlarından “bir dünya lideri olsaydınız ne yapardınız?” konulu kısa bir konuşma yapmalarını isterdi. Hindistan’da fizik-kimya-matematik lisansı ve IIM Calcutta’da MBA yaptıktan sonra 1978’de Yale Üniversitesi’nden kabul aldı. Ailesinin sınırlı birikimini tüketmemek için gece yarısından sabah beşe kadar öğrenci yurdunda resepsiyonist olarak çalıştı.',
      },
      {
        heading: 'Sari ile Mülakat ve Strateji Danışmanlığı',
        content:
          'Yale’deki ilk iş mülakatı için klasik bir takım elbise alacak parası olmayan Nooyi, bir danışmanının “olduğun gibi git” tavsiyesiyle görüşmeye geleneksel Hint sarisiyle katıldı ve iş teklifini kazandı. Boston Consulting Group’ta (BCG) uluslararası kurumsal strateji projeleri yönetti; ardından Motorola ve ABB’de stratejik dönüşüm rollerini üstlendi. 1994’te hem General Electric hem PepsiCo’dan teklif aldığında, kendi vizyonuna daha fazla alan tanıyan PepsiCo’yu seçti.',
      },
      {
        heading: 'PepsiCo CFO’luğu ve “Amaçla Performans” Devrimi',
        content:
          'PepsiCo’da restoran zincirlerinin (KFC, Pizza Hut, Taco Bell) ayrılması ve Tropicana ile Quaker Oats satın almalarının mimarı olarak 2001’de CFO, 2006’da ise Fortune 500’ün en büyük şirketlerinden birinin ilk göçmen kadın CEO’su oldu. Göreve gelir gelmez şirketin geleceğini tehdit eden obezite ve çevre krizlerini öngörerek “Amaçla Performans” (Performance with Purpose) stratejisini başlattı: daha sağlıklı ürünler geliştirmek, su ve ambalaj tüketimini azaltmak ve çalışan yeteneğine yatırım yapmak.',
      },
      {
        heading: '12 Yıllık Büyüme ve İnsani Liderlik Mirası',
        content:
          'Kısa vadeli kâr baskısı yapan aktivist yatırımcıların yoğun eleştirilerine rağmen uzun vadeli vizyonundan sapmadı. Üst yöneticilerin anne-babalarına bizzat teşekkür mektupları yazmasıyla tanınan insani liderliği, yüksek performansla birleşti. 2018’de görevini devrettiğinde PepsiCo’nun yıllık geliri yüzde 80’den fazla artmış, toplam hissedar getirisi yüzde 160’ı aşmıştı. Bugün Amazon yönetim kurulunda yer alıyor ve küresel liderlik eğitimlerine katkı sunuyor.',
      },
    ],
    turningPoint:
      '2006’da CEO olur olmaz kısa vadeli tepkilere karşı durup “Amaçla Performans” sağlıklı büyüme ve sürdürülebilirlik stratejisini merkeze alması.',
    setbackOvercome:
      'ABD’de gece vardiyasında çalışarak okumak zorunda kalması, göçmen kadın yönetici olarak karşılaştığı önyargılar ve aktivist yatırımcı baskıları.',
    careerTimeline: [
      { year: '1978–1980', title: 'Yale Üniversitesi ve Gece Resepsiyonistliği', detail: 'Maddi zorluklara rağmen gece çalışıp gündüz okuyarak Yale’den mezun oldu.' },
      { year: '1994', title: 'PepsiCo Strateji Liderliği', detail: 'Tropicana ve Quaker Oats satın almalarıyla portföy mimarisini yeniledi.' },
      { year: '2001', title: 'PepsiCo Başkanı ve CFO', detail: 'Küresel finans ve operasyon yönetimini üstlendi.' },
      { year: '2006–2018', title: '12 Yıllık CEO Dönemi', detail: 'Şirket gelirini 35 milyar dolardan 63,5 milyar dolara çıkardı.' },
    ],
    signatureQuote:
      'Hangi konumda olursanız olun, her zaman bir öğrenci kalın; öğrenmeyi bıraktığınız gün liderliğiniz durur.',
    cvAndCareerLessons: [
      { title: 'Alan Hakimiyeti Önyargıları Yıkar', detail: 'Mülakata şirketin ürünlerini, finansal gündemini ve rakiplerini çalışarak gitmek en güçlü farktır.' },
      { title: 'Büyük Resmi Metriklerle Anlat', detail: 'CV’nde görev başlıklarını değil, süreç verimliliğine ve sonuca kattığın ölçülebilir değeri vurgula.' },
      { title: 'Kendi Hikayenden Güç Al', detail: 'Okurken çalışmak ve zor koşullarda başarı üretmek işe alım uzmanları için yüksek dayanıklılık kanıtıdır.' },
    ],
    keyTraits: ['Stratejik Dönüşüm', 'Kapsayıcı Liderlik', 'Sürekli Öğrenme'],
  },
  {
    id: 'ray-dalio',
    accessionNo: '20',
    name: 'Ray Dalio',
    monogram: 'RD',
    role: 'Kurucu ve Eski Eş-CIO',
    company: 'Bridgewater Associates',
    sector: 'finans-yatirim',
    sectorLabel: 'Finans, Yatırım ve Yönetim',
    country: 'ABD',
    era: '1949–Günümüz',
    birthInfo: '8 Ağustos 1949, Queens, New York, ABD',
    education: 'Long Island Üniversitesi (Finans Lisans, 1971) · Harvard İşletme Okulu (MBA, 1973)',
    readTimeMinutes: 5,
    accentHex: '#115E59',
    plateTheme: 'teal',
    headline: '1982’de her şeyini kaybedip babasından 4.000 dolar borç alarak dünyanın en büyük hedge fonunu kuran stratejist',
    netImpactStat: 'Radikal şeffaflık ve sistematik “İlkeler” kültürüyle Bridgewater Associates’i küresel makro yatırım lideri yapan kurucu',
    shortSummary:
      '12 yaşında golf çantası taşırken borsa sohbetlerini dinleyip ilk yatırımını yapan, 1982’deki yanlış ekonomik tahminiyle tamamen iflas ettikten sonra “İlkeler” felsefesini yazarak zirveye çıkan Ray Dalio’nun biyografisi.',
    biographyChapters: [
      {
        heading: 'Queens’te Golf Sahası ve İlk Hisse Heyecanı',
        content:
          '8 Ağustos 1949’da New York’un Queens semtinde caz müzisyeni bir baba ve ev hanımı bir annenin tek çocuğu olarak doğdu. Ders ezberlemekten hoşlanmayan ama piyasaları merak eden Dalio, 12 yaşında bir golf kulübünde çanta taşıyıcılığı yaparken Wall Street yöneticilerinin konuşmalarını dinledi. Biriktirdiği 300 dolarla Northeast Airlines hissesini aldı; şirketin başka bir havayoluyla birleşmesiyle parası üçe katlanınca finans dünyasına tutkuyla bağlandı. Long Island Üniversitesi’nin ardından Harvard İşletme Okulu’nda MBA yaptı.',
      },
      {
        heading: 'Dairede Kurulan Bridgewater ve 1982’deki Tam İflas',
        content:
          '1975’te iki odalı dairesinde Bridgewater Associates’i kurarak kurumsal şirketlere döviz ve emtia risk danışmanlığı vermeye başladı. Ancak 1982 yılında kariyerinin en büyük darbesini yaşadı: Meksika borç krizinin ABD’de büyük bir ekonomik buhran başlatacağını televizyonlarda ve kongrede yüksek sesle iddia edip buna göre pozisyon aldı. Piyasa tam tersi yönde yükselince hem müşterilerinin hem kendi tüm parasını kaybetti. Tüm çalışanlarını işten çıkarmak zorunda kaldı ve ailesinin faturalarını ödeyebilmek için babasından 4.000 dolar borç istedi.',
      },
      {
        heading: '“Acı + Derin Düşünme = İlerleme” ve Radikal Şeffaflık',
        content:
          '1982 iflası Dalio’nun kibrini kırıp onu tamamen yeni bir düşünme disiplinine taşıdı: “Haklı olduğumu nereden biliyorum?” sorusunu her kararın merkezine koydu. Kendi görüşüne en sert itirazı getirecek bağımsız düşünen uzmanları işe aldı ve her hatasını kurallara dönüştürerek “İlkeler” (Principles) kitabını yazdı. Ekonomik krizlerden ve enflasyon dalgalarından dengeli biçimde korunabilen “Her Mevsim” (All Weather) portföy stratejisini geliştirdi.',
      },
      {
        heading: '2008 Kriz Öngörüsü ve Küresel Liderlik Mirası',
        content:
          '2007–2008 küresel finans krizindeki borç balonunu önceden hesaplayan Bridgewater, piyasalar çökerken müşterilerine pozitif getiri sağladı ve dünyanın en büyük hedge fonuna dönüştü. Dalio, karar alma süreçlerini algoritmik kurallarla şeffaflaştıran fikir meritrokrasisi ve “ekonomik makine nasıl çalışır” eğitim içerikleriyle milyonlarca öğrenciye ve yöneticiye rehberlik etmeye devam ediyor.',
      },
    ],
    turningPoint:
      '1982’de tamamen iflas edip babasından 4.000 dolar borç aldıktan sonra kibrini bırakıp “Haklı olduğumu nereden biliyorum?” ilkesiyle sistematik risk yönetimine geçmesi.',
    setbackOvercome:
      '1982’de yanlış makroekonomik bahisle tüm sermayesini ve ekibini kaybetmesi, iflasın eşiğinde babasından borç almak zorunda kalması.',
    careerTimeline: [
      { year: '1973–1975', title: 'Harvard MBA ve Bridgewater’ın Doğuşu', detail: 'İki odalı dairesinde kurumsal risk danışmanlığı şirketi Bridgewater’ı kurdu.' },
      { year: '1982', title: 'Tam İflas ve Büyük Dönüşüm', detail: 'Her şeyini kaybettikten sonra “Acı + Düşünme = İlerleme” ilkelerini geliştirdi.' },
      { year: '1996', title: 'All Weather Stratejisi', detail: 'Farklı ekonomik mevsimlerde riski dengeleyen yenilikçi portföy yaklaşımını oluşturdu.' },
      { year: '2008–2017', title: 'Kriz Başarısı ve “İlkeler” Kitabı', detail: '2008 krizini öngörerek zirveye çıktı ve yönetim ilkelerini dünyayla paylaştı.' },
    ],
    signatureQuote:
      'Acı + derin düşünme = ilerleme. Hatalarınızdan utanmak yerine onları sisteminizi geliştiren verilere dönüştürün.',
    cvAndCareerLessons: [
      { title: 'Eleştirel Geri Bildirimi Arzula', detail: 'CV’ni ve projelerini seni pohpohlayanlara değil, eksiklerini açıkça söyleyecek mentorlara incelet.' },
      { title: 'Kararlarını İlkelere ve Sisteme Bağla', detail: 'Başvuru sürecini rastgele değil; takip tablosu, hedef şirket analizi ve düzenli geri bildirimle yönet.' },
      { title: 'Büyük Hata Kariyerin Sonu Değildir', detail: 'Yanlış yaptığın bir sınav veya proje, nedenini analiz edip yeni kural koyduğunda en sağlam temelindir.' },
    ],
    keyTraits: ['Radikal Şeffaflık', 'Sistematik Analiz', 'Hata Odaklı Öğrenme'],
  },
  {
    id: 'jamie-dimon',
    accessionNo: '21',
    name: 'Jamie Dimon',
    monogram: 'JD',
    role: 'Yönetim Kurulu Başkanı ve CEO',
    company: 'JPMorgan Chase',
    sector: 'finans-yatirim',
    sectorLabel: 'Finans, Yatırım ve Yönetim',
    country: 'ABD',
    era: '1956–Günümüz',
    birthInfo: '13 Mart 1956, New York City, ABD',
    education: 'Tufts Üniversitesi (Psikoloji ve Ekonomi, 1978) · Harvard İşletme Okulu (MBA, Baker Scholar — 1982)',
    readTimeMinutes: 5,
    accentHex: '#1E3A8A',
    plateTheme: 'charcoal',
    headline: 'Mentorunun kovmasıyla sarsılıp 2008 krizinde bankacılık tarihinin en güçlü “kale bilançosunu” kuran lider',
    netImpactStat: 'JPMorgan Chase’i 20 yılı aşkın sürede dünyanın en güçlü ve en değerli bankacılık kurumuna dönüştüren yönetici',
    shortSummary:
      'Yunan göçmeni bir ailenin çocuğu olarak Wall Street’te hızla yükselip 1998’de bizzat mentorunun kararıyla Citigroup’tan kovulan, ardından Bank One ve JPMorgan Chase’i 2008 krizinin kazananına dönüştüren biyografi.',
    biographyChapters: [
      {
        heading: 'New York, Tufts ve Harvard Baker Scholar Başarısı',
        content:
          '13 Mart 1956’da New York’ta Yunan göçmeni bir ailenin oğlu olarak doğdu; büyükbabası İzmir kökenli bir bankacıydı ve babası da borsa brokerıydı. Tufts Üniversitesi’nde psikoloji ve ekonomi çift anadalını yüksek onurla bitirdi. İki yıl yönetim danışmanlığı yaptıktan sonra Harvard İşletme Okulu’nda en üst yüzde 5’lik “Baker Scholar” derecesiyle MBA’ini tamamladı. Mezuniyette Goldman Sachs gibi devlerin yüksek maaşlı tekliflerini reddedip, işin mutfağını öğrenebileceği mentor Sandy Weill’in asistanı olmayı seçti.',
      },
      {
        heading: '16 Yıllık Yükseliş ve 1998’de Şok Ayrılık',
        content:
          'Sandy Weill ile birlikte küçük finans şirketlerini birleştirip büyüterek 1998’de dev Citigroup birleşmesini gerçekleştirdiler ve Dimon henüz 42 yaşında Wall Street’in en güçlü başkanlarından biri oldu. Ancak aynı yılın Kasım ayında Weill ile yaşadığı yönetim anlaşmazlığı sonucunda 16 yıl boyunca beraber inşa ettiği kurumdan ani bir kararla kovuldu. Çoğu yönetici için sarsıcı olan bu anı, Dimon bir yıl boyunca yeni şirketleri inceleyip boks dersleri alarak ve kendi yönetim prensiplerini sorgulayarak değerlendirdi.',
      },
      {
        heading: 'Bank One Dönüşümü ve “Kale Bilançosu” Stratejisi',
        content:
          '2000 yılında zor durumdaki Chicago merkezli Bank One’ın CEO’su oldu; kendi cebinden 57 milyon dolarlık hisse alarak “ekiple aynı gemideyim” mesajı verdi ve üç yılda bankayı yüksek kârlılığa taşıdı. 2004’te Bank One, JPMorgan Chase ile birleşti ve Dimon 2005 sonunda JPMorgan Chase CEO’su oldu. Riskli ipotek türevleri tüm Wall Street’i sararken Dimon “kale bilançosu” (fortress balance sheet) ilkesiyle yüksek sermaye tamponu tuttu ve zehirli varlıklardan uzak durdu.',
      },
      {
        heading: '2008 Krizi ve Uzun Vadeli Kurumsal Liderlik',
        content:
          '2008 finansal krizi patlayıp dev yatırım bankaları birer birer çökerken, JPMorgan Chase sağlam bilançosu sayesinde Bear Stearns ve Washington Mutual’ı devralarak sistemin istikrar direği oldu. Dimon her yıl yayımladığı kapsamlı hissedar mektupları, veri ve yapay zeka yatırımları ve kriz anında soğukkanlı karar alma disipliniyle modern bankacılığın en uzun soluklu lideri olarak anılıyor.',
      },
    ],
    turningPoint:
      '1998’de Citigroup’tan kovulduktan sonra Bank One’ı ayağa kaldırıp JPMorgan Chase’te 2008 krizine dayanıklı “kale bilançosu” kurması.',
    setbackOvercome:
      '16 yıl birlikte çalıştığı mentorunun kararıyla Citigroup’taki başkanlık görevinden aniden kovulması.',
    careerTimeline: [
      { year: '1982', title: 'Harvard MBA ve Mentor Seçimi', detail: 'Yüksek maaşlı teklifler yerine işi en yakından öğrenebileceği Sandy Weill ile çalışmayı seçti.' },
      { year: '1998', title: 'Citigroup’tan Kovulma', detail: '42 yaşında zirvedeyken görevden alındı; bir yılını stratejik değerlendirmeyle geçirdi.' },
      { year: '2000–2004', title: 'Bank One Dönüşümü', detail: 'Krizdeki bankayı üç yılda kâra geçirip JPMorgan birleşmesini sağladı.' },
      { year: '2008–Günümüz', title: 'Kale Bilançosu ve Küresel Liderlik', detail: '2008 krizini fırsata çevirerek JPMorgan Chase’i bankacılık lideri yaptı.' },
    ],
    signatureQuote:
      'İyi zamanlarda disiplinli olmayanlar, fırtına çıktığında ayakta kalamazlar.',
    cvAndCareerLessons: [
      { title: 'İlk İşinde Maaştan Çok Mentor ve Öğrenme Seç', detail: 'Dimon gibi kariyerinin başında en çok sorumluluk ve öğrenme sunan ekibi seçmek uzun vadede kat kat kazandırır.' },
      { title: 'Kriz Öncesi Hazırlık Yap', detail: 'Acil iş ararken değil, her şey yolundayken CV’ni, ağını ve beceri havuzunu güncel tut.' },
      { title: 'Sahiplik Bilinci Göster', detail: 'Yaptığın işi “sadece görev” olarak değil, sonucundan bizzat sorumlu olduğun kendi girişimin gibi yönet.' },
    ],
    keyTraits: ['Risk Disiplini', 'Kriz Yönetimi', 'Sahiplik Kültürü'],
  },
  {
    id: 'charlie-munger',
    accessionNo: '22',
    name: 'Charlie Munger',
    monogram: 'CM',
    role: 'Eski Başkan Yardımcısı',
    company: 'Berkshire Hathaway',
    sector: 'finans-yatirim',
    sectorLabel: 'Finans, Yatırım ve Yönetim',
    country: 'ABD',
    era: '1924–2023',
    birthInfo: '1 Ocak 1924, Omaha, Nebraska, ABD',
    education: 'Michigan Üniversitesi (Matematik) · Caltech (Meteoroloji) · Harvard Hukuk Fakültesi (Magna Cum Laude, 1948)',
    readTimeMinutes: 5,
    accentHex: '#78350F',
    plateTheme: 'bronze',
    headline: 'Çok disiplinli “zihinsel modeller” kafesiyle yatırım ve karar bilimini dönüştüren bilge ortak',
    netImpactStat: 'Warren Buffett ile 60 yıllık ortaklıkta Berkshire Hathaway’in stratejisini ucuz şirketlerden kaliteli devlere çeviren düşünür',
    shortSummary:
      'Gençliğinde boşanma, çocuğunun kaybı ve bir gözünün görme yetisini kaybetmesi gibi ağır trajedilerden geçen; psikoloji, fizik ve ekonomiyi birleştiren “zihinsel modeller” yaklaşımıyla iş dünyasına damga vuran biyografi.',
    biographyChapters: [
      {
        heading: 'Omaha, II. Dünya Savaşı ve Harvard Hukuk',
        content:
          '1 Ocak 1924’te Omaha’da doğan Charles Thomas Munger, gençliğinde Warren Buffett’ın büyükbabasının marketinde haftada 2 dolara çalıştı (Buffett ile yıllar sonra tanışacaklardı). Michigan Üniversitesi’nde matematik okurken II. Dünya Savaşı nedeniyle orduya katıldı ve Caltech’te meteoroloji eğitimi aldı. Lisans diploması olmamasına rağmen olağanüstü zekasıyla Harvard Hukuk Fakültesi’ne kabul edildi ve 1948’de yüksek onurla (Magna Cum Laude) mezun oldu.',
      },
      {
        heading: 'Kişisel Trajediler ve Yeniden Ayağa Kalkış',
        content:
          '1950’lerin ortasında Munger hayatının en yıkıcı dönemini yaşadı: boşanma sonucunda neredeyse tüm birikimini kaybetti ve dokuz yaşındaki oğlu Teddy lösemi nedeniyle hayatını kaybetti. Yıllar sonra başarısız bir katarakt ameliyatı yüzünden sol gözünü tamamen kaybetti. Kendi kendine acımak yerine olağanüstü bir stoacı metanetle çalışmaya devam etti; kendi hukuk bürosunu (Munger, Tolles & Olson) kurdu, gayrimenkul geliştirdi ve yatırım ortaklığıyla 1960’larda yüksek getiriler elde etti.',
      },
      {
        heading: 'Berkshire Stratejisini Değiştiren Büyük Dokunuş',
        content:
          '1959’da Omaha’da bir akşam yemeğinde Warren Buffett ile tanıştı ve 64 yıl sürecek iş tarihinin en verimli entelektüel ortaklığı başladı. 1972’de See’s Candies satın almasıyla Buffett’ı yalnızca ucuz (“izmarit”) hisseler kovalamaktan vazgeçirip, güçlü markası ve kalıcı rekabet avantajı olan harika şirketleri makul fiyattan alıp sonsuza dek tutma stratejisine ikna etti. 1978’de Berkshire Hathaway Başkan Yardımcısı oldu.',
      },
      {
        heading: 'Zihinsel Modeller ve “Tersine Çevir” Felsefesi',
        content:
          'Munger, tek bir bilim dalına hapsolmanın insanı körleştirdiğini savundu: “Elinde yalnızca çekiç olan kişi her sorunu çivi olarak görür.” Fizik, biyoloji, psikoloji, tarih ve ekonomiden yaklaşık 100 temel kavramı bir araya getirdiği “Zihinsel Modeller Kafesi” ve sorunları sondan başa çözen “Tersine Çevir” (Invert, always invert) yöntemiyle milyonlarca öğrenci ve yöneticiye karar alma pusulası bıraktı. 2023’te 99 yaşında hayata veda etti.',
      },
    ],
    turningPoint:
      '1972’de See’s Candies hamlesiyle Berkshire Hathaway’in felsefesini ucuz şirketlerden sürdürülebilir yüksek kaliteli markalara yönlendirmesi.',
    setbackOvercome:
      'Gençliğinde yaşadığı boşanma, finansal kayıp, oğlunun vefatı ve bir gözünü kaybetmesine rağmen öğrenme ve üretme azmini hiç yitirmemesi.',
    careerTimeline: [
      { year: '1948', title: 'Harvard Hukuk Yüksek Onur', detail: 'Lisans diploması olmadan kabul edildiği Harvard Hukuk’tan dereceyle mezun oldu.' },
      { year: '1959', title: 'Warren Buffett ile Tanışma', detail: 'İş dünyası tarihinin en uzun soluklu düşünce ve yatırım ortaklığını başlattı.' },
      { year: '1972', title: 'See’s Candies ve Kalite Devrimi', detail: 'Berkshire’ın stratejisini kalıcı marka değerine sahip harika şirketlere çevirdi.' },
      { year: '1995–2023', title: 'Zihinsel Modeller ve “Poor Charlie’s Almanack”', detail: 'Çok disiplinli karar alma ve insan yanlılıkları üzerine klasikleşmiş eserler bıraktı.' },
    ],
    signatureQuote:
      'Her gece yatağa sabah uyandığınızdan biraz daha bilge olarak girmeye çalışın.',
    cvAndCareerLessons: [
      { title: 'Tersine Çevir Yöntemini Kullan', detail: '“Mülakatta nasıl harika olurum?” kadar “Adaylar hangi hatalarla elenir?” sorusunu sor ve o hataları sıfırla.' },
      { title: 'Tek Bir Alana Hapsolma', detail: 'Kendi bölümünün yanında temel finans, psikoloji veya veri okuryazarlığı bilmek seni çok yönlü aday yapar.' },
      { title: 'Ömür Boyu Öğrenme Makinesi Ol', detail: 'Sürekli okuyan ve farklı disiplinlerden bağ kuran profiller her zaman üst rollere daha hızlı yükselir.' },
    ],
    keyTraits: ['Çok Disiplinli Düşünce', 'Tersine Çevirme', 'Stoacı Dayanıklılık'],
  },
  {
    id: 'mary-barra',
    accessionNo: '23',
    name: 'Mary Barra',
    monogram: 'MB',
    role: 'Yönetim Kurulu Başkanı ve CEO',
    company: 'General Motors',
    sector: 'finans-yatirim',
    sectorLabel: 'Finans, Yatırım ve Yönetim',
    country: 'ABD',
    era: '1961–Günümüz',
    birthInfo: '24 Aralık 1961, Royal Oak, Michigan, ABD',
    education: 'General Motors Enstitüsü / Kettering Üni. (Elektrik Mühendisliği, 1985) · Stanford GSB (MBA, 1990)',
    readTimeMinutes: 5,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: '18 yaşında fabrika stajyeri olarak girip 100 yıllık otomotiv devinin ilk kadın CEO’su olan mühendis',
    netImpactStat: 'Küresel bir otomotiv devinin başına geçen ilk kadın lider olarak GM’i krizden çıkarıp elektrikli dönüşüme taşıyan yönetici',
    shortSummary:
      'Fabrika kalıpçısı bir babanın kızı olarak 18 yaşında kaportaları kontrol ederek staja başlayan, Stanford MBA bursuyla yükselip görevinin ilk ayında patlayan dev geri çağırma krizini şeffaflıkla aşan Mary Barra’nın biyografisi.',
    biographyChapters: [
      {
        heading: 'Detroit İşçi Ailesi ve 18 Yaşında Fabrika Stajı',
        content:
          '24 Aralık 1961’de Michigan’da, General Motors fabrikasında 39 yıl boyunca kalıpçı olarak çalışan Finlandiya kökenli bir babanın kızı olarak doğdu. Daha çocukken babasının getirdiği teknik dergilere ve otomobillere hayranlık duydu. 1980 yılında henüz 18 yaşındayken General Motors Enstitüsü’nde (bugünkü Kettering Üniversitesi) elektrik mühendisliği okurken aynı zamanda Pontiac fabrikasında stajyer olarak çamurluk ve kaput kalitesini denetleyerek üniversite masraflarını ödedi.',
      },
      {
        heading: 'Stanford MBA ve Kurum İçi Çok Yönlü Yükseliş',
        content:
          'Yüksek mühendislik disipliniyle kısa sürede dikkat çekti ve GM bursuyla 1990’da Stanford İşletme Okulu’ndan MBA derecesi aldı. Kariyerini tek bir departmanla sınırlamadı: üretim mühendisliği, fabrika müdürlüğü, küresel insan kaynakları başkanlığı ve 2011’de 15 milyar dolarlık küresel ürün geliştirme başkanlığı gibi birbirinden çok farklı görevleri üstlendi. GM’in karmaşık bürokrasisini sadeleştirip “uygun giyin” gibi iki kelimelik güven temelli kurallar getirdi.',
      },
      {
        heading: '2014: Görevin İlk Haftalarında Dev Güvenlik Krizi',
        content:
          'Ocak 2014’te küresel bir otomotiv devinin ilk kadın CEO’su olduğunda henüz birinci ayını doldurmadan GM tarihinin en büyük güvenlik krizlerinden biriyle (kontak anahtarı arızası ve milyonlarca aracın geri çağrılması) karşılaştı. Eski kurumsal alışkanlıkların aksine olayı gizlemek yerine bağımsız soruşturma başlattı, ABD Kongresi önünde sorumluluğu bizzat üstlendi, mağdur tazminat fonu kurdu ve “güvenliği konuş” (Speak Up for Safety) kültürünü tüm fabrikalara yerleştirdi.',
      },
      {
        heading: 'Elektrikli Gelecek ve Sermaye Disiplini',
        content:
          'Krizi şeffaf liderlikle aştıktan sonra GM’in kârsız Avrupa operasyonları gibi yıllardır zarar eden alanlardan çıkma cesaretini gösterdi. Sermayeyi yeni nesil Ultium batarya platformuna, elektrikli araçlara ve otonom sürüş teknolojilerine yönlendirdi. 18 yaşında fabrika zemininde başlayan yolculuğu, sabırlı kurum içi yükselmenin ve kriz anında etik liderliğin küresel örneği haline geldi.',
      },
    ],
    turningPoint:
      'CEO olduktan hemen sonra patlayan tarihi geri çağırma krizinde savunmaya geçmek yerine tam şeffaflık ve güvenlik kültürü reformu başlatması.',
    setbackOvercome:
      'CEO koltuğuna oturduğu ilk aylarda geçmişten miras kalan milyonlarca araçlık kontak anahtarı güvenlik kriziyle yüzleşmesi.',
    careerTimeline: [
      { year: '1980', title: '18 Yaşında GM Fabrika Stajı', detail: 'Üretim hattında kalite kontrol stajyeri olarak kariyerinin ilk adımını attı.' },
      { year: '1990', title: 'Stanford İşletme Okulu MBA', detail: 'Mühendislik temelini üst düzey yönetim ve strateji eğitimiyle birleştirdi.' },
      { year: '2011', title: 'Küresel Ürün Geliştirme Başkanlığı', detail: 'Şirketin tüm araç geliştirme süreçlerini sadeleştirip hızlandırdı.' },
      { year: '2014–Günümüz', title: 'İlk Kadın Otomotiv CEO’su ve Dönüşüm', detail: 'Güvenlik krizini etik liderlikle aşıp GM’i elektrikli geleceğe hazırladı.' },
    ],
    signatureQuote:
      'Her işi sanki hayatınız boyunca yapacağınız son işmiş gibi özenle yapın; yeni kapılar kendiliğinden açılır.',
    cvAndCareerLessons: [
      { title: 'Farklı Departmanları Tanıyan Çok Yönlü Profil Ol', detail: 'Barra mühendislik, üretim ve İK’da çalışarak büyük resmi gördü; stajlarında farklı birimlerle temas kur.' },
      { title: 'İlk Stajını Küçümseme, Mükemmel Yap', detail: '18 yaşında yaptığı fabrika stajı ona 40 yıllık zirve kariyerin ve Stanford bursunun kapısını açtı.' },
      { title: 'Krizde Etik ve Şeffaf Duruş Liderliktir', detail: 'Hatalı bir durumu erken bildirip çözüm öneren çalışan, sorunu gizleyenden her zaman daha güvenilirdir.' },
    ],
    keyTraits: ['Kurum İçi Yükseliş', 'Etik Kriz Liderliği', 'Operasyonel Disiplin'],
  },
  {
    id: 'michael-bloomberg',
    accessionNo: '24',
    name: 'Michael Bloomberg',
    monogram: 'MB',
    role: 'Kurucu',
    company: 'Bloomberg LP',
    sector: 'finans-yatirim',
    sectorLabel: 'Finans, Yatırım ve Yönetim',
    country: 'ABD',
    era: '1942–Günümüz',
    birthInfo: '14 Şubat 1942, Boston, Massachusetts, ABD',
    education: 'Johns Hopkins Üniversitesi (Elektrik Mühendisliği, 1964) · Harvard İşletme Okulu (MBA, 1966)',
    readTimeMinutes: 5,
    accentHex: '#18181B',
    plateTheme: 'charcoal',
    headline: '39 yaşında bankadan kovulup aldığı tazminatla finans dünyasının veri terminali standardını kuran kurucu',
    netImpactStat: 'Küresel finans piyasalarının gerçek zamanlı veri omurgası Bloomberg Terminali’nin ve Bloomberg medyasının mimarı',
    shortSummary:
      'Orta sınıf bir aileden gelip Salomon Brothers’ta 15 yıl çalıştıktan sonra 39 yaşında işten çıkarılan, aldığı tazminatla Wall Street’in veri şeffaflığı açığını görüp Bloomberg LP’yi kuran Michael Bloomberg’in biyografisi.',
    biographyChapters: [
      {
        heading: 'Boston’da Mütevazı Çocukluk, Johns Hopkins ve Harvard',
        content:
          '14 Şubat 1942’de Boston’da bir süt fabrikasında muhasebecilik yapan bir baba ve sekreter bir annenin oğlu olarak büyüdü. Johns Hopkins Üniversitesi’nde elektrik mühendisliği okurken öğrenim ücretini ödeyebilmek için otopark görevlisi olarak çalıştı ve öğrenci kredisi kullandı. 1966’da Harvard İşletme Okulu’ndan MBA derecesi aldıktan sonra Wall Street’in en sert yatırım bankalarından Salomon Brothers’ta en alt kademeden, kağıt hisse senetlerini elle saydığı muhasebe kasasında işe başladı.',
      },
      {
        heading: '15 Yıllık Yükseliş ve 39 Yaşında İşten Çıkarılma',
        content:
          'Salomon Brothers’ta hızla yükselip hisse senedi ticareti ve bilgi sistemlerinden sorumlu ortak oldu. Ancak 1981’de banka başka bir kurum tarafından satın alındığında yönetim içi çatışmalar nedeniyle henüz 39 yaşındayken işten çıkarıldı. Birçok kişi için yıkım olan bu gün, ertesi sabah yeni hayatının başlangıcı oldu: elindeki 10 milyon dolarlık ortaklık çıkış tazminatıyla, bankada yıllardır eksikliğini gördüğü gerçek zamanlı tahvil ve piyasa verisi analiz sistemini kurmaya karar verdi.',
      },
      {
        heading: 'Bloomberg Terminali ve Abonelik Modelinin Gücü',
        content:
          '1981’de üç eski çalışma arkadaşıyla Innovative Market Systems’ı (sonradan Bloomberg LP) kurdu. İlk büyük müşterisi Merrill Lynch’i altı ay içinde çalışan bir sistem teslim etme sözüyle ikna etti; 20 terminal siparişi ve 30 milyon dolarlık yatırım aldı. Finans profesyonellerinin dakikalar içinde piyasa verisine, analize ve haber akışına ulaşabildiği Bloomberg Terminali kısa sürede Wall Street’in vazgeçilmez standardına dönüştü. Ardından Bloomberg News, TV ve radyo ile veri ve haberciliği tek çatıda birleştirdi.',
      },
      {
        heading: 'Üç Dönem New York Belediye Başkanlığı ve Hayırseverlik',
        content:
          '11 Eylül saldırılarının hemen ardından 2001’de New York Belediye Başkanı seçildi ve üç dönem (2002–2013) boyunca sembolik 1 dolar yıllık maaşla şehri veri odaklı yönetim anlayışıyla yönetti. İklim değişikliği, halk sağlığı ve eğitim alanlarında milyarlarca dolarlık bağışlarıyla (özellikle Johns Hopkins’te ihtiyaç temelli burslar için yaptığı tarihi bağışla) veri odaklı girişimciliğin en etkili isimlerinden biri oldu.',
      },
    ],
    turningPoint:
      '1981’de 39 yaşında işten çıkarıldığı günün ertesi sabahında finans piyasalarının en büyük veri şeffaflığı açığını çözen Bloomberg Terminali’ni kurmaya başlaması.',
    setbackOvercome:
      '15 yılını verdiği ve ortağı olduğu Salomon Brothers’tan 1981’de ani bir birleşme sonrası işten çıkarılması.',
    careerTimeline: [
      { year: '1966', title: 'Salomon Brothers’ta En Alttan Başlangıç', detail: 'Harvard MBA sonrası kasa ve işlem takibinden başlayıp ortaklığa kadar yükseldi.' },
      { year: '1981', title: 'İşten Çıkarılma ve Bloomberg LP Kuruluşu', detail: 'Çıkış tazminatıyla gerçek zamanlı finansal veri terminalini geliştirdi.' },
      { year: '1990', title: 'Bloomberg News ve Medya Ağı', detail: 'Veri terminallerini anlık küresel ekonomi gazeteciliğiyle bütünleştirdi.' },
      { year: '2002–2013', title: 'New York Belediye Başkanlığı', detail: 'Üç dönem boyunca veriye dayalı kamu yönetimi modeli uyguladı.' },
    ],
    signatureQuote:
      'İyi ölçemediğiniz hiçbir şeyi doğru yönetemezsiniz.',
    cvAndCareerLessons: [
      { title: 'Sektör İçindeki Sıkıntıyı Çözüm Fırsatına Çevir', detail: 'Çalıştığın veya staj yaptığın yerde insanların en çok zaman kaybettiği işi tespit etmek en değerli girişim ve proje fikridir.' },
      { title: 'Kariyer Kırılması Yeni Başlangıçtır', detail: 'Bir işten ayrılmak veya kabul edilmemek, elindeki deneyimle çok daha büyük bir adım atmanın başlangıcı olabilir.' },
      { title: 'Veri Okuryazarlığı Her Rolde Kazandırır', detail: 'Hangi meslekte olursan ol, kararlarını ölçülebilir verilerle desteklemen seni öne taşır.' },
    ],
    keyTraits: ['Veri Odaklı Yönetim', 'Krizden Girişim', 'Piyasa Standardı Kurma'],
  },
];
