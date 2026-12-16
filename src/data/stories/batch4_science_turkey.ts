import { BusinessLeaderStory } from './types';

export const SCIENCE_AND_TURKEY_STORIES: BusinessLeaderStory[] = [
  // =========================================================================
  // SEKTÖR 6: BİLİM, SAĞLIK VE SOSYAL ETKİ (38–42)
  // =========================================================================
  {
    id: 'ugur-sahin-ozlem-tureci',
    accessionNo: '38',
    name: 'Uğur Şahin & Özlem Türeci',
    monogram: 'UÖ',
    role: 'Kurucu Ortaklar (CEO & CMO)',
    company: 'BioNTech',
    sector: 'bilim-saglik',
    sectorLabel: 'Bilim, Sağlık ve Sosyal Etki',
    country: 'Türkiye / Almanya',
    era: '1965–Günümüz',
    birthInfo: 'Uğur Şahin: 19 Eylül 1965, İskenderun · Özlem Türeci: 6 Mart 1967, Siegen',
    education: 'Köln Üniversitesi (Tıp) · Saarland Üniversitesi (Tıp & İmmünoloji)',
    readTimeMinutes: 7,
    accentHex: '#0F766E',
    plateTheme: 'teal',
    headline: 'Kanser Araştırmalarındaki 20 Yıllık mRNA Sabrıyla Dünyayı Pandemiden Çıkaran Bilim İnsanları',
    netImpactStat: '4 milyardan fazla doz COVID-19 aşısı ve 20’den fazla onkoloji mRNA klinik programı',
    shortSummary:
      'Göçmen işçi ve hekim ailelerin çocukları olarak Almanya’da tıp okuyan ikili, düğün günlerinde dahi laboratuvarda çalışarak kişiselleştirilmiş kanser tedavisi geliştirdi ve pandemi patlak verdiğinde 20 yıllık birikimi haftalar içinde küresel aşıya dönüştürdü.',
    biographyChapters: [
      {
        heading: '1. İskenderun’dan Almanya’ya ve Hastane Koğuşlarındaki Ortak Amaç',
        content:
          'Uğur Şahin 1965 yılında İskenderun’da doğdu; dört yaşındayken Köln’deki Ford fabrikasında çalışan babasının yanına göç etti. İlkokul öğretmeni onu meslek lisesine yönlendirmek istese de komşularının desteğiyle gymnasium’a geçti ve Köln Üniversitesi Tıp Fakültesi’ni kazandı. Özlem Türeci ise İstanbul’dan Almanya’ya göç etmiş bir cerrahın kızı olarak çocukluğunu hastanede babasını izleyerek geçirdi. İkili, Saarland Üniversitesi Hastanesi’nde onkoloji servisinde nöbet tutarken tanıştı. Kanser hastalarına mevcut kemoterapiyle çare bulamamanın yarattığı çaresizlik, ikisini de “bağışıklık sistemini kansere karşı eğitebilir miyiz?” sorusuna kilitledi.',
      },
      {
        heading: '2. Akademiden Biyoteknolojiye: Ganymed ve BioNTech’in Kuruluşu',
        content:
          '2001 yılında Mainz’da Ganymed Pharmaceuticals’ı kurdular; 2002’de evlendikleri gün nikah dairesinden çıkıp beyaz önlüklerini giyerek laboratuvara döndüler. 2008’de ise daha iddialı bir teknolojiye odaklanan BioNTech’i kurdular. Hedefleri, her kanser hastasının tümörüne özel mRNA talimatları yazarak bağışıklık sistemini tetiklemekti. O yıllarda mRNA molekülü son derece kararsız bulunduğu için büyük ilaç şirketleri bu alana mesafeliydi. Şahin ve Türeci, lipid nanopartikül taşıyıcılar ve RNA stabilizasyonu üzerinde on yılı aşkın süre sessizce çalıştı; 2016’da Ganymed’i 1,4 milyar dolara Astellas’a satarak BioNTech’in uzun vadeli Ar-Ge bütçesini güçlendirdiler.',
      },
      {
        heading: '3. “Işık Hızı” Projesi ve 11 Ayda Gelen Tarihi Aşı',
        content:
          'Ocak 2020’de The Lancet dergisinde Wuhan’daki yeni virüs üzerine yayımlanan bir makaleyi okuyan Uğur Şahin, salgının hızla küresel bir pandemiye dönüşeceğini öngördü. Hafta sonu bilgisayar başında 10 farklı aşı adayı tasarladı ve pazartesi günü ekibini toplayarak “Project Lightspeed” (Işık Hızı Projesi) programını başlattı. Onlarca yıllık mRNA altyapısı zaten hazır olduğu için klinik denemeler, üretim ölçeklendirme ve Pfizer ile küresel dağıtım ortaklığı rekor sürede tamamlandı. Kasım 2020’de yüzde 95 etkinlik açıklanarak modern tıp tarihinin en hızlı aşı başarısına imza atıldı.',
      },
      {
        heading: '4. Mütevazı Liderlik ve Kanser Aşılarında Yeni Dönem',
        content:
          'Milyarlarca dolarlık şirket değerlemesine ve küresel üne rağmen çift işe bisikletle gitmeye, mütevazı bir apartman dairesinde yaşamaya ve hafta sonlarını bilimsel makale okumaya devam etti. Pandemi gelirlerini hisse geri alımı ya da lüks yerine kanser aşıları, sıtma ve tüberküloz araştırmalarına, ayrıca Afrika’da modüler mRNA üretim tesislerine aktardılar. Hikayeleri, “bir gecede başarı” sanılan atılımların aslında 20 yıllık kesintisiz derin uzmanlık birikiminin ürünü olduğunu kanıtlar.',
      },
    ],
    turningPoint:
      'Ocak 2020’de tek bir tıp makalesinden pandeminin küresel boyutunu öngörüp ertesi gün tüm mRNA kanser platformunu “Project Lightspeed” ile aşı geliştirmeye yönlendirmeleri.',
    setbackOvercome:
      'Yıllarca ana akım ilaç endüstrisinin “mRNA fazla kırılgan, ilaç olmaz” önyargısına ve göçmen geçmişine yönelik erken eğitim engellerine karşı bilimsel veriden şaşmamaları.',
    careerTimeline: [
      {
        year: '1993–2000',
        title: 'Onkoloji & İmmünoloji Uzmanlığı',
        detail: 'Köln ve Saarland üniversite hastanelerinde kanser immünoterapisi araştırmaları.',
      },
      {
        year: '2001',
        title: 'Ganymed Pharmaceuticals',
        detail: 'Monoklonal antikor temelli kanser tedavileri geliştiren ilk biyoteknoloji girişimleri.',
      },
      {
        year: '2008',
        title: 'BioNTech Kuruluşu',
        detail: 'Mainz’da mRNA tabanlı kişiselleştirilmiş kanser tedavilerine odaklanan platform.',
      },
      {
        year: '2020',
        title: 'Project Lightspeed & BNT162b2',
        detail: 'Pfizer iş birliğiyle 11 ayda onaylanan tarihin ilk mRNA COVID-19 aşısı.',
      },
      {
        year: '2021–Günümüz',
        title: 'Onkoloji mRNA Çağı',
        detail: 'Pankreas, melanom ve akciğer kanseri mRNA klinik fazları ve küresel üretim ağı.',
      },
    ],
    signatureQuote:
      'Büyük bir kriz anında hızlı koşabilmek için, krizden önceki yirmi yılda her gün sessizce hazırlanmış olmalısınız.',
    cvAndCareerLessons: [
      {
        title: 'Derin Teknik Uzmanlığı Yatay Platforma Dönüştür',
        detail:
          'Belirli bir alanda geliştirdiğin temel yetkinlik, beklenmedik bir kriz veya yeni bir sektörde seni vazgeçilmez kılar. CV’nde temel metodoloji hakimiyetini öne çıkar.',
      },
      {
        title: 'Yayınları, Patentleri ve Klinik/Somut Çıktıları Birlikte Sun',
        detail:
          'Akademik bilgiyi gerçek dünya ürününe dönüştürebilmek en nadir beceridir. Tez veya araştırmalarının pratik uygulamasını mutlaka yaz.',
      },
      {
        title: 'Ölçeklenebilir Ortaklık Kurma Becerisi',
        detail:
          'BioNTech bilimi, Pfizer küresel lojistiği üstlendi. Kendi güçlü yönünü bilmek ve tamamlayıcı ekiplerle iş birliği yapmak başarıyı katlar.',
      },
    ],
    keyTraits: ['Bilimsel Sabır', 'Kriz Öngörüsü', 'Mütevazı Liderlik'],
  },
  {
    id: 'kiran-mazumdar-shaw',
    accessionNo: '39',
    name: 'Kiran Mazumdar-Shaw',
    monogram: 'KM',
    role: 'Kurucu & Yönetim Kurulu Başkanı',
    company: 'Biocon',
    sector: 'bilim-saglik',
    sectorLabel: 'Bilim, Sağlık ve Sosyal Etki',
    country: 'Hindistan',
    era: '1953–Günümüz',
    birthInfo: '23 Mart 1953, Bangalore, Hindistan',
    education: 'Bangalore Üniversitesi (Zooloji) · Ballarat College, Avustralya (Usta Bira Mühendisliği)',
    readTimeMinutes: 6,
    accentHex: '#115E59',
    plateTheme: 'teal',
    headline: 'Cinsiyetçi İş Redlerini Aşıp Garajda Kurduğu Şirketle Hindistan Biyoteknoloji Devini Yaratan Öncü',
    netImpactStat: 'Milyonlarca diyabet ve kanser hastasına erişilebilir fiyatlı biyobenzer ilaç ve insülin',
    shortSummary:
      'Hindistan’ın ilk kadın bira ustası olarak mezun olup erkek egemen sektörde hiçbir iş bulamayan Mazumdar-Shaw, 1978’de kiralık bir evin garajında 10 bin rupi sermayeyle Biocon’u kurdu ve Asya’nın lider biyofarma şirketine dönüştürdü.',
    biographyChapters: [
      {
        heading: '1. Kapıların Yüzüne Kapandığı Mezuniyet ve Garajdaki İlk Fermentasyon',
        content:
          'Bangalore’da doğan Kiran Mazumdar, babasının izinden giderek Avustralya’da fermantasyon ve bira mühendisliği eğitimi aldı ve sınıf birincisi olarak mezun oldu. Ancak 1975’te Hindistan’a döndüğünde tüm fabrikalar ona aynı gerekçeyle kapıyı kapattı: “Burası erkek işi.” İskoçya’ya gitmeye hazırlanırken İrlandalı biyokimyacı Leslie Auchincloss ile tanıştı ve onun Hindistan temsilcisi olarak 1978’de kiralık evinin garajında 10.000 rupi (yaklaşık 1.200 dolar) sermayeyle Biocon India’yı kurdu.',
      },
      {
        heading: '2. Banka Kredisi Alamayan 25 Yaşındaki Girişimcinin İnadı',
        content:
          'İlk yıllarda hiçbir banka 25 yaşındaki bir kadına biyoteknoloji gibi bilinmeyen bir alanda kredi vermedi; işe almak istediği kimyagerler bile bir kadın patronun garajında çalışmayı reddetti. Kiran, emekli bir tamirciyi ilk çalışanı olarak işe aldı ve papaya meyvesinden gıda enzimi üretmeye başladı. Bir yıl içinde ABD ve Avrupa’ya enzim ihraç eden ilk Hint şirketi oldu. Kazandığı her kuruşu dışarıdan borçlanmadan kendi Ar-Ge laboratuvarını kurmak için yeniden yatırdı.',
      },
      {
        heading: '3. Enzimlerden İnsüline ve Küresel Biyobenzer Liderliğine',
        content:
          '1990’ların sonunda Biocon’un stratejisini kökten değiştirdi: endüstriyel enzim işini satarak diyabet, onkoloji ve otoimmün hastalıklar için erişilebilir fiyatlı biyofarmasötik ilaçlara odaklandı. 2004’te Biocon halka açıldığında hisseleri ilk gün 33 kat talep gördü. Şirket, düşük maliyetli rekombinant insan insülini ve ABD FDA onaylı ilk biyobenzer kanser ilaçlarından biri olan trastuzumabı geliştirerek gelişmekte olan ülkelerdeki milyonlarca hastanın tedaviye ulaşmasını sağladı.',
      },
      {
        heading: '4. Sosyal Etki, Kanser Merkezi ve Bilim Kadınlarına İlham',
        content:
          'Kiran Mazumdar-Shaw servetinin büyük kısmını hayırseverliğe adayan Giving Pledge imzacılarından biri oldu. Bangalore’da kurduğu Mazumdar Shaw Kanser Merkezi ile dar gelirli hastaların ileri düzey onkoloji tedavisine ulaşmasını sağladı. Kariyeri, sektörel kapılar kapandığında kendi sektörünü sıfırdan inşa edebilme cesaretinin simgesidir.',
      },
    ],
    turningPoint:
      'Kârlı endüstriyel enzim işini satıp tüm sermayeyi küresel diyabet ve kanser ilaçları geliştirecek biyofarma Ar-Ge’sine yatırması.',
    setbackOvercome:
      'Sektörde kadın olduğu için iş bulamaması, bankaların kredi vermemesi ve ilk çalışanları ikna edememesine rağmen garajda ihracat başarması.',
    careerTimeline: [
      {
        year: '1975',
        title: 'Fermantasyon Uzmanlığı',
        detail: 'Avustralya’da bira ve fermantasyon mühendisliğini birincilikle bitirdi.',
      },
      {
        year: '1978',
        title: 'Biocon’un Garajda Kuruluşu',
        detail: '10.000 rupi sermaye ile Bangalore’da ilk biyoteknoloji girişimini başlattı.',
      },
      {
        year: '2004',
        title: 'Tarihi Halka Arz',
        detail: 'Biocon, Hindistan’ın en değerli biyoteknoloji şirketlerinden biri olarak borsaya açıldı.',
      },
      {
        year: '2017',
        title: 'FDA Onaylı Biyobenzer',
        detail: 'Geliştirdiği kanser ilacı ABD FDA onayı alarak küresel pazarda devlerle rekabet etti.',
      },
    ],
    signatureQuote:
      'Kapılar yüzünüze kapandığında şikayet etmek yerine kendi kapınızı ve kendi binanızı inşa edin.',
    cvAndCareerLessons: [
      {
        title: 'Sektörler Arası Beceri Transferi (Fermantasyon → İlaç)',
        detail:
          'Bir alanda öğrendiğin teknik disiplin başka bir sektörde devrim yaratabilir. CV’nde transfer edilebilir temel yetkinlikleri vurgula.',
      },
      {
        title: 'Kısıtlı Kaynakla İlk İhracat/Çıktı Kanıtı',
        detail:
          'Büyük bütçeler beklemeden elindeki kaynakla ölçülebilir sonuç üretmek, yöneticilere ve yatırımcılara en güçlü güven sinyalidir.',
      },
      {
        title: 'Kâr ile Toplumsal Erişilebilirliği Birleştirmek',
        detail:
          'Yüksek maliyetli ürünleri herkesin erişebileceği hale getiren çözümler hem ticari hem toplumsal olarak kalıcı etki bırakır.',
      },
    ],
    keyTraits: ['Öncü Cesaret', 'Bilimsel Vizyon', 'Erişilebilir Sağlık Odağı'],
  },
  {
    id: 'muhammad-yunus',
    accessionNo: '40',
    name: 'Muhammad Yunus',
    monogram: 'MY',
    role: 'Kurucu & Nobel Barış Ödülü Sahibi',
    company: 'Grameen Bank',
    sector: 'bilim-saglik',
    sectorLabel: 'Bilim, Sağlık ve Sosyal Etki',
    country: 'Bangladeş',
    era: '1940–Günümüz',
    birthInfo: '28 Haziran 1940, Chittagong, Bangladeş',
    education: 'Dakka Üniversitesi · Vanderbilt Üniversitesi (Ekonomi Doktorası)',
    readTimeMinutes: 6,
    accentHex: '#15803D',
    plateTheme: 'forest',
    headline: 'Kendi Cebinden Verdiği 27 Dolarlık Borçla Küresel Mikrofinans Sistemini Kuran Nobel Ödüllü Ekonomist',
    netImpactStat: '9 milyondan fazla yoksul girişimciye teminatsız kredi ve %97’nin üzerinde geri ödeme oranı',
    shortSummary:
      '1974 Bangladeş kıtlığında ekonomi ders kitaplarının yoksulluğu açıklayamadığını gören Yunus, Jobra köyündeki 42 kadına cebinden 27 dolar borç vererek teminatsız bankacılık devrimini başlattı.',
    biographyChapters: [
      {
        heading: '1. 1974 Kıtlığı ve Ders Kitaplarından Sokağa Çıkan Profesör',
        content:
          'ABD’de ekonomi doktorası yapıp ülkesine dönen Profesör Muhammad Yunus, Chittagong Üniversitesi’nde zarif ekonomik teoriler anlatırken 1974’te Bangladeş’i büyük bir kıtlık vurdu. Kampüs kapısının hemen dışında açlıktan ölen insanları görünce teorilerin gerçek hayattan kopukluğunu fark etti. Dersliğini terk edip üniversiteye yakın Jobra köyüne gitti ve yoksulların neden borç sarmalından çıkamadığını tek tek dinledi.',
      },
      {
        heading: '2. 27 Dolarlık Deney ve Bankacılık Kurallarının Altüst Oluşu',
        content:
          'Köydeki 42 bambu tabure üreticisinin tefecilere mahkum olmasının tek nedeni toplamda sadece 27 dolarlık hammadde sermayesine sahip olmamalarıydı. Yunus cebinden bu 27 doları çıkarıp kadınlara faizsiz borç verdi; tüm borç kuruşu kuruşuna geri ödendi. Geleneksel bankalara gidip yoksullara kredi vermelerini istediğinde “teminatları yok, kredi verilmez” yanıtını aldı. Bunun üzerine kendi kefaletiyle kredi alıp köylülere dağıttı ve 1983’te yoksulların hissedarı olduğu Grameen Bank’ı kurdu.',
      },
      {
        heading: '3. Kadınlara Güvenen Dayanışma Modeli ve Nobel Barış Ödülü',
        content:
          'Grameen Bank geleneksel bankacılığın tam tersi ilkelerle çalıştı: teminat istemedi, kredi alanların yüzde 97’sini aile refahını önceliklendiren kadınlar oluşturdu ve borçlular beş kişilik dayanışma gruplarıyla birbirini destekledi. Sonuç ekonomi dünyasını şaşırttı: geri ödeme oranı büyük ticari bankaların bile üzerine çıkarak yüzde 97’yi aştı. 2006 yılında Yunus ve Grameen Bank, tabandan ekonomik ve sosyal kalkınma yarattıkları için Nobel Barış Ödülü’ne layık görüldü.',
      },
      {
        heading: '4. Sosyal İşletme Modeli ve Küresel Mikrofinans Mirası',
        content:
          'Yunus yalnızca bankacılıkla yetinmedi; Danone, Veolia ve Telenor gibi devlerle ortaklık kurarak “sosyal işletme” (kâr maksimizasyonu yerine toplumsal problem çözmeye odaklı, kendi kendine yeten şirket) kavramını küresel literatüre soktu. Grameen modeli 100’den fazla ülkede uygulanarak milyonlarca insanın yoksulluk sınırının üzerine çıkmasına kapı araladı.',
      },
    ],
    turningPoint:
      'Jobra köyünde 42 kadına cebinden verdiği 27 dolarlık mikro kredinin tamamının geri ödenmesiyle yoksulların “kredibilitesiz” olduğu dogmasını yıkması.',
    setbackOvercome:
      'Geleneksel bankaların “teminatsız kredi batar” alaylarına ve bürokratik dirençlere rağmen sahada kanıtlanmış bir finansal model inşa etmesi.',
    careerTimeline: [
      {
        year: '1971',
        title: 'Ekonomi Doktorası',
        detail: 'Vanderbilt Üniversitesi’nden doktorasını alıp yeni bağımsız Bangladeş’e döndü.',
      },
      {
        year: '1976',
        title: 'Jobra Köyü ve 27 Dolarlık Deney',
        detail: '42 zanaatkara cebinden mikro kredi vererek ilk modeli sahada test etti.',
      },
      {
        year: '1983',
        title: 'Grameen Bank’ın Kuruluşu',
        detail: 'Yoksulların %90 hissesine sahip olduğu bağımsız köy bankası resmen açıldı.',
      },
      {
        year: '2006',
        title: 'Nobel Barış Ödülü',
        detail: 'Mikrofinans ile yoksullukla mücadeledeki küresel etkisiyle Nobel kazandı.',
      },
    ],
    signatureQuote:
      'Yoksulluk yoksul insanlar tarafından yaratılmadı; onu yaratan, bizim inşa ettiğimiz kurumlar ve politikalardır.',
    cvAndCareerLessons: [
      {
        title: 'Sahaya İnip İlk Elden Gözlem Yap',
        detail:
          'Masabaşı varsayımlar yerine gerçek kullanıcıyla konuşmak en büyük inovasyon kaynağıdır. Projelerinde saha araştırması ve kullanıcı görüşmelerini belirt.',
      },
      {
        title: 'Varsayımları Tersine Çeviren Küçük Pilotlar Başlat',
        detail:
          '27 dolarlık bir pilot, milyarlarca dolarlık bir sistemi kanıtlamaya yetti. Büyük fikirlerini küçük, ölçülebilir pilot projelerle doğrula.',
      },
      {
        title: 'Sosyal Etkiyi Ölçülebilir Finansal Sürdürülebilirlikle Birleştir',
        detail:
          'Gönüllülük ve sosyal sorumluluk projelerini CV’nde sadece “katıldım” diye değil, ulaşılan kişi sayısı ve kalıcı etkiyle anlat.',
      },
    ],
    keyTraits: ['Empatik İnovasyon', 'Dogma Kırıcılık', 'Sosyal Girişimcilik'],
  },
  {
    id: 'katalin-kariko',
    accessionNo: '41',
    name: 'Katalin Karikó',
    monogram: 'KK',
    role: 'Nobel Ödüllü Biyokimyacı & Eski BioNTech SVP',
    company: 'Pennsylvania Üniv. / BioNTech',
    sector: 'bilim-saglik',
    sectorLabel: 'Bilim, Sağlık ve Sosyal Etki',
    country: 'Macaristan / ABD',
    era: '1955–Günümüz',
    birthInfo: '17 Ocak 1955, Szolnok, Macaristan',
    education: 'Szeged Üniversitesi (Biyoloji & Biyokimya Doktorası)',
    readTimeMinutes: 6,
    accentHex: '#7C2D12',
    plateTheme: 'bronze',
    headline: 'Kadrosu Düşürülen, Fonları Reddedilen Ama 40 Yıl mRNA’dan Vazgeçmeyip Nobel Kazanan Bilim İnsanı',
    netImpactStat: '2023 Nobel Tıp Ödülü ve tüm modern mRNA aşılarının temelini oluşturan nükleozit modifikasyonu',
    shortSummary:
      '1985’te kızının oyuncak ayısına 1.200 dolar saklayarak Macaristan’dan ABD’ye göç eden Karikó, yıllarca araştırma fonu alamadı ve üniversitede rütbesi düşürüldü; ancak 2005’teki keşfi insanlığı pandemiden kurtardı.',
    biographyChapters: [
      {
        heading: '1. Kasap Dükkanından Oyuncak Ayı İçindeki Göç Yolculuğuna',
        content:
          'Katalin Karikó, Macaristan’ın küçük Kisújszállás kasabasında akarsuyu olmayan bir evde bir kasabın kızı olarak büyüdü. Bilime olan tutkusuyla Szeged Üniversitesi’nde biyokimya doktorası yaptı ve 1978’de o dönem kimsenin ilgilenmediği mRNA üzerine çalışmaya başladı. 1985’te laboratuvarı fon kaybettiğinde, ailesinin arabasını karaborsada satıp elde ettikleri 1.200 sterlini iki yaşındaki kızının oyuncak ayısının içine dikerek tek yön biletle ABD’ye göç etti.',
      },
      {
        heading: '2. Reddedilen Hibeler, Rütbe Düşürme ve Vazgeçilmeyen Masa Başı',
        content:
          'Pennsylvania Üniversitesi’nde mRNA’nın ilaç olarak kullanılabileceğine dair yazdığı tüm hibe başvuruları reddedildi çünkü yapay mRNA vücuda verildiğinde şiddetli bağışıklık iltihabına yol açıyordu. 1995’te üniversite yönetimi onu profesörlük yolundan çıkardı, maaşını düşürdü ve laboratuvarını küçülttü; aynı hafta kanser şüphesiyle ameliyat oldu. Buna rağmen laboratuvardan ayrılmadı, hafta sonları dahil her gün deneylerini tek başına sürdürdü.',
      },
      {
        heading: '3. Fotokopi Makinesi Başındaki Tesadüf ve 2005 Çığır Açan Keşfi',
        content:
          '1997’de üniversitenin fotokopi makinesinin başında sıra beklerken immünolog Drew Weissman ile tanıştı. İkili, mRNA’nın neden iltihap yarattığını araştırırken 2005’te kritik sırrı çözdü: mRNA’daki üridin molekülünü psödoüridin ile değiştirdiklerinde bağışıklık sistemi alarm vermiyor ve hücre istenen proteini güvenle üretiyordu. Saygın Nature ve Science dergileri makaleyi reddetti; ancak makale Immunity dergisinde yayımlandı ve gelecekteki tüm mRNA tıbbının anahtarı oldu.',
      },
      {
        heading: '4. BioNTech Yılları ve 2023 Nobel Tıp Ödülü',
        content:
          '2013’te üniversiteden ayrılıp o dönem web sitesi bile olmayan küçük Alman şirketi BioNTech’e kıdemli başkan yardımcısı olarak katıldı. Yedi yıl sonra COVID-19 pandemisi patlak verdiğinde hem BioNTech/Pfizer hem de Moderna aşıları doğrudan Karikó ve Weissman’ın 2005 keşfi üzerine inşa edildi. Yıllarca görmezden gelinen Karikó, 2023’te Nobel Fizyoloji veya Tıp Ödülü’nü kazanarak sabrın ve bilimsel inancın en güçlü sembollerinden biri oldu.',
      },
    ],
    turningPoint:
      '1997’de fotokopi makinesi başında Drew Weissman ile tanışıp 2005’te mRNA’nın bağışıklık reaksiyonunu ortadan kaldıran nükleozit modifikasyonunu bulması.',
    setbackOvercome:
      'Onlarca hibe reddi, 1995’te akademik rütbesinin düşürülmesi ve prestijli dergilerin çığır açan makalesini geri çevirmesi.',
    careerTimeline: [
      {
        year: '1985',
        title: 'ABD’ye Göç',
        detail: 'Oyuncak ayıya saklanan 1.200 sterlinlik birikimle Temple Üniversitesi’ne gitti.',
      },
      {
        year: '1995',
        title: 'En Zor Kariyer Yılı',
        detail: 'Pennsylvania Üniversitesi’nde kadrosu düşürüldü ama mRNA araştırmasını bırakmadı.',
      },
      {
        year: '2005',
        title: 'Tarihi mRNA Keşfi',
        detail: 'Drew Weissman ile psödoüridin modifikasyonunu yayımlayarak mRNA tıbbının önünü açtı.',
      },
      {
        year: '2013',
        title: 'BioNTech Katılımı',
        detail: 'Klinik mRNA geliştirme ekibine liderlik etmek üzere Almanya ve ABD arasında çalıştı.',
      },
      {
        year: '2023',
        title: 'Nobel Tıp Ödülü',
        detail: 'COVID-19 aşılarını mümkün kılan keşfiyle dünyanın en prestijli bilim ödülünü kazandı.',
      },
    ],
    signatureQuote:
      'Kontrol edemediğiniz reddedilmelere enerji harcamayın; bütün odağınızı bir sonraki deneyde neyi daha iyi yapabileceğinize verin.',
    cvAndCareerLessons: [
      {
        title: 'Unvan Değil, Çözdüğün Problem Seni Tanımlar',
        detail:
          'Karikó yıllarca düşük bir akademik unvanla çalıştı ama tüm endüstrinin temel problemini çözdü. CV’nde unvanlardan çok yarattığın gerçek teknik kırılımları anlat.',
      },
      {
        title: 'Disiplinlerarası Merak Beklenmedik Kapılar Açar',
        detail:
          'Bir biyokimyacının bir immünologla kurduğu sohbet Nobel getirdi. Farklı departmanlarla yürüttüğün ortak projeleri özellikle vurgula.',
      },
      {
        title: 'Uzun Soluklu Dayanıklılık',
        detail:
          'Kariyerdeki geçici geri adımlar son değil, derinleşme fırsatıdır. Zorlu bir projeyi nasıl ayağa kaldırdığını mülakatlarda net verilerle anlat.',
      },
    ],
    keyTraits: ['Sarsılmaz Azim', 'Bilimsel Tutku', 'Ödünsüz Odak'],
  },
  {
    id: 'richard-branson',
    accessionNo: '42',
    name: 'Richard Branson',
    monogram: 'RB',
    role: 'Kurucu',
    company: 'Virgin Group',
    sector: 'bilim-saglik',
    sectorLabel: 'Bilim, Sağlık ve Sosyal Etki',
    country: 'Birleşik Krallık',
    era: '1950–Günümüz',
    birthInfo: '18 Temmuz 1950, Blackheath, Londra, Birleşik Krallık',
    education: 'Stowe School (16 yaşında kendi dergisini kurmak için ayrıldı)',
    readTimeMinutes: 6,
    accentHex: '#B91C1C',
    plateTheme: 'burgundy',
    headline: 'Disleksiyle Okuldan Ayrılıp Müzikten Havacılığa ve Ticari Uzay Uçuşuna 400’den Fazla Şirket Kuran Seri Girişimci',
    netImpactStat: '40’tan fazla ülkede müzik, havayolu, telekom, sağlık ve Virgin Galactic uzay ekosistemi',
    shortSummary:
      'Okul müdürünün “ya hapse girersin ya milyoner olursun” dediği disleksik genç Richard Branson, bir telefon kulübesinden yönettiği öğrenci dergisiyle başlayıp Virgin markasını dünyadaki en çok yönlü tüketici imparatorluğuna dönüştürdü.',
    biographyChapters: [
      {
        heading: '1. Disleksi, 16 Yaşında Kurulan Student Dergisi ve İlk Plak Dükkanı',
        content:
          'Londra’da doğan Richard Branson, çocukluğunda disleksi nedeniyle geleneksel sınav sisteminde ciddi zorluklar yaşadı. 16 yaşında okulu bırakıp gençlerin sesini duyuran Student dergisini kurdu; derginin finansmanını sağlamak için telefon kulübelerinden büyük şirketlerin reklam departmanlarını aradı. 1970’te posta yoluyla indirimli plak satmaya başlayınca işlere yeni giren ekip oldukları için markaya “Virgin” adını verdi.',
      },
      {
        heading: '2. Virgin Records ve Riskli Bahislerle Büyüyen Müzik İmparatorluğu',
        content:
          'Branson, Londra’da gençlerin minderlerde oturup kulaklıkla albüm dinleyebildiği farklı bir plak mağazası açtı ve ardından Virgin Records şirketini kurdu. 1973’te diğer tüm plak şirketlerinin reddettiği Mike Oldfield’ın enstrümantal “Tubular Bells” albümünü yayımladı; albüm milyonlarca satarak şirketin ilk büyük servetini yarattı. Sex Pistols, Culture Club ve The Rolling Stones gibi isimlerle Virgin Records bağımsız bir dev haline geldi.',
      },
      {
        heading: '3. İptal Edilen Bir Uçuşun Doğurduğu Virgin Atlantic ve Havacılık Savaşı',
        content:
          '1984’te Porto Riko’dan Britanya Virjin Adaları’na uçuşu iptal olunca Branson bir charter uçağı kiraladı, kara tahtaya “Virgin Airlines — Tek Yön 39 Dolar” yazıp diğer yolculara bilet sattı. Kısa süre sonra Boeing’den kiraladığı tek bir 747 ile Virgin Atlantic’i kurdu. British Airways’in sert rekabetine karşı havayolunu ayakta tutmak için 1992’de göz bebeği Virgin Records’u 1 milyar dolara sattı ve müşteri deneyimiyle havacılıkta standartları değiştirdi.',
      },
      {
        heading: '4. Virgin Galactic, İklim Girişimleri ve İnsan Odaklı Kültür',
        content:
          'Branson telekom, tren, fitness ve sağlık sektörlerinin ardından 2004’te ticari uzay uçuşu şirketi Virgin Galactic’i kurdu ve 2021’de kendi uzay aracıyla uzayın sınırına uçtu. “Önce çalışanlarına iyi bak, onlar da müşterilere iyi bakar” felsefesini iş dünyasına yerleştirdi ve Virgin Unite vakfıyla yenilenebilir enerji ile girişimcilik destek programlarına odaklandı.',
      },
    ],
    turningPoint:
      'İptal olan bir uçuşta kara tahtayla bilet satıp Virgin Atlantic fikrini bulması ve 1992’de Virgin Records’u satarak havayolunu kurtarması.',
    setbackOvercome:
      'Disleksi nedeniyle eğitim sisteminde dışlanması, Virgin Cola ve Virgin Brides gibi onlarca başarısız girişime rağmen cesaretini hiç kaybetmemesi.',
    careerTimeline: [
      {
        year: '1966',
        title: 'Student Dergisi',
        detail: '16 yaşında okulu bırakıp ilk medya girişimini kurdu.',
      },
      {
        year: '1970–1973',
        title: 'Virgin Records & Tubular Bells',
        detail: 'Postayla plak satışından küresel müzik şirketine sıçradı.',
      },
      {
        year: '1984',
        title: 'Virgin Atlantic Kuruluşu',
        detail: 'Tek bir kiralık Boeing 747 ile dev havayollarına meydan okudu.',
      },
      {
        year: '2004–2021',
        title: 'Virgin Galactic & Uzay Uçuşu',
        detail: 'Ticari uzay turizmine öncülük etti ve 2021’de uzay sınırına ulaştı.',
      },
    ],
    signatureQuote:
      'Müşteriler önce gelmez; önce çalışanlar gelir. Çalışanlarınıza iyi bakarsanız, onlar müşterilerinize harika bakar.',
    cvAndCareerLessons: [
      {
        title: 'Müşteri Acısını Fırsata Çeviren İnisiyatifler',
        detail:
          'Kötü bir deneyimi şikayet etmek yerine nasıl iyileştirebileceğini düşünmek liderlik işaretidir. Süreç iyileştirme hikayelerini CV’nde öne çıkar.',
      },
      {
        title: 'Farklı Düşünme Biçimini Güce Dönüştür',
        detail:
          'Branson disleksiyi basitleştirme ve delegasyon süper gücüne çevirdi. Kendi çalışma tarzının güçlü yanlarını özgüvenle konumlandır.',
      },
      {
        title: 'Kontrollü Aşağı Yönlü Risk Yönetimi',
        detail:
          'Branson ilk uçağı alırken bir yıl sonra iade etme maddesi koydurdu. İddialı projelerde riskleri nasıl sınırladığını anlatmak profesyonellik gösterir.',
      },
    ],
    keyTraits: ['Maceracı Marka Cesareti', 'Çalışan Önceliği', 'Müşteri Deneyimi'],
  },

  // =========================================================================
  // SEKTÖR 7: TÜRKİYE’DEN DÜNYAYA (43–50)
  // =========================================================================
  {
    id: 'hamdi-ulukaya',
    accessionNo: '43',
    name: 'Hamdi Ulukaya',
    monogram: 'HU',
    role: 'Kurucu & CEO',
    company: 'Chobani',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye / ABD',
    era: '1972–Günümüz',
    birthInfo: '26 Ekim 1972, İliç, Erzincan, Türkiye',
    education: 'Ankara Üniversitesi (Siyaset Bilimi) · SUNY Albany (İşletme Dersleri)',
    readTimeMinutes: 7,
    accentHex: '#15803D',
    plateTheme: 'forest',
    headline: 'Erzincan Yaylalarından Çıkıp Kapanan Bir Fabrikayla ABD’nin Bir Numaralı Yoğurt Markasını Kuran Girişimci',
    netImpactStat: 'ABD süzme yoğurt pazarında liderlik, 10 milyar dolarlık değerleme ve çalışanlara %10 hisse dağıtımı',
    shortSummary:
      'İngilizce öğrenmek için 1994’te cebinde 3.000 dolarla ABD’ye giden Erzincanlı Hamdi Ulukaya, çöp kutusundan çıkardığı bir ilanla kapanmış bir yoğurt fabrikasını satın aldı ve beş yılda 1 milyar dolar ciroya ulaştı.',
    biographyChapters: [
      {
        heading: '1. Erzincan Yaylalarından 3.000 Dolarla New York’a',
        content:
          '1972’de Erzincan’ın İliç ilçesinde hayvancılıkla uğraşan bir ailede doğan Hamdi Ulukaya, çocukluğunu Fırat Nehri kıyısındaki yaylalarda süt, peynir ve yoğurt kültürünün içinde geçirdi. Ankara Üniversitesi’nde siyaset bilimi okuduktan sonra 1994 yılında İngilizce öğrenmek amacıyla cebinde yaklaşık 3.000 dolarla ABD’ye gitti. Bir süre New York’un kuzeyindeki çiftliklerde çalıştı; babasının ziyareti sırasında Amerika’daki beyaz peyniri beğenmemesi üzerine küçük bir peynir atölyesi (Euphrates) kurarak ilk gıda tecrübesini kazandı.',
      },
      {
        heading: '2. Çöp Kutusundan Çıkan İlan ve 18 Aylık Mükemmel Reçete Arayışı',
        content:
          '2005 yılında masasına gelen posta broşürleri arasında Kraft Foods’un 84 yıllık kapalı bir yoğurt fabrikasını satışa çıkardığını gördü. İlk başta kağıdı çöpe attı ama ertesi gün geri alıp fabrikayı görmeye gitti. Küçük İşletme İdaresi (SBA) kredisiyle 700 bin dolara fabrikayı satın aldı, kapanan tesisten dört eski çalışanı ve Türkiye’den bir yoğurt ustasını ekibine kattı. 18 ay boyunca duvarları bizzat boyayarak koruyucusuz, gerçek sütten kalın kıvamlı yoğurt reçetesini mükemmelleştirdi.',
      },
      {
        heading: '3. Orta Raftan ABD Pazar Liderliğine: Chobani Devrimi',
        content:
          '2007’de “çoban” kelimesinden esinlenerek adını koyduğu Chobani piyasaya çıktığında pazarlama bütçesi yoktu. Büyük süpermarketlerin “gurme reyonu” teklifini reddetti ve doğrudan sıradan süt ürünleri reyonuna girmek için ısrar etti; ayrıca tüketicilerle sosyal medyada bizzat konuştu. İlk sevkiyattan sadece beş yıl sonra Chobani yıllık 1 milyar doların üzerinde satışa ulaşarak ABD’de süzme yoğurdun pazar payını yüzde 1’den yüzde 50’nin üzerine taşıdı.',
      },
      {
        heading: '4. “Anti-CEO” Anlayışı, Çalışan Ortaklığı ve Tent Vakfı',
        content:
          'Ulukaya başarısını yalnızca finansal rakamlarla ölçmedi. 2016 yılında tüm tam zamanlı Chobani çalışanlarına şirket hisselerinin yüzde 10’unu ücretsiz dağıtarak iş dünyasında emsalsiz bir adım attı. Fabrikalarında mültecilere istihdam sağladı, kurduğu Tent Partnership for Refugees vakfıyla yüzlerce küresel şirketi mülteci istihdamına dahil etti ve 2017’de Türkiye’deki genç girişimcileri desteklemek için Hamdi Ulukaya Girişimi’ni (HUG) başlattı.',
      },
    ],
    turningPoint:
      'Çöpe attığı fabrika satış ilanını ertesi gün geri alıp SBA kredisiyle kapatılan Kraft tesisini satın alması ve ürünü niş raflar yerine ana süt reyonuna koyması.',
    setbackOvercome:
      'Sıfır reklam bütçesi, göçmen girişimci olarak finansman zorluğu ve milyar dolarlık gıda devlerinin raf hakimiyetine karşı ürün kalitesiyle kazanması.',
    careerTimeline: [
      {
        year: '1994',
        title: 'ABD’ye Göç',
        detail: 'İngilizce öğrenmek için Erzincan ve Ankara’dan New York’a taşındı.',
      },
      {
        year: '2005',
        title: 'Kapanan Fabrikanın Satın Alınması',
        detail: 'SBA kredisiyle New Berlin’deki eski Kraft yoğurt tesisini devraldı.',
      },
      {
        year: '2007',
        title: 'İlk Chobani Sevkiyatı',
        detail: 'Long Island’daki küçük bir markete ilk 300 kasa Chobani teslim edildi.',
      },
      {
        year: '2012',
        title: '1 Milyar Dolar Ciro & Pazar Liderliği',
        detail: 'Sadece 5 yılda ABD’nin en çok satan yoğurt markası oldu.',
      },
      {
        year: '2016–Günümüz',
        title: 'Çalışan Hisseleri & Küresel Etki',
        detail: 'Şirketin %10’unu çalışanlarla paylaştı ve Tent Vakfı ile sosyal liderliğe öncülük etti.',
      },
    ],
    signatureQuote:
      'Bir işletmenin amacı yalnızca kâr etmek değil; dokunduğu toplumu, çalışanlarını ve dünyayı daha iyi bir yer yapmaktır.',
    cvAndCareerLessons: [
      {
        title: 'Kültürel Mirasını Küresel Farklılaştırıcıya Çevir',
        detail:
          'Ulukaya memleketinin yoğurt geleneğini ABD pazarında kategori yaratmak için kullandı. Kendi özgün geçmişini ve farklı bakış açını CV’nde avantaj olarak sun.',
      },
      {
        title: 'Sahada Ellerini Kirleten Liderlik',
        detail:
          'Fabrika duvarını boyamaktan paketleme hattına kadar her detayı bilmek ekibin saygısını kazandırır. Operasyonel deneyimini somut örneklerle yaz.',
      },
      {
        title: 'Paylaşılan Başarı Kültürü',
        detail:
          'Ekibini sahiplenen ve başkalarını büyüten profesyoneller uzun vadede en güvenilir yöneticilere dönüşür.',
      },
    ],
    keyTraits: ['İnsan Odaklı Liderlik', 'Ürün Kalitesi Tutkusu', 'Toplumsal Sorumluluk'],
  },
  {
    id: 'eren-bali',
    accessionNo: '44',
    name: 'Eren Bali',
    monogram: 'EB',
    role: 'Kurucu Ortak & CEO',
    company: 'Udemy & Carbon Health',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye / ABD',
    era: '1984–Günümüz',
    birthInfo: '1984, Durulova, Malatya, Türkiye',
    education: 'Orta Doğu Teknik Üniversitesi (ODTÜ — Bilgisayar Mühendisliği & Matematik)',
    readTimeMinutes: 6,
    accentHex: '#1D4ED8',
    plateTheme: 'lapis',
    headline: 'Malatya’nın Bir Köy Okulundan Çıkıp Silikon Vadisi’nde İki Milyar Dolarlık Unicorn Kuran Mühendis',
    netImpactStat: 'Udemy’de 70 milyondan fazla öğrenci ve Carbon Health ile 3 milyar doları aşan ikinci unicorn başarısı',
    shortSummary:
      'Tek sınıflı bir köy okulunda büyüyüp internet sayesinde Uluslararası Matematik Olimpiyatı gümüş madalyası kazanan Eren Bali, 58 yatırımcıdan ret yemesine rağmen Udemy’yi kurdu, ardından sağlık teknolojisinde ikinci devini yarattı.',
    biographyChapters: [
      {
        heading: '1. Malatya’da Tek Sınıflı Köy Okulu ve İnternetin Açtığı Kapı',
        content:
          'Eren Bali, Malatya’nın kayısı bahçeleriyle çevrili küçük Durulova köyünde, beş sınıfın aynı odada eğitim gördüğü bir köy okulunda büyüdü. Ailesi köye internet bağlantısı kurduğunda hayatı kökten değişti: dünya genelindeki matematik problemlerine ve eğitim kaynaklarına erişerek 2001 Uluslararası Matematik Olimpiyatı’nda gümüş madalya kazandı. Ardından ODTÜ’de hem Bilgisayar Mühendisliği hem Matematik çift anadal yaptı.',
      },
      {
        heading: '2. 58 Yatırımcı Reddi ve Udemy’nin Doğuşu',
        content:
          'Kendi hayatı çevrimiçi öğrenme sayesinde değiştiği için “herkesin istediği konuda ders verip öğrenebileceği” bir platform hayal etti. İlk denemesi Knowband Türkiye’de tutmayınca Oktay Çağlar ve Gagan Biyani ile Silikon Vadisi’ne taşınıp Udemy’yi kurdu. Ancak 2010’da Silikon Vadisi’ndeki yatırımcılar fikre inanmadı: Bali tam 58 yatırımcıdan üst üste ret cevabı aldı. Pes etmek yerine üç ayda 1.000 eğitmen ve 10.000 öğrenci kazanarak pazarda ürünün çalıştığını kanıtladı ve ilk 1 milyon dolarlık yatırımı aldı.',
      },
      {
        heading: '3. Küresel Eğitim Pazar Yeri ve Halka Arz',
        content:
          'Udemy, üniversite kampüslerine hapsolmuş eğitimi demokratikleştirerek dünyanın dört bir yanından yazılım, tasarım, finans ve kişisel gelişim uzmanlarını milyonlarca öğrenciyle buluşturdu. Şirket 2021 yılında Nasdaq borsasında halka açıldı ve milyarlarca dolarlık bir küresel eğitim ekosistemine dönüştü.',
      },
      {
        heading: '4. Annesinin Hastalığından Doğan İkinci Unicorn: Carbon Health',
        content:
          'Udemy’yi büyüttükten sonra annesinin karmaşık sağlık sorunları sırasında tıbbi kayıtların ve hastane süreçlerinin ne kadar dağınık olduğunu bizzat yaşadı. 2015’te teknoloji destekli modern klinikler ağı Carbon Health’i kurdu. Pandemi döneminde ABD’nin en hızlı ölçeklenen sağlık girişimlerinden biri olan Carbon Health de milyar dolarlık unicorn değerlemesine ulaşarak Bali’yi Silikon Vadisi’nde iki farklı sektörde unicorn kuran nadir girişimciler arasına soktu.',
      },
    ],
    turningPoint:
      '58 yatırımcı reddinin ardından sunum yapmayı bırakıp 6 ayda 10.000 kullanıcıya ulaşarak Udemy’nin talebini gerçek verilerle kanıtlaması.',
    setbackOvercome:
      'İlk girişiminin başarısız olması, kırsal bölgede sınırlı eğitim imkanları ve Silikon Vadisi’nde 58 kez reddedilmesi.',
    careerTimeline: [
      {
        year: '2001',
        title: 'Uluslararası Matematik Olimpiyatı',
        detail: 'Köy okulundan internetle hazırlanıp gümüş madalya kazandı.',
      },
      {
        year: '2005',
        title: 'ODTÜ Çift Anadal Mezuniyeti',
        detail: 'Bilgisayar Mühendisliği ve Matematik bölümlerinden mezun oldu.',
      },
      {
        year: '2010',
        title: 'Udemy’nin Kuruluşu',
        detail: '58 ret sonrası organik büyümeyle ilk yatırımı alıp küresel eğitim pazar yerini kurdu.',
      },
      {
        year: '2015–2021',
        title: 'Carbon Health & Nasdaq Halka Arzı',
        detail: 'Carbon Health ile ikinci unicorn’unu kurdu, Udemy Nasdaq’ta halka açıldı.',
      },
    ],
    signatureQuote:
      'İnternet bana köyümdeki küçük okuldan dünyaya açılan kapıyı verdi; tüm kariyerim o kapıyı herkes için açık tutmak üzerine kurulu.',
    cvAndCareerLessons: [
      {
        title: 'Reddedildiğinde Slaytı Değil, Traksiyonu Büyüt',
        detail:
          '58 ret sonrası Bali yatırımcı ikna etmek yerine gerçek kullanıcı kazandı. İş başvurularında da iddialı sözler yerine canlı proje linki ve kullanıcı sayısı göster.',
      },
      {
        title: 'Kendi Yaşadığın Sorunu Ürüne Dönüştür',
        detail:
          'Hem Udemy hem Carbon Health kurucusunun kendi hayatındaki gerçek acılardan doğdu. Portfolyonda gerçek sorun çözen projelere yer ver.',
      },
      {
        title: 'Kendi Kendine Öğrenme (Self-Learning) Kası',
        detail:
          'Eren Bali’nin başarısının temeli internetten kendi kendine öğrenme disipliniydi. Sertifikalarını ve kendi geliştirdiğin projeleri gururla vurgula.',
      },
    ],
    keyTraits: ['Yüksek Dayanıklılık', 'Seri Girişimcilik', 'Eğitim & Sağlık Vizyonu'],
  },
  {
    id: 'vehbi-koc',
    accessionNo: '45',
    name: 'Vehbi Koç',
    monogram: 'VK',
    role: 'Kurucu',
    company: 'Koç Holding',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye',
    era: '1901–1996',
    birthInfo: '20 Temmuz 1901, Ankara, Türkiye',
    education: 'Ankara İdadisi (Lise eğitiminin ardından 16 yaşında ticarete atıldı)',
    readTimeMinutes: 7,
    accentHex: '#9A3412',
    plateTheme: 'bronze',
    headline: 'Ankara’daki Küçük Bir Bakkal Dükkanından Türkiye’nin En Büyük Sanayi ve Kurumsal Holdingini Kuran Öncü',
    netImpactStat: 'Türkiye ihracatının yaklaşık %7’sini üreten, 120 binden fazla çalışanlı küresel sanayi ekosistemi',
    shortSummary:
      '1917’de babasının Ankara’da açtığı küçük bakkal dükkanında ticarete başlayan Vehbi Koç, genç Cumhuriyet’in inşa sürecinde kurumsallaşma, sanayileşme ve uluslararası ortaklık kültürünü Türkiye’ye yerleştirdi.',
    biographyChapters: [
      {
        heading: '1. 1917 Ankara’sında Bakkal Dükkanı ve İlk Ticari Disiplin',
        content:
          '1901 yılında Ankara’da doğan Vehbi Koç, 16 yaşındayken babasının kendisi için açtığı küçük bakkal dükkanında şeker, zeytin, lastik ayakkabı ve makarna satarak iş hayatına adım attı. Genç Ankara’nın başkent ilan edilmesiyle kentin hızla büyüdüğünü fark etti; sıradan bir esnaf olarak kalmak yerine inşaat malzemeleri, hırdavat ve taahhüt işlerine yöneldi. 1926’da Koçzade Ahmet Vehbi firmasını tescil ettirdi.',
      },
      {
        heading: '2. Uluslararası Temsilcilikler ve Sanayiye Geçiş Cesareti',
        content:
          '1928’de henüz 27 yaşındayken Ford Motor Company ve Standard Oil gibi Amerikan devlerinin Türkiye temsilciliklerini aldı. Ancak sadece ithalat yaparak kalıcı değer üretilemeyeceğini gördü ve 1940’ların sonundan itibaren yerli üretime yöneldi. General Electric ile ampul fabrikası kurdu, 1955’te Arçelik’i, 1959’da Otosan’ı (ilk yerli otomobil Anadol ve Ford üretimi), ardından TürkTraktör, Aygaz ve Tofaş’ı hayata geçirerek Türkiye’nin modern sanayi temelini attı.',
      },
      {
        heading: '3. 1963’te Kurumsallaşma Devrimi: Türkiye’nin İlk Holdingi',
        content:
          'Vehbi Koç’u döneminin diğer tüccarlarından ayıran en büyük vizyon, aile şirketini kişilere bağlı kalmaktan kurtarmasıydı. 1963 yılında Türkiye’nin ilk holding yapısı olan Koç Holding’i kurdu. Profesyonel yöneticilere yetki devretti, yazılı bütçe ve denetim sistemlerini yerleştirdi. “Benden sonra da yaşayacak kurumlar kurmalıyım” ilkesiyle şirketlerin sürdürülebilirliğini güvence altına aldı.',
      },
      {
        heading: '4. Vehbi Koç Vakfı, Eğitim ve Sağlık Mirası',
        content:
          '1969 yılında Türkiye’nin ilk özel vakfı olan Vehbi Koç Vakfı’nı kurarak servetinin önemli bölümünü topluma geri verdi. Koç Okulları, Koç Üniversitesi, Amerikan Hastanesi ve Sadberk Hanım Müzesi gibi kalıcı kurumlar bugün hâlâ binlerce gence eğitim ve sağlık sunuyor. Koç’un yaşamı, tutumluluk, yazılı planlama ve kurumsal güvenin nesiller boyu süren gücünü gösterir.',
      },
    ],
    turningPoint:
      'İthalat ticaretinden vazgeçip 1950’lerde Arçelik ve Otosan ile yerli sanayi üretimine geçmesi ve 1963’te Türkiye’nin ilk holding yapısını kurması.',
    setbackOvercome:
      'İkinci Dünya Savaşı kıtlıkları, döviz krizleri ve Türkiye’de sıfırdan sanayi altyapısı olmayan dönemde tedarik zincirlerini bizzat kurması.',
    careerTimeline: [
      {
        year: '1917',
        title: 'İlk Bakkal Dükkanı',
        detail: '16 yaşında Ankara Karaoğlan Caddesi’nde ticarete başladı.',
      },
      {
        year: '1928',
        title: 'Ford & Mobil Temsilcilikleri',
        detail: 'Uluslararası devlerle ilk kurumsal iş birliklerini başlattı.',
      },
      {
        year: '1955–1959',
        title: 'Arçelik & Otosan',
        detail: 'Türkiye’de beyaz eşya ve otomotiv sanayisinin temellerini attı.',
      },
      {
        year: '1963',
        title: 'Koç Holding’in Kuruluşu',
        detail: 'Türkiye’nin ilk holding modeliyle kurumsal yönetim çağını başlattı.',
      },
      {
        year: '1969',
        title: 'Vehbi Koç Vakfı',
        detail: 'Eğitim, sağlık ve kültür alanında Türkiye’nin ilk özel vakfını kurdu.',
      },
    ],
    signatureQuote:
      'En önemli sermayemiz insan kaynağımızdır; devletim ve ülkem var oldukça ben de varım.',
    cvAndCareerLessons: [
      {
        title: 'Yazılı Planlama ve Süreç Disiplini',
        detail:
          'Vehbi Koç her toplantıda not alır, her hedefi bütçeye bağlardı. CV’nde işlerini nasıl sistematik ve ölçülebilir yönettiğini somutlaştır.',
      },
      {
        title: 'Güvenilirlik Uzun Vadeli En Büyük Sermayedir',
        detail:
          'Uluslararası şirketler ona güvendiği için ortaklık kurdu. Referanslarını, etik duruşunu ve sözünü tutan proje teslimlerini öne çıkar.',
      },
      {
        title: 'Kurumsal Sürdürülebilirlik Düşüncesi',
        detail:
          'Sadece günü kurtaran değil, senden sonra da çalışacak dokümantasyon ve sistemler kuran bir çalışan olmak seni hızla yöneticiliğe taşır.',
      },
    ],
    keyTraits: ['Kurumsallaşma Vizyonu', 'Sanayileşme Cesareti', 'Tasarruf ve Güven'],
  },
  {
    id: 'sakip-sabanci',
    accessionNo: '46',
    name: 'Sakıp Sabancı',
    monogram: 'SS',
    role: 'Eski Yönetim Kurulu Başkanı',
    company: 'Sabancı Holding',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye',
    era: '1933–2004',
    birthInfo: '7 Nisan 1933, Akçakaya, Kayseri, Türkiye',
    education: 'Lise eğitimini sağlık sorunları nedeniyle yarıda bıraktı; 12 üniversiteden fahri doktora aldı',
    readTimeMinutes: 6,
    accentHex: '#1E3A8A',
    plateTheme: 'lapis',
    headline: 'Adana Pamuk Fabrikasının Çıraklığından Uluslararası Sanayi Ortaklıkları ve Halkın Gönlünde Taht Kuran Liderliğe',
    netImpactStat: '60’tan fazla şirket, Toyota, Bridgestone ve DuPont ortaklıkları, Sabancı Üniversitesi ve 120’den fazla kalıcı eser',
    shortSummary:
      'Babasının kurduğu tekstil fabrikasında en alt kademeden başlayarak işi öğrenen Sakıp Sabancı, samimi iletişim dili, dünya devleriyle kurduğu sanayi ortaklıkları ve “kazandığını toplumla paylaşma” felsefesiyle Türkiye iş tarihine damga vurdu.',
    biographyChapters: [
      {
        heading: '1. Adana’da Çıraklıkla Başlayan İş Okulu',
        content:
          'Kayseri’de doğup Adana’da büyüyen Sakıp Sabancı, gençliğinde geçirdiği zatürre rahatsızlığı nedeniyle lise eğitimini tamamlayamadı. Ancak babası Hacı Ömer Sabancı’nın yanında pamuk alımından Bossa tekstil fabrikasındaki vardiya yönetimine kadar işin mutfağında yetişti. 1948’de Akbank’ta stajyer memur olarak çalıştı; patron oğlu olmasına rağmen işçilerle aynı yemekhanede oturup onların dilini ve sorunlarını yakından tanıdı.',
      },
      {
        heading: '2. Sabancı Holding ve Küresel Devlerle Eşit Ortaklıklar',
        content:
          '1966’da babasının vefatının ardından kardeşleriyle birlikte 1967’de Sabancı Holding’i kurdu ve 37 yıl boyunca yönetim kurulu başkanlığını yürüttü. Türkiye’de sanayiyi dünya standartlarına taşımak için Bridgestone (Brisa), Toyota (Toyotasa), DuPont (Kordsa), Philip Morris ve Carrefour gibi küresel liderlerle ortak fabrikalar kurdu. Özellikle Kordsa’nın dünya lastik güçlendirme teknolojilerinde küresel liderliğe yükselmesi, Türk sanayisinin dünyaya açılışının simgesi oldu.',
      },
      {
        heading: '3. “Sakıp Ağa” Samimiyeti ve Halkla İletişim Gücü',
        content:
          'Sakıp Sabancı, soğuk ve ulaşılmaz patron kalıbını tamamen yıktı. Sade Türkçesi, mizahı, kitapları (“İşte Hayatım”, “Bıraktığım Yerden Hayatım”) ve televizyon konuşmalarıyla gençlere girişimcilik, çok çalışma ve uluslararası rekabet kültürünü aşıladı. Hem fabrikadaki teknisyenle hem dünya liderleriyle aynı içtenlikle iletişim kurabilmesi onu Türkiye’nin en sevilen iş insanı yaptı.',
      },
      {
        heading: '4. Sabancı Vakfı, Sabancı Üniversitesi ve Sanat Mirası',
        content:
          '1974’te kurulan Sabancı Vakfı aracılığıyla Türkiye’nin dört bir yanında okullar, yurtlar, hastaneler, kültür merkezleri ve spor tesisleri inşa ettirdi. 1999’da eğitim hayatına başlayan Sabancı Üniversitesi ve Emirgan’daki Sakıp Sabancı Müzesi, onun “kazandıklarımızı bu toprakların insanlarıyla paylaşmalıyız” vizyonunun yaşayan anıtlarıdır.',
      },
    ],
    turningPoint:
      '1967’de aile şirketlerini Sabancı Holding çatısı altında toplayıp Japon, Amerikan ve Avrupalı sanayi devleriyle ortak üretim tesisleri kurması.',
    setbackOvercome:
      'Resmi üniversite diploması olmamasına rağmen ömür boyu öğrenme, yabancı danışmanlarla çalışma ve 12 üniversiteden fahri doktora kazanma azmi.',
    careerTimeline: [
      {
        year: '1948–1955',
        title: 'Akbank & Bossa Çıraklık Yılları',
        detail: 'Bankacılık ve tekstil fabrikasında en alt kademeden başlayarak yönetimi öğrendi.',
      },
      {
        year: '1967',
        title: 'Sabancı Holding’in Kuruluşu',
        detail: 'Kardeşleriyle birlikte holding yapısını kurup 37 yıl liderlik etti.',
      },
      {
        year: '1974',
        title: 'Sabancı Vakfı (VAKSA)',
        detail: 'Türkiye genelinde 120’den fazla eğitim ve kültür eseri kazandıran vakfı başlattı.',
      },
      {
        year: '1988–1994',
        title: 'Brisa & Toyotasa Ortaklıkları',
        detail: 'Bridgestone ve Toyota ile Türkiye’ye ileri Japon üretim teknolojisini getirdi.',
      },
      {
        year: '1999',
        title: 'Sabancı Üniversitesi',
        detail: 'Disiplinlerarası modern eğitim modeliyle uluslararası bir üniversite kurdu.',
      },
    ],
    signatureQuote:
      'Çalışmak, çalışmak, çalışmak; ama tek başına değil, doğru insanlarla el ele verip paylaşarak büyümek gerekir.',
    cvAndCareerLessons: [
      {
        title: 'Samimi ve Net İletişim En Güçlü Liderlik Aracıdır',
        detail:
          'Karmaşık jargon yerine herkesin anlayacağı netlikte konuşmak güven yaratır. CV’nde ve mülakatlarda başarılarını sade, anlaşılır ve dürüst anlat.',
      },
      {
        title: 'Diplomadan Fazlası: Sürekli Öğrenme Merakı',
        detail:
          'Sakıp Sabancı resmi üniversite eğitimi almadı ama uzmanları dinleyerek küresel standartları yakaladı. Eksik gördüğün alanları sürekli öğrenmeyle kapat.',
      },
      {
        title: 'İş Birliğine Açıklık',
        detail:
          'Dünyanın en iyileriyle ortak çalışmaktan çekinmemek büyümenin en hızlı yoludur. Takım projelerindeki rolünü ve kattığın sinerjiyi göster.',
      },
    ],
    keyTraits: ['İnsani Samimiyet', 'Uluslararası Ortaklık', 'Hayırseverlik'],
  },
  {
    id: 'nejat-eczacibasi',
    accessionNo: '47',
    name: 'Nejat Eczacıbaşı',
    monogram: 'NE',
    role: 'Kurucu',
    company: 'Eczacıbaşı Topluluğu & İKSV',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye',
    era: '1913–1993',
    birthInfo: '5 Ocak 1913, İzmir, Türkiye',
    education: 'Robert Kolej · Heidelberg Üniversitesi · Chicago Üniversitesi · Berlin Üniversitesi (Kimya Doktorası)',
    readTimeMinutes: 6,
    accentHex: '#7F1D1D',
    plateTheme: 'burgundy',
    headline: 'Kimya Doktorasıyla Türkiye’nin İlk Modern İlaç Fabrikasını ve İstanbul Kültür Sanat Vakfı’nı Kuran Aydın Sanayici',
    netImpactStat: 'VitrA, Selpak, modern yerli ilaç sanayisi ve 50 yılı aşan İstanbul Kültür Sanat Vakfı (İKSV) mirası',
    shortSummary:
      'Almanya ve ABD’de kimya doktorası yapıp 1939’da Türkiye’ye dönen Dr. Nejat Eczacıbaşı, küçük bir vitamin laboratuvarından Türkiye’nin ilk modern ilaç fabrikasını, dünya markası VitrA’yı ve İKSV’yi kurdu.',
    biographyChapters: [
      {
        heading: '1. İzmir’in İlk Türk Eczanesinden Berlin’deki Kimya Doktorasına',
        content:
          '1913 yılında İzmir’de Türkiye’nin ilk diploma sahibi Türk eczacılarından Süleyman Ferit Bey’in oğlu olarak doğdu. Robert Kolej’in ardından kimya eğitimi için Almanya’ya gitti; Heidelberg Üniversitesi’nden lisans, Chicago Üniversitesi’nden yüksek lisans ve 1937’de Berlin Üniversitesi’nden kimya doktorası aldı. İkinci Dünya Savaşı’nın ayak sesleri duyulurken 1939’da akademik kariyer tekliflerini bırakıp bilgisini ülkesinde sanayiye dönüştürmek için Türkiye’ye döndü.',
      },
      {
        heading: '2. Küçük Laboratuvardan 1952 Levent İlaç Fabrikasına',
        content:
          '1942 yılında İstanbul’da küçük bir laboratuvarda D vitamini ve bebek maması üreterek ilk sanayi girişimini başlattı. Ancak asıl hedefi, Türkiye’nin yurt dışına bağımlı olduğu modern ilaçları yerli imkanlarla ve uluslararası kalite standartlarında üretmekti. 1952 yılında İstanbul Levent’te açtığı Eczacıbaşı İlaç Fabrikası, yalnızca Türkiye’nin ilk modern ilaç tesisi olmakla kalmadı; laboratuvar kalitesi, hijyen ve mühendislik standartlarıyla yeni bir sanayi kültürü başlattı.',
      },
      {
        heading: '3. VitrA, Selpak ve Günlük Hayatı Modernleştiren Markalar',
        content:
          'Dr. Eczacıbaşı toplumsal sağlığın yalnızca ilaçla değil, hijyen ve yaşam kalitesiyle başladığına inanıyordu. 1958’de seramik sağlık gereçleri üretimine girerek bugün dünyanın onlarca ülkesine tasarım ihraç eden VitrA markasını yarattı. 1970’te Türkiye’yi ilk kez temizlik kağıdıyla tanıştıran İpek Kağıt ve Selpak’ı kurdu. Her sektöründe Ar-Ge, tasarım ve kalite standardını ucuz fiyat rekabetinin önüne koydu.',
      },
      {
        heading: '4. İKSV ve “Kültürsüz Kalkınma Eksiktir” Felsefesi',
        content:
          'Nejat Eczacıbaşı, ekonomik büyümenin kültür ve sanat olmadan kalıcı olamayacağını savundu. 1973’te Cumhuriyet’in 50. yılında İstanbul Kültür Sanat Vakfı’nı (İKSV) kurdu ve ilk İstanbul Festivali’ni hayata geçirdi. Bugün İstanbul Bienali, Film, Müzik, Caz ve Tiyatro Festivalleri ile Türkiye’nin dünyadaki en güçlü kültürel köprülerinden biri hâlâ onun vizyonuyla yaşıyor.',
      },
    ],
    turningPoint:
      '1952’de Levent’te Türkiye’nin ilk modern ilaç fabrikasını açıp bilimsel Ar-Ge’yi yerli sanayinin merkezine yerleştirmesi.',
    setbackOvercome:
      'İkinci Dünya Savaşı yıllarındaki hammadde kıtlığı ve yerli sanayiye güvensizliğe rağmen uluslararası kalite standartlarından hiç taviz vermemesi.',
    careerTimeline: [
      {
        year: '1937',
        title: 'Berlin’de Kimya Doktorası',
        detail: 'Heidelberg, Chicago ve Berlin üniversitelerindeki eğitimini doktorayla tamamladı.',
      },
      {
        year: '1942',
        title: 'İlk Vitamin Laboratuvarı',
        detail: 'İstanbul’da küçük ölçekli bilimsel üretimle Eczacıbaşı’nın temelini attı.',
      },
      {
        year: '1952',
        title: 'Levent İlaç Fabrikası',
        detail: 'Türkiye’nin ilk modern ilaç fabrikasını kurarak sağlık sektöründe devrim yaptı.',
      },
      {
        year: '1958–1970',
        title: 'VitrA & Selpak',
        detail: 'Seramik tasarım ve hijyen kağıdı kategorilerinde küresel ve ulusal öncü markalar yarattı.',
      },
      {
        year: '1973',
        title: 'İKSV Kuruluşu',
        detail: 'İstanbul Kültür Sanat Vakfı ile Türkiye’nin en kapsamlı kültür-sanat kurumunu oluşturdu.',
      },
    ],
    signatureQuote:
      'Sanayi yalnızca fabrika kurmak değildir; toplumun bilim, kalite ve sanat standartlarını hep birlikte yükseltmektir.',
    cvAndCareerLessons: [
      {
        title: 'Akademik Derinliği Sanayi ve Tasarımla Birleştir',
        detail:
          'Bilimsel eğitimini gerçek ürünlere dönüştürmek büyük fark yaratır. CV’nde teorik bilginin hangi somut ürün veya kalite standardına yansıdığını yaz.',
      },
      {
        title: 'Çok Yönlü Entelektüel Profil İnşa Et',
        detail:
          'Sanat, tasarım ve toplumsal projeler seni teknik olarak aynı seviyedeki adaylardan ayırır. Sosyal ve kültürel kulüp/gönüllülük çalışmalarını küçümseme.',
      },
      {
        title: 'Kalite Standardından Ödün Vermemek',
        detail:
          'Kısa vadeli kolaycılık yerine uluslararası standartları hedeflemek, hem marka hem kişisel kariyer itibarını kalıcı kılar.',
      },
    ],
    keyTraits: ['Bilimsel Sanayicilik', 'Kültür & Sanat Vizyonu', 'Kalite Odaklılık'],
  },
  {
    id: 'sidar-sahin',
    accessionNo: '48',
    name: 'Sidar Şahin',
    monogram: 'SŞ',
    role: 'Kurucu & Eski CEO',
    company: 'Peak Games',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye',
    era: '1980–Günümüz',
    birthInfo: '1980, İstanbul, Türkiye',
    education: 'İstanbul Bilgi Üniversitesi (İktisat & Uluslararası Finans dersleri; girişimcilikle şekillendi)',
    readTimeMinutes: 6,
    accentHex: '#0F766E',
    plateTheme: 'teal',
    headline: 'İstanbul’dan Çıkıp 1,8 Milyar Dolarlık Satışla Türkiye’nin İlk Unicorn’unu ve Oyun Ekosistemini Yaratan Kurucu',
    netImpactStat: '1,8 milyar dolarlık Zynga satışı (Türkiye’nin ilk unicorn’u) ve yüzlerce milyon indirmeye ulaşan Toy Blast & Toon Blast',
    shortSummary:
      'İnternet çağının başında genç yaşta girişimciliğe atılan Sidar Şahin, 2010’da İstanbul’da kurduğu Peak Games’i radikal bir odaklanma kararıyla sadece iki dünya çapında mobil oyuna indirgeyerek 1,8 milyar dolara taşıdı.',
    biographyChapters: [
      {
        heading: '1. Erken İnternet Denemeleri ve 2010’da Peak’in Doğuşu',
        content:
          'Sidar Şahin, Türkiye’de internet ekonomisinin henüz emeklediği 2000’lerin başında oyun ve topluluk projeleriyle girişimciliğe adım attı; Trendyol’un da kurucu erken destekçileri arasında yer aldı. 2010 yılında İstanbul’da Peak Games’i kurduğunda ilk hedefi Türkiye ve Orta Doğu’da popüler olan okey ve kart oyunlarını Facebook’a taşımaktı. Şirket hızla bölgenin en büyük oyun stüdyosuna dönüştü ve yüzlerce çalışanla onlarca oyun yönetir hale geldi.',
      },
      {
        heading: '2. Radikal Sadeleşme: 100 Milyon Dolarlık Bölümü Satıp Küresel Lige Çıkmak',
        content:
          'Sidar Şahin, bölgesel başarıyla yetinmek yerine dünyanın en zor pazarı olan ABD ve Japonya mobil oyun listelerinin zirvesini hedefledi. 2017 yılında cesur bir karar verdi: kârlı kart ve masa oyunları bölümünü 100 milyon dolara Zynga’ya sattı, şirket bünyesindeki dağınık projeleri kapattı ve yaklaşık 100 kişilik süper odaklanmış bir ekiple yalnızca Toy Blast ve Toon Blast oyunlarını mükemmelleştirmeye odaklandı.',
      },
      {
        heading: '3. 100 Kişilik Ekip, 1,8 Milyar Dolar ve Türkiye’nin İlk Unicorn’u',
        content:
          'Bu keskin odaklanma meyvesini verdi: Toy Blast ve Toon Blast yıllarca ABD App Store’un en çok hasılat yapan ilk 10–20 oyunu arasında kaldı. 100 kişilik çevik bir İstanbul ekibi, binlerce çalışanlı küresel devlerle başa baş yarıştı. Haziran 2020’de ABD’li oyun devi Zynga, Peak Games’i 1,8 milyar dolara satın alarak Türkiye teknoloji tarihinin ilk milyar dolarlık “unicorn” çıkışına imza attı.',
      },
      {
        heading: '4. “Peak Mafyası” ve İstanbul’un Küresel Oyun Başkenti Oluşu',
        content:
          'Peak’in başarısı yalnızca tek bir şirketin hikayesi olarak kalmadı. Şirketin yüksek mühendislik, veri analitiği ve “insan odaklı, unvansız ekip” kültüründen yetişen profesyoneller, Dream Games (Royal Match) başta olmak üzere onlarca yeni küresel mobil oyun stüdyosu kurdu. İstanbul, Sidar Şahin ve Peak’in açtığı yolla Avrupa’nın en güçlü mobil oyun merkezlerinden birine dönüştü.',
      },
    ],
    turningPoint:
      '2017’de bölgesel oyun bölümünü 100 milyon dolara satıp tüm ekibi yalnızca iki küresel hit oyuna (Toy Blast ve Toon Blast) odaklaması.',
    setbackOvercome:
      'Türkiye’den küresel ölçekte tüketici yazılımı ve milyar dolarlık çıkış çıkmayacağı yönündeki yerleşik yatırımcı önyargısını tamamen yıkması.',
    careerTimeline: [
      {
        year: '2010',
        title: 'Peak Games’in Kuruluşu',
        detail: 'İstanbul’da bölgesel sosyal oyunlarla yolculuğuna başladı.',
      },
      {
        year: '2015–2017',
        title: 'Toy Blast & Toon Blast Çıkışı',
        detail: 'Küresel mobil bulmaca pazarında yüz milyonlarca oyuncuya ulaştı.',
      },
      {
        year: '2017',
        title: 'Radikal Odaklanma Satışı',
        detail: 'Kart oyunları bölümünü Zynga’ya 100 milyon dolara satıp tüm enerjiyi iki küresel oyuna topladı.',
      },
      {
        year: '2020',
        title: '1,8 Milyar Dolarlık Tarihi Satış',
        detail: 'Zynga satın alımıyla Türkiye’nin ilk unicorn teknoloji şirketi oldu.',
      },
    ],
    signatureQuote:
      'Dünyanın en iyisi olmak için çok kalabalık olmanıza değil, aynı hayale inanan ve sürekli gelişen doğru ekibe ihtiyacınız vardır.',
    cvAndCareerLessons: [
      {
        title: 'Küçük, Süper Odaklanmış Ekiplerin Gücü',
        detail:
          '100 kişiyle 1,8 milyar dolarlık değer yaratmanın sırrı az ama öz iş yapmaktır. CV’nde dağınık onlarca görev yerine yüksek etki yaratan 2–3 ana projeyi derinleştir.',
      },
      {
        title: 'Yerel Değil, İlk Günden Küresel Standart',
        detail:
          'İstanbul’dan ABD ve Japonya listelerinin zirvesine çıkılabildi. Portfolyonu ve İngilizce CV’ni küresel kıyaslama standartlarına göre hazırla.',
      },
      {
        title: 'Veri ve Sürekli Öğrenme Kültürü',
        detail:
          'Peak her ürün kararını canlı kullanıcı verisiyle test etti. Projelerinde A/B testi, metrik takibi ve iterasyon sonuçlarını mutlaka paylaş.',
      },
    ],
    keyTraits: ['Radikal Odaklanma', 'Küresel Rekabet Gücü', 'Ekosistem Kuruculuğu'],
  },
  {
    id: 'nevzat-aydin',
    accessionNo: '49',
    name: 'Nevzat Aydın',
    monogram: 'NA',
    role: 'Kurucu Ortak & Eski CEO',
    company: 'Yemeksepeti',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye',
    era: '1976–Günümüz',
    birthInfo: '8 Mart 1976, İstanbul, Türkiye',
    education: 'Boğaziçi Üniversitesi (Bilgisayar Mühendisliği) · San Francisco Üniversitesi (MBA, terk)',
    readTimeMinutes: 6,
    accentHex: '#B91C1C',
    plateTheme: 'burgundy',
    headline: '2001 Ekonomik Krizinde İlk 5 Yıl Kâr Etmeden Direnip 589 Milyon Dolarlık Rekor Çıkış Yapan Öncü',
    netImpactStat: '589 milyon dolarlık Delivery Hero satışı, çalışanlara dağıtılan 27 milyon dolarlık tarihi prim ve 100’den fazla girişim yatırımı',
    shortSummary:
      'Silikon Vadisi’ndeki MBA eğitimini yarıda bırakıp Türkiye’de internetin bile yaygın olmadığı 2001 yılında Yemeksepeti’ni kuran Nevzat Aydın, restoranlara bilgisayar kurarak sıfırdan çevrimiçi yemek siparişi kültürünü yarattı.',
    biographyChapters: [
      {
        heading: '1. San Francisco’dan 2001 Krizindeki İstanbul’a Dönüş',
        content:
          'Boğaziçi Üniversitesi Bilgisayar Mühendisliği mezunu olan Nevzat Aydın, 1999’da MBA yapmak için Silikon Vadisi’ne gitti. Orada internet üzerinden yemek siparişi modellerini görünce Türkiye’de paket servis kültürünün çok güçlü olduğunu ama dijitalleşmediğini fark etti. Okulunu yarıda bırakıp İstanbul’a döndü ve 2001 yılında, Türkiye tarihinin en ağır ekonomik krizlerinden birinin ortasında Melih Ödemiş, Gökhan Akan ve Cem Nufusi ile Yemeksepeti’ni kurdu.',
      },
      {
        heading: '2. Restoranlara Bilgisayar Kurmak ve İlk 5 Zorlu Yıl',
        content:
          '2001’de Türkiye’de ne yaygın genişbant internet ne de çevrimiçi ödeme alışkanlığı vardı. Çoğu restoranda bilgisayar bile bulunmuyordu. Yemeksepeti ekibi ilk yıllarda tek tek restoranları gezerek bilgisayar ve faks-sipariş altyapısı kurdu, günde sadece birkaç düzine siparişle ayakta kalmaya çalıştı. Şirket ilk beş yıl boyunca hiç kâr edemedi; ancak kurucular müşteri hizmetine ve sipariş deneyiminin kusursuzluğuna saplantılı biçimde odaklanarak alışkanlığı adım adım inşa etti.',
      },
      {
        heading: '3. 589 Milyon Dolarlık Satış ve Çalışanlara 27 Milyon Dolarlık Prim',
        content:
          'Akıllı telefonların yaygınlaşmasıyla Yemeksepeti patlama yaşadı; on binlerce restoranı ve milyonlarca kullanıcıyı birbirine bağlayarak günde yüz binlerce siparişe ulaştı. Mayıs 2015’te Alman devi Delivery Hero, Yemeksepeti’ni 589 milyon dolara satın aldı — o dönem Türkiye internet tarihinin en büyük satışıydı. Ancak dünyayı asıl şaşırtan hamle satıştan sonra geldi: Nevzat Aydın kişisel payından tam 27 milyon doları 114 çalışanına ortalama 237 bin dolar prim olarak dağıttı ve dünya basınına manşet oldu.',
      },
      {
        heading: '4. Melek Yatırımcılık ve Yeni Nesil Girişimcilere Mentorluk',
        content:
          '2021’de 21 yıl yönettiği Yemeksepeti CEO’luğundan ayrılan Nevzat Aydın, edindiği tecrübe ve sermayeyi Türkiye girişimcilik ekosistemine geri döndürdü. 100’den fazla teknoloji girişimine melek yatırımcı ve mentor olarak destek verdi, Endeavor ve üniversite programlarıyla genç girişimcilerin küresel açılımına öncülük etti.',
      },
    ],
    turningPoint:
      'İnternet altyapısının olmadığı 2001’de pes etmeyip restoranları tek tek dijitalleştirerek ilk 5 yıllık kârsız dönemi aşması ve 2015’teki 589 milyon dolarlık çıkış.',
    setbackOvercome:
      '2001 ekonomik krizi, düşük internet penetrasyonu ve ilk 5 yıl boyunca sıfır kârla pazarı sıfırdan eğitmek zorunda kalması.',
    careerTimeline: [
      {
        year: '2001',
        title: 'Krizin Ortasında Kuruluş',
        detail: 'MBA’i yarıda bırakıp İstanbul’da Yemeksepeti’ni hayata geçirdi.',
      },
      {
        year: '2006',
        title: 'İlk Kârlılık & Büyüme Eşiği',
        detail: '5 yıllık sabırlı pazar eğitiminin ardından kârlılığa geçip Türkiye geneline yayıldı.',
      },
      {
        year: '2015',
        title: '589 Milyon Dolarlık Satış & 27M$ Prim',
        detail: 'Delivery Hero’ya rekor satış yaptı ve 114 çalışanıyla 27 milyon doları paylaştı.',
      },
      {
        year: '2021–Günümüz',
        title: 'Melek Yatırımcılık & Ekosistem',
        detail: '100’den fazla genç teknoloji girişimine yatırım ve mentorluk desteği sağlıyor.',
      },
    ],
    signatureQuote:
      'Başarı tek başına elde edilmez; bu yolculuğu birlikte yürüdüğünüz ekiple sonucu paylaşmak liderliğin en doğal gereğidir.',
    cvAndCareerLessons: [
      {
        title: 'Pazar Hazır Değilse Altyapıyı Sen Kur',
        detail:
          '“Koşullar uygun değil” demek yerine eksik adımı bizzat tamamlamak gerçek problem çözücülüktür. CV’nde sıfırdan kurduğun sistemleri öne çıkar.',
      },
      {
        title: 'Müşteri Deneyiminde Hız ve Empati',
        detail:
          'Yemeksepeti’nin canlı destek kültürü kullanıcı sadakatini yarattı. Müşteri memnuniyeti veya destek metriklerindeki iyileştirmelerini sayısal olarak yaz.',
      },
      {
        title: 'Takım Sadakati ve Vefa',
        detail:
          'Ekibinin başarısını sahiplenen liderler her zaman en yetenekli insanları etrafında toplar.',
      },
    ],
    keyTraits: ['Pazar Yaratma Sabrı', 'Ekip Paylaşımcılığı', 'Ekosistem Liderliği'],
  },
  {
    id: 'demet-mutlu',
    accessionNo: '50',
    name: 'Demet Mutlu',
    monogram: 'DM',
    role: 'Kurucu & CEO',
    company: 'Trendyol',
    sector: 'turkiye-global',
    sectorLabel: 'Türkiye’den Dünyaya',
    country: 'Türkiye',
    era: '1981–Günümüz',
    birthInfo: '22 Ağustos 1981, İstanbul, Türkiye',
    education: 'New York Üniversitesi (Ekonomi, birincilikle) · Harvard Business School (MBA, girişim için ayrıldı)',
    readTimeMinutes: 7,
    accentHex: '#C2410C',
    plateTheme: 'bronze',
    headline: 'Harvard MBA’i Yarıda Bırakıp Evinin Salonundan Türkiye’nin İlk Decacorn’unu Kuran Lider',
    netImpactStat: '16,5 milyar dolarlık değerleme (Türkiye’nin ilk decacorn’u), 30 milyondan fazla müşteri ve 300 binden fazla satıcı',
    shortSummary:
      'Harvard Business School’daki ikinci yılını bırakıp 2010’da 300 bin dolarlık birikimle evinin salonunda Trendyol’u kuran Demet Mutlu, şirketi moda dikeyinden bölgenin en büyük e-ticaret, lojistik ve teknoloji ekosistemine dönüştürdü.',
    biographyChapters: [
      {
        heading: '1. NYU Birinciliğinden Harvard’ı Yarıda Bırakan Karara',
        content:
          'İstanbul’da doğan Demet Mutlu, New York Üniversitesi Ekonomi Bölümü’nden birincilikle mezun oldu; İsviçre, Japonya, ABD ve Türkiye’de finans, pazarlama ve iş geliştirme alanlarında çalıştı. 2008’de dünyanın en prestijli işletme okullarından Harvard Business School’da MBA eğitimine başladı. Ancak 2009 yazında Türkiye’ye geldiğinde büyük bir boşluk gördü: genç nüfus modayı ve alışverişi çok seviyordu ama erişilebilir, güvenilir bir çevrimiçi moda platformu yoktu.',
      },
      {
        heading: '2. 300 Bin Dolar, Bir Salon ve Hızla Büyüyen Moda Platformu',
        content:
          'Harvard’daki son yılını yarıda bırakma riskini aldı ve 2010 yılında 300 bin dolarlık başlangıç sermayesiyle İstanbul’daki evinin salonunda Trendyol’u kurdu. İlk ürün fotoğraflarından müşteri hizmetlerine kadar her aşamayla bizzat ilgilendi. Kısa sürede Tiger Global ve Kleiner Perkins gibi dünyanın en seçkin risk sermayesi fonlarının dikkatini çekerek Türkiye e-ticaretine dev yabancı yatırımlar getirdi.',
      },
      {
        heading: '3. Pazar Yeri Dönüşümü, Alibaba Ortaklığı ve İlk Decacorn',
        content:
          'Trendyol yalnızca kendi moda ürünlerini satan bir site olarak kalmadı; yüz binlerce yerli KOBİ’nin ve esnafın ürünlerini milyonlarca alıcıya ulaştıran dev bir pazar yerine dönüştü. Kendi lojistik ağı Trendyol Express’i, hızlı market/yemek teslimatı Trendyol Go’yu ve ödeme altyapısını kurdu. 2018’de Alibaba ile stratejik ortaklık imzalayan şirket, 2021’de SoftBank ve General Atlantic liderliğindeki yatırım turunda 16,5 milyar dolar değerlemeye ulaşarak Türkiye’nin ilk “decacorn”u (10 milyar dolar üzeri teknoloji şirketi) oldu.',
      },
      {
        heading: '4. Teknoloji İhracatı, E-İhracat ve Kadın Girişimcilere Öncülük',
        content:
          'Demet Mutlu, Trendyol’u yalnızca Türkiye ile sınırlamayıp Almanya, Azerbaycan, Körfez ülkeleri ve Doğu Avrupa’ya taşıyarak Türk üreticilerinin doğrudan e-ihracat yapmasını sağladı. Binlerce mühendisin çalıştığı Trendyol Tech ile Türkiye’nin en büyük Ar-Ge merkezlerinden birini kurdu. Fortune’un “Dünyanın En Güçlü Kadın Girişimcileri” listesine giren Mutlu, yüksek riskli cesur kararların ve mükemmel operasyonel icranın simgesidir.',
      },
    ],
    turningPoint:
      'Harvard MBA’i yarıda bırakıp Trendyol’u kurması, ardından tek dikeyli moda sitesinden kendi lojistiğine sahip çok kategorili pazar yerine dönüşmesi.',
    setbackOvercome:
      'E-ticarete güvenin düşük olduğu bir dönemde iade, kargo ve ödeme süreçlerini sıfırdan teknolojiyle çözerek tüketici alışkanlığını değiştirmesi.',
    careerTimeline: [
      {
        year: '2009–2010',
        title: 'Harvard’dan Ayrılış & Trendyol Kuruluşu',
        detail: 'MBA eğitimini bırakıp İstanbul’da evinin salonunda 300 bin dolarla Trendyol’u başlattı.',
      },
      {
        year: '2011–2014',
        title: 'Küresel Yatırım Turları',
        detail: 'Tiger Global, Kleiner Perkins ve EBRD yatırımlarıyla pazar liderliğine yükseldi.',
      },
      {
        year: '2018',
        title: 'Alibaba Stratejik Ortaklığı',
        detail: 'Türkiye tarihinin en büyük internet stratejik ortaklığıyla teknoloji ve lojistik atağı başlattı.',
      },
      {
        year: '2021',
        title: '16,5 Milyar Dolar — Türkiye’nin İlk Decacorn’u',
        detail: '10 milyar dolar eşiğini aşarak bölgesel e-ticaret ve teknoloji devine dönüştü.',
      },
      {
        year: '2022–Günümüz',
        title: 'Avrupa & Körfez E-İhracat Açılımı',
        detail: 'Yüz binlerce Türk üreticiyi uluslararası tüketicilerle buluşturuyor.',
      },
    ],
    signatureQuote:
      'Mükemmel zamanı beklerseniz fırsat başkasına gider; önemli olan doğru problemi görüp cesaretle yola çıkmak ve her gün daha hızlı öğrenmektir.',
    cvAndCareerLessons: [
      {
        title: 'Fırsat Maliyetini Doğru Hesaplayan Cesaret',
        detail:
          'Prestijli bir diploma yerine doğru zamanda harekete geçmek bazen en büyük sıçramayı getirir. Kariyerinde inisiyatif alıp risk yönettiğin anları anlat.',
      },
      {
        title: 'Uçtan Uca Değer Zinciri Sahipliği',
        detail:
          'Trendyol sadece web sitesi değil, kargo, teknoloji ve satıcı ekosistemini birlikte çözdü. Kendi alanının öncesini ve sonrasını anlayan bütünsel bakış geliştir.',
      },
      {
        title: 'Ölçeklenebilir Veri ve Teknoloji Yatırımı',
        detail:
          'Büyüyen işleri manuel çabayla değil, yazılım ve otomasyonla ölçeklendirmek seni stratejik bir yetenek haline getirir.',
      },
    ],
    keyTraits: ['Yüksek İcra Hızı', 'Cesur Zamanlama', 'Ekosistem Mimarisi'],
  },
];
