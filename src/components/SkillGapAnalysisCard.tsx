import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Plus,
  Target,
} from 'lucide-react';
import { CVData } from '../types/cv';

export interface RoleSkillRequirement {
  id: string;
  name: string;
  category: 'Teknik' | 'Araç & Platform' | 'Metodoloji' | 'İletişim & Analitik';
  importance: 'Zorunlu' | 'Öncelikli' | 'Destekleyici';
  keywords: string[];
  reason: string;
}

export interface TargetRoleProfile {
  id: string;
  title: string;
  sector: string;
  summary: string;
  requirements: RoleSkillRequirement[];
}

export const TARGET_ROLE_PROFILES: TargetRoleProfile[] = [
  {
    id: 'frontend-dev',
    title: 'Frontend Yazılım Geliştirici',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'Modern web arayüzleri, bileşen mimarisi ve performanslı kullanıcı deneyimi geliştirme.',
    requirements: [
      {
        id: 'fe-react',
        name: 'React / Modern UI Kütüphanesi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['react', 'next.js', 'nextjs', 'vue', 'angular', 'svelte'],
        reason: 'Kurumsal ve girişim web projelerinin temel bileşen mimarisini oluşturur.',
      },
      {
        id: 'fe-ts',
        name: 'TypeScript',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['typescript', 'ts'],
        reason: 'Büyük ölçekli arayüz kod tabanlarında tip güvenliği ve bakım kolaylığı sağlar.',
      },
      {
        id: 'fe-css',
        name: 'Responsive CSS & Tailwind',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['tailwind', 'css', 'scss', 'sass', 'responsive', 'flexbox', 'grid'],
        reason: 'Mobil ve masaüstü ekranlarda tutarlı, hızlı arayüz tasarımı için gereklidir.',
      },
      {
        id: 'fe-api',
        name: 'REST API & Asenkron Veri Yönetimi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['rest', 'api', 'graphql', 'fetch', 'axios', 'react query', 'redux'],
        reason: 'Arka uç servislerinden veri çekme, hata yönetimi ve durum senkronizasyonu için şarttır.',
      },
      {
        id: 'fe-git',
        name: 'Git & GitHub İş Akışı',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['git', 'github', 'gitlab', 'bitbucket', 'versiyon kontrol'],
        reason: 'Takım halinde kod inceleme (PR) ve sürüm yönetimi süreçlerinin standardıdır.',
      },
      {
        id: 'fe-test',
        name: 'Birim & Arayüz Testi (Jest / Vitest / Cypress)',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['jest', 'vitest', 'cypress', 'playwright', 'testing library', 'unit test', 'birim test'],
        reason: 'Canlıya alım öncesinde regresyon hatalarını önler, yeni mezun adayları öne çıkarır.',
      },
      {
        id: 'fe-a11y',
        name: 'Web Performansı & Erişilebilirlik (WCAG)',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['wcag', 'erişilebilirlik', 'accessibility', 'lighthouse', 'seo', 'performans'],
        reason: 'Hızlı yüklenen ve herkesçe kullanılabilir ürünler geliştirmek için aranır.',
      },
      {
        id: 'fe-figma',
        name: 'Figma Tasarım Okuma & Handoff',
        category: 'Araç & Platform',
        importance: 'Destekleyici',
        keywords: ['figma', 'ui/ux', 'tasarım sistemi', 'design system'],
        reason: 'Tasarım ekipleriyle piksel hassasiyetinde ortak çalışma hızını artırır.',
      },
    ],
  },
  {
    id: 'backend-dev',
    title: 'Backend Yazılım Mühendisi',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'Ölçeklenebilir sunucu servisleri, veritabanı mimarisi ve güvenli API geliştirme.',
    requirements: [
      {
        id: 'be-lang',
        name: 'Sunucu Dili (Node.js / Java / Python / Go / C#)',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['node.js', 'nodejs', 'java', 'spring', 'python', 'django', 'fastapi', 'go', 'golang', 'c#', '.net'],
        reason: 'İş mantığı ve yüksek trafikli servislerin geliştirilmesi için ana gereksinimdir.',
      },
      {
        id: 'be-sql',
        name: 'SQL & İlişkisel Veritabanı Tasarımı',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['sql', 'postgresql', 'mysql', 'mssql', 'oracle', 'veritabanı', 'prisma', 'drizzle'],
        reason: 'Veri tutarlılığı, indeksleme ve performanslı sorgu yazımı teknik mülakatların merkezindedir.',
      },
      {
        id: 'be-api',
        name: 'REST / GraphQL API Mimarisi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['rest', 'api', 'graphql', 'express', 'nestjs', 'mikroservis', 'microservice'],
        reason: 'İstemciler ve servisler arası standart ve sürdürülebilir iletişim katmanı kurar.',
      },
      {
        id: 'be-docker',
        name: 'Docker & Konteyner Dağıtımı',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['docker', 'kubernetes', 'konteyner', 'ci/cd', 'devops'],
        reason: 'Geliştirme ve üretim ortamlarının tutarlı çalışması için kritik altyapı becerisidir.',
      },
      {
        id: 'be-auth',
        name: 'Kimlik Doğrulama & API Güvenliği (JWT / OAuth)',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['jwt', 'oauth', 'güvenlik', 'security', 'auth', 'owasp'],
        reason: 'Kullanıcı verilerinin korunması ve yetkilendirme süreçlerinde zorunlu standarttır.',
      },
      {
        id: 'be-cache',
        name: 'Önbellekleme & Mesaj Kuyrukları (Redis / Kafka)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['redis', 'kafka', 'rabbitmq', 'cache', 'önbellek', 'kuyruk'],
        reason: 'Yüksek trafikli sistemlerde gecikmeyi düşürmek ve asenkron işleme için kullanılır.',
      },
      {
        id: 'be-test',
        name: 'Otomatik Test (Unit / Integration Testing)',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['test', 'junit', 'pytest', 'jest', 'tdd', 'entegrasyon testi'],
        reason: 'Üretim ortamında güvenilir ve hatasız servis dağıtımını garanti altına alır.',
      },
      {
        id: 'be-cloud',
        name: 'Bulut Platformları (AWS / Azure / GCP)',
        category: 'Araç & Platform',
        importance: 'Destekleyici',
        keywords: ['aws', 'azure', 'gcp', 'cloud', 'bulut', 'linux'],
        reason: 'Modern servislerin ölçeklenmesi ve izlenmesi için temel bulut yetkinliğidir.',
      },
    ],
  },
  {
    id: 'fullstack-dev',
    title: 'Full-Stack Yazılım Geliştirici',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'Ön yüz, arka yüz, veritabanı ve canlı dağıtım aşamalarının uçtan uca geliştirilmesi.',
    requirements: [
      {
        id: 'fs-ts',
        name: 'JavaScript / TypeScript',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['typescript', 'javascript', 'js', 'ts'],
        reason: 'Hem istemci hem sunucu katmanında ortak dil ile hızlı geliştirme sağlar.',
      },
      {
        id: 'fs-ui',
        name: 'React / Next.js Ön Yüz Geliştirme',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['react', 'next.js', 'nextjs', 'vue', 'angular'],
        reason: 'Etkileşimli ve modüler kullanıcı arayüzlerinin temelini oluşturur.',
      },
      {
        id: 'fs-be',
        name: 'Node.js / Backend API Geliştirme',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['node.js', 'nodejs', 'express', 'nestjs', 'python', 'java', 'rest api', 'api'],
        reason: 'Veri akışı, iş kuralları ve sunucu uç noktalarını uçtan uca kurmak için gereklidir.',
      },
      {
        id: 'fs-db',
        name: 'PostgreSQL / SQL & Veri Modelleme',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['sql', 'postgresql', 'mysql', 'mongodb', 'firestore', 'veritabanı'],
        reason: 'Kalıcı veri depolama ve ilişkisel şema tasarımı her tam yığın projede şarttır.',
      },
      {
        id: 'fs-git',
        name: 'Git, CI/CD & Sürüm Yönetimi',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['git', 'github', 'ci/cd', 'gitlab'],
        reason: 'Kod kalitesi, ekip senkronizasyonu ve otomatik dağıtım süreçlerini yönetir.',
      },
      {
        id: 'fs-docker',
        name: 'Docker & Bulut Yayınlama (Cloud)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['docker', 'aws', 'azure', 'gcp', 'vercel', 'cloud', 'bulut', 'linux'],
        reason: 'Geliştirilen uygulamanın gerçek kullanıcıya kesintisiz sunulmasını sağlar.',
      },
      {
        id: 'fs-test',
        name: 'Test Yazımı & Hata Ayıklama',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['test', 'jest', 'vitest', 'cypress', 'playwright', 'pytest'],
        reason: 'Uçtan uca akışların güvenilirliğini doğrular.',
      },
      {
        id: 'fs-agile',
        name: 'Agile / Scrum Ürün Geliştirme',
        category: 'İletişim & Analitik',
        importance: 'Destekleyici',
        keywords: ['agile', 'scrum', 'jira', 'kanban'],
        reason: 'Ürün ve tasarım ekipleriyle sprint disiplininde çalışmayı kolaylaştırır.',
      },
    ],
  },
  {
    id: 'data-analyst',
    title: 'Veri Analisti & İş Zekası Uzmanı',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'Veri sorgulama, KPI panelleri, istatistiksel analiz ve karar destek raporlaması.',
    requirements: [
      {
        id: 'da-sql',
        name: 'İleri SQL & Veri Sorgulama',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['sql', 'postgresql', 'mysql', 'bigquery', 't-sql'],
        reason: 'Büyük veri tabanlarından temiz veri setleri çıkarmak için temel yetkinliktir.',
      },
      {
        id: 'da-excel',
        name: 'İleri Excel (Pivot, Power Query, Modelleme)',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['excel', 'pivot', 'vba', 'power query', 'spreadsheet'],
        reason: 'İş birimlerinin günlük raporlama ve hızlı senaryo analizlerinin ana aracıdır.',
      },
      {
        id: 'da-bi',
        name: 'Power BI / Tableau Görselleştirme',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['power bi', 'tableau', 'looker', 'veri görselleştirme', 'dashboard'],
        reason: 'Yönetim ekiplerine anlaşılır ve canlı KPI panelleri sunmak için aranır.',
      },
      {
        id: 'da-py',
        name: 'Python (Pandas / NumPy) ile Veri Analizi',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['python', 'pandas', 'numpy', 'jupyter', 'r dili'],
        reason: 'Tekrarlı veri temizleme ve ileri analitik işlemleri otomatikleştirir.',
      },
      {
        id: 'da-stat',
        name: 'Temel İstatistik & A/B Testi',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['istatistik', 'statistics', 'a/b test', 'kohort', 'regresyon', 'hipotez'],
        reason: 'Bulguların tesadüf değil istatistiksel olarak anlamlı olduğunu kanıtlar.',
      },
      {
        id: 'da-kpi',
        name: 'KPI Tanımlama & İş Hikayeleştirme',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['kpi', 'raporlama', 'sunum', 'iş zekası', 'bi', 'analitik'],
        reason: 'Sayısal bulguları aksiyona dönük iş kararlarına çevirme becerisidir.',
      },
      {
        id: 'da-etl',
        name: 'Veri Temizleme & ETL Süreçleri',
        category: 'Metodoloji',
        importance: 'Destekleyici',
        keywords: ['etl', 'veri temizleme', 'data cleaning', 'dbt', 'airflow'],
        reason: 'Ham veriyi analize hazır, güvenilir hale getirme aşamasında kullanılır.',
      },
    ],
  },
  {
    id: 'ai-ml-eng',
    title: 'Yapay Zeka & Makine Öğrenmesi Mühendisi',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'Tahmin modelleri, derin öğrenme, doğal dil işleme ve üretim ortamına model dağıtımı.',
    requirements: [
      {
        id: 'ml-py',
        name: 'Python & Bilimsel Veri Yığını (NumPy / Pandas)',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['python', 'numpy', 'pandas', 'scipy'],
        reason: 'Yapay zeka ekosisteminin birincil programlama ve veri işleme dilidir.',
      },
      {
        id: 'ml-dl',
        name: 'PyTorch / TensorFlow / Scikit-Learn',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['pytorch', 'tensorflow', 'scikit-learn', 'sklearn', 'keras', 'makine öğrenmesi', 'machine learning', 'derin öğrenme'],
        reason: 'Model eğitimi, değerlendirme ve hiperparametre optimizasyonu için şarttır.',
      },
      {
        id: 'ml-math',
        name: 'İstatistik, Olasılık & Lineer Cebir',
        category: 'İletişim & Analitik',
        importance: 'Zorunlu',
        keywords: ['istatistik', 'olasılık', 'lineer cebir', 'matematik', 'optimizasyon'],
        reason: 'Model davranışını yorumlama ve aşırı öğrenme sorunlarını çözme temelidir.',
      },
      {
        id: 'ml-sql',
        name: 'SQL & Büyük Veri İşleme',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['sql', 'spark', 'bigquery', 'postgresql', 'veri tabanı'],
        reason: 'Eğitim veri setlerini kurumsal veri ambarlarından oluşturmak için gereklidir.',
      },
      {
        id: 'ml-llm',
        name: 'NLP / LLM & Üretken Yapay Zeka Temelleri',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['nlp', 'llm', 'transformers', 'huggingface', 'rag', 'yapay zeka', 'computer vision', 'opencv'],
        reason: 'Güncel yapay zeka ürünlerinde en hızlı büyüyen uzmanlık alanıdır.',
      },
      {
        id: 'ml-mlops',
        name: 'Git, Docker & Model Dağıtımı (MLOps)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['docker', 'git', 'mlops', 'fastapi', 'aws', 'cloud', 'mlflow'],
        reason: 'Notebook aşamasındaki modelleri canlı API servisine dönüştürmek için aranır.',
      },
    ],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX & Ürün Tasarımcısı',
    sector: 'Tasarım, Medya & Kreatif Ajans',
    summary: 'Kullanıcı araştırması, etkileşimli prototipleme ve ölçeklenebilir tasarım sistemleri.',
    requirements: [
      {
        id: 'ux-figma',
        name: 'Figma & Etkileşimli Prototipleme',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['figma', 'prototip', 'prototype', 'xd', 'sketch'],
        reason: 'Ürün ekiplerinde arayüz ve akış tasarımının sektörel standardıdır.',
      },
      {
        id: 'ux-ds',
        name: 'Tasarım Sistemleri & Bileşen Kütüphanesi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['tasarım sistemi', 'design system', 'bileşen', 'ui/ux', 'ui', 'ux'],
        reason: 'Çoklu ekranlarda görsel tutarlılık ve hızlı geliştirme iş birliği sağlar.',
      },
      {
        id: 'ux-research',
        name: 'Kullanıcı Araştırması & Persona / Akış',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['kullanıcı araştırması', 'user research', 'wireframe', 'persona', 'user flow', 'ux'],
        reason: 'Varsayımlar yerine gerçek kullanıcı ihtiyaçlarına dayalı tasarım üretir.',
      },
      {
        id: 'ux-typo',
        name: 'Tipografi, Renk Teorisi & Görsel Hiyerarşi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['tipografi', 'renk teorisi', 'grafik tasarım', 'illustrator', 'photoshop', 'marka kimliği'],
        reason: 'Okunabilir, estetik ve marka kimliğiyle uyumlu arayüzlerin temelidir.',
      },
      {
        id: 'ux-test',
        name: 'Kullanılabilirlik Testi & Geri Bildirim Analizi',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['kullanılabilirlik', 'usability', 'a/b test', 'test', 'analitik'],
        reason: 'Tasarım kararlarının dönüşüm ve memnuniyet etkisini ölçmek için gereklidir.',
      },
      {
        id: 'ux-a11y',
        name: 'Erişilebilirlik Standartları (WCAG)',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['wcag', 'erişilebilirlik', 'accessibility', 'kontrast'],
        reason: 'Modern dijital ürünlerde yasal ve etik tasarım kalitesinin göstergesidir.',
      },
      {
        id: 'ux-code',
        name: 'Temel HTML / CSS & Responsive Grid Bilgisi',
        category: 'Teknik',
        importance: 'Destekleyici',
        keywords: ['html', 'css', 'tailwind', 'responsive', 'web tasarım'],
        reason: 'Yazılım geliştiricilerle ortak dil konuşmayı ve uygulanabilir tasarım üretmeyi sağlar.',
      },
    ],
  },
  {
    id: 'product-manager',
    title: 'Ürün Yöneticisi (Product Manager)',
    sector: 'Danışmanlık, İK & İş Geliştirme',
    summary: 'Ürün stratejisi, önceliklendirme, veri odaklı büyüme ve disiplinlerarası koordinasyon.',
    requirements: [
      {
        id: 'pm-roadmap',
        name: 'Ürün Yol Haritası & Önceliklendirme',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['ürün yönetimi', 'product', 'yol haritası', 'roadmap', 'strateji', 'backlog'],
        reason: 'Hangi özelliğin neden ve ne zaman geliştirileceğine karar verme çekirdeğidir.',
      },
      {
        id: 'pm-agile',
        name: 'Agile / Scrum & Jira Süreç Yönetimi',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['agile', 'scrum', 'jira', 'kanban', 'proje yönetimi', 'notion'],
        reason: 'Yazılım ve tasarım takımlarıyla düzenli sprint akışı yürütmek için şarttır.',
      },
      {
        id: 'pm-data',
        name: 'KPI Takibi, SQL & Ürün Analitiği',
        category: 'İletişim & Analitik',
        importance: 'Zorunlu',
        keywords: ['kpi', 'sql', 'power bi', 'excel', 'analytics', 'analitik', 'kohort', 'veri'],
        reason: 'Ürün performansını metriklerle ölçmek ve büyüme fırsatlarını tespit etmek içindir.',
      },
      {
        id: 'pm-market',
        name: 'Pazar Araştırması & Rakip Analizi',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['pazar araştırması', 'rakip', 'fiyatlandırma', 'iş geliştirme', 'pazarlama'],
        reason: 'Ürünün pazarda doğru konumlanmasını ve gelir modelini güçlendirir.',
      },
      {
        id: 'pm-ux',
        name: 'Wireframing & Kullanıcı Görüşmeleri',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['figma', 'wireframe', 'kullanıcı', 'ux', 'prototip'],
        reason: 'Fikirleri geliştirme öncesinde hızlıca görselleştirip doğrulamaya yarar.',
      },
      {
        id: 'pm-stake',
        name: 'Paydaş İletişimi & Yönetim Sunumu',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['paydaş', 'sunum', 'liderlik', 'iletişim', 'yönetim'],
        reason: 'Farklı departmanları ortak ürün hedeflerinde buluşturur.',
      },
    ],
  },
  {
    id: 'defense-rnd',
    title: 'Savunma Sanayi Ar-Ge Mühendisi',
    sector: 'Savunma Sanayi, Havacılık & Ar-Ge',
    summary: 'Yüksek güvenilirlikli gömülü sistemler, mekanik/yazılım tasarım ve doğrulama süreçleri.',
    requirements: [
      {
        id: 'def-cpp',
        name: 'C / C++ veya MATLAB / Simulink',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['c++', 'c dili', 'matlab', 'simulink', 'python', 'gömülü', 'embedded'],
        reason: 'Gerçek zamanlı kontrol, sinyal işleme ve sistem simülasyonunun ana araçlarıdır.',
      },
      {
        id: 'def-cad',
        name: 'CAD / CAE Analiz (SolidWorks / ANSYS / CATIA)',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['solidworks', 'ansys', 'catia', 'autocad', 'cad', 'cae', 'sonlu elemanlar'],
        reason: 'Mekanik dayanım, termal analiz ve prototip doğrulama süreçlerinde zorunludur.',
      },
      {
        id: 'def-sys',
        name: 'Sistem Mühendisliği & Gereksinim Yönetimi',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['sistem mühendisliği', 'gereksinim', 'do-178', 'mil-std', 'v-model', 'kalite'],
        reason: 'Havacılık ve savunma projelerinde izlenebilirlik ve sertifikasyon temelidir.',
      },
      {
        id: 'def-git',
        name: 'Konfigürasyon & Versiyon Kontrolü (Git / SVN)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['git', 'svn', 'jira', 'konfigürasyon', 'linux'],
        reason: 'Büyük mühendislik ekiplerinde sürüm takibi ve değişiklik kontrolü sağlar.',
      },
      {
        id: 'def-test',
        name: 'Doğrulama, Test & Teknik Raporlama',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['test', 'doğrulama', 'prototip', 'ar-ge', 'analiz', 'rapor'],
        reason: 'Saha koşullarına dayanıklı ürün teslimi için zorunlu kalite adımıdır.',
      },
      {
        id: 'def-eng',
        name: 'Teknik İngilizce (B2–C1)',
        category: 'İletişim & Analitik',
        importance: 'Zorunlu',
        keywords: ['ingilizce', 'english', 'c1', 'b2', 'ielts', 'toefl'],
        reason: 'Uluslararası standart dokümanları ve teknik şartnameleri takip etmek içindir.',
      },
    ],
  },
  {
    id: 'mech-prod-eng',
    title: 'Makine & Üretim Mühendisi',
    sector: 'Üretim, Otomotiv & Mühendislik',
    summary: 'Mekanik tasarım, sonlu elemanlar analizi, yalın üretim ve kalite iyileştirme.',
    requirements: [
      {
        id: 'me-cad',
        name: '3B CAD Tasarım (SolidWorks / CATIA / AutoCAD)',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['solidworks', 'catia', 'autocad', 'nx', 'inventor', 'cad'],
        reason: 'Parça ve montaj tasarımının temel mühendislik aracıdır.',
      },
      {
        id: 'me-cae',
        name: 'Yapısal & Termal Analiz (ANSYS / FEA)',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['ansys', 'fea', 'cfd', 'sonlu elemanlar', 'matlab', 'termal', 'mukavemet'],
        reason: 'Prototip maliyetini düşürmek ve tasarım güvenliğini doğrulamak için aranır.',
      },
      {
        id: 'me-gdt',
        name: 'Teknik Resim & GD&T Toleranslandırma',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['gd&t', 'teknik resim', 'tolerans', 'üretim', 'imalat'],
        reason: 'Tasarımın atölyede hatasız üretilebilmesi için evrensel mühendislik dilidir.',
      },
      {
        id: 'me-lean',
        name: 'Yalın Üretim, Kaizen & Six Sigma',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['yalın üretim', 'lean', 'kaizen', 'six sigma', 'kalite', '5s', 'çevrim'],
        reason: 'Otomotiv ve sanayi tesislerinde verimlilik ve maliyet düşürme standartlarıdır.',
      },
      {
        id: 'me-erp',
        name: 'ERP / SAP & Excel Üretim Planlama',
        category: 'Araç & Platform',
        importance: 'Destekleyici',
        keywords: ['sap', 'erp', 'excel', 'planlama', 'tedarik'],
        reason: 'Malzeme akışı, stok ve üretim emirlerinin takibinde sıkça kullanılır.',
      },
      {
        id: 'me-lang',
        name: 'İngilizce / Almanca Teknik İletişim',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['ingilizce', 'almanca', 'english', 'german'],
        reason: 'Global tedarikçiler ve OEM proje ekipleriyle çalışmak için kritiktir.',
      },
    ],
  },
  {
    id: 'finance-analyst',
    title: 'Finansal Analist & Denetim (Big 4)',
    sector: 'Bankacılık, Finans & Denetim (Big 4)',
    summary: 'Finansal modelleme, şirket değerleme, mali tablo analizi ve kurumsal raporlama.',
    requirements: [
      {
        id: 'fin-excel',
        name: 'İleri Excel & Finansal Modelleme',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['excel', 'finansal modelleme', 'fmva', 'vba', 'değerleme', 'bütçe'],
        reason: 'Nakit akışı, bütçe ve senaryo analizlerinin temel aracıdır.',
      },
      {
        id: 'fin-acc',
        name: 'Mali Tablo Analizi & UFRS / TFRS',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['finans', 'muhasebe', 'ufrs', 'ifrs', 'bilanço', 'denetim', 'mali'],
        reason: 'Şirket finansal sağlığını doğru okumak ve denetim süreçlerini yürütmek için şarttır.',
      },
      {
        id: 'fin-bi',
        name: 'Power BI / SQL ile Finansal Raporlama',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['power bi', 'sql', 'tableau', 'kpi', 'raporlama', 'veri'],
        reason: 'Modern finans ekiplerinde otomasyon ve canlı yönetim raporları için aranır.',
      },
      {
        id: 'fin-risk',
        name: 'Pazar, Risk & Yatırım Değerleme Analizi',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['risk', 'yatırım', 'strateji', 'fiyatlandırma', 'pazar araştırması', 'portföy'],
        reason: 'Yatırım kararları ve stratejik büyüme projelerinde kritik fark yaratır.',
      },
      {
        id: 'fin-pres',
        name: 'Yönetim Sunumu & İş İngilizcesi',
        category: 'İletişim & Analitik',
        importance: 'Zorunlu',
        keywords: ['sunum', 'powerpoint', 'ingilizce', 'english', 'iletişim'],
        reason: 'Uluslararası müşteri ve yönetim kurulu sunumları için vazgeçilmezdir.',
      },
    ],
  },
  {
    id: 'digital-marketing',
    title: 'Dijital Pazarlama & Büyüme Uzmanı',
    sector: 'Pazarlama, E-Ticaret & FMCG',
    summary: 'Performans reklamcılığı, SEO/içerik stratejisi, dönüşüm optimizasyonu ve CRM.',
    requirements: [
      {
        id: 'mkt-ga',
        name: 'Google Analytics 4 & Veri Ölçümleme',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['analytics', 'ga4', 'veri', 'kpi', 'raporlama', 'excel', 'power bi'],
        reason: 'Kampanya getirisi (ROAS) ve kullanıcı dönüşüm hunisini ölçmek için temeldir.',
      },
      {
        id: 'mkt-ads',
        name: 'Meta Ads & Google Ads Performans Yönetimi',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['google ads', 'meta ads', 'reklam', 'sem', 'performans pazarlama', 'dijital pazarlama'],
        reason: 'Ölçeklenebilir müşteri edinimi ve bütçe optimizasyonu için şarttır.',
      },
      {
        id: 'mkt-seo',
        name: 'SEO & İçerik Pazarlama Stratejisi',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['seo', 'içerik', 'marka', 'sosyal medya', 'copywriting', 'blog'],
        reason: 'Organik trafik artışı ve uzun vadeli marka görünürlüğü sağlar.',
      },
      {
        id: 'mkt-crm',
        name: 'CRM, E-Posta Pazarlama & Müşteri Bağlılığı',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['crm', 'hubspot', 'e-posta', 'email', 'sadakat', 'büyüme', 'kohort'],
        reason: 'Mevcut kullanıcıların elde tutulması ve yaşam boyu değer artışı içindir.',
      },
      {
        id: 'mkt-creative',
        name: 'Görsel İletişim & Kampanya Tasarımı',
        category: 'Araç & Platform',
        importance: 'Destekleyici',
        keywords: ['figma', 'photoshop', 'illustrator', 'tasarım', 'sunum', 'video'],
        reason: 'Yaratıcı ekiplerle yüksek tıklama oranlı kampanya içerikleri üretmeyi hızlandırır.',
      },
    ],
  },
  {
    id: 'healthcare-clinical',
    title: 'Hekim, Hemşire & Klinik Sağlık Uzmanı',
    sector: 'Sağlık, Tıp & Eczacılık',
    summary: 'Kanıta dayalı hasta bakımı, acil müdahale protokolleri, HBYS/JCI kalite standartları ve klinik dokümantasyon.',
    requirements: [
      {
        id: 'hc-clinical',
        name: 'Klinik Tanı, Tedavi & Hasta Bakım Protokolleri',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['klinik', 'hasta', 'poliklinik', 'yoğun bakım', 'tanı', 'tedavi', 'hemşire', 'hekim', 'eczacı'],
        reason: 'Sağlık kurumlarında doğrudan hasta güvenliği ve klinik etkinlik için temel yetkinliktir.',
      },
      {
        id: 'hc-emergency',
        name: 'Temel / İleri Yaşam Desteği (BLS / ACLS / CPR)',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['acls', 'bls', 'cpr', 'acil', 'ilk yardım', 'triyaj', 'yaşam desteği'],
        reason: 'Kritik hasta yönetimi ve hastane akreditasyon standartları gereği zorunlu sertifikasyondur.',
      },
      {
        id: 'hc-hbys',
        name: 'HBYS, e-Nabız & Sağlık Bilgi Sistemleri',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['hbys', 'enabız', 'e-nabız', 'medula', 'kayıt', 'epikiriz'],
        reason: 'Elektronik hasta dosyası ve mevzuata uygun klinik kayıt süreçleri için gereklidir.',
      },
      {
        id: 'hc-quality',
        name: 'JCI / SKS Kalite, Enfeksiyon Kontrolü & GCP',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['jci', 'enfeksiyon', 'kalite', 'gcp', 'gmp', 'farmakovijilans', 'hasta güvenliği'],
        reason: 'Özel ve üniversite hastanelerinin denetim ve akreditasyon süreçlerinde fark yaratır.',
      },
      {
        id: 'hc-comm',
        name: 'Multidisipliner Konsey & Hasta/Yakını İletişimi',
        category: 'İletişim & Analitik',
        importance: 'Destekleyici',
        keywords: ['konsey', 'multidisipliner', 'iletişim', 'vaka', 'yayın', 'literatür'],
        reason: 'Ekip içi koordinasyon ve yüksek hasta memnuniyeti sağlar.',
      },
    ],
  },
  {
    id: 'legal-compliance',
    title: 'Avukat, Hukuk Müşaviri & Uyum Uzmanı',
    sector: 'Hukuk, Kamu & Regülasyon',
    summary: 'Ticari sözleşmeler, dava & arabuluculuk, KVKK/GDPR ve kurumsal mevzuat uyumu.',
    requirements: [
      {
        id: 'law-contract',
        name: 'Sözleşme Hazırlama, İnceleme & Müzakere',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['sözleşme', 'ticaret hukuku', 'şirketler hukuku', 'm&a', 'due diligence', 'borçlar'],
        reason: 'Kurumsal hukuk departmanları ve hukuk bürolarının birincil iş akışıdır.',
      },
      {
        id: 'law-kvkk',
        name: 'KVKK / GDPR & Sektörel Mevzuat Uyumu',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['kvkk', 'gdpr', 'uyum', 'compliance', 'masak', 'bddk', 'mevzuat', 'regülasyon'],
        reason: 'Veri koruma ve regülasyon denetimleri tüm kurumsal şirketlerde kritik önceliktir.',
      },
      {
        id: 'law-uyap',
        name: 'UYAP, Lexpera & Hukuki Araştırma Araçları',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['uyap', 'lexpera', 'kazancı', 'dava', 'dilekçe', 'icra', 'tahkim'],
        reason: 'Dava, icra ve içtihat takibini hatasız ve hızlı yürütmek için zorunludur.',
      },
      {
        id: 'law-lang',
        name: 'Hukuk İngilizcesi & Uluslararası Sözleşme Dili',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['hukuk ingilizcesi', 'ingilizce', 'english', 'll.m', 'tahkim', 'istac'],
        reason: 'Yabancı ortaklı sözleşmeler ve uluslararası işlemlerde en önemli ayırt edici kriterdir.',
      },
    ],
  },
  {
    id: 'accounting-smmm',
    title: 'SMMM, Mali İşler & Bağımsız Denetim',
    sector: 'Finans, Bankacılık & Muhasebe',
    summary: 'UFRS/TFRS & VUK raporlama, vergi mevzuatı, maliyet muhasebesi ve ERP finans yönetimi.',
    requirements: [
      {
        id: 'acc-ufrs',
        name: 'VUK, UFRS / TFRS Finansal Raporlama & Konsolidasyon',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['ufrs', 'tfrs', 'vuk', 'konsolidasyon', 'bilanço', 'mali tablo', 'smmm', 'denetim'],
        reason: 'Yasal beyanname ve uluslararası finansal raporlama standartlarına tam uyum için temeldir.',
      },
      {
        id: 'acc-erp',
        name: 'SAP FI/CO, Logo Tiger, Netsis & e-Dönüşüm',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['sap', 'logo', 'netsis', 'mikro', 'e-fatura', 'e-defter', 'erp'],
        reason: 'Kurumsal muhasebe kayıtları ve aylık kapanış otomasyonu ERP üzerinden yürütülür.',
      },
      {
        id: 'acc-tax',
        name: 'Vergi Planlaması, KDV İade & Beyanname Süreçleri',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['vergi', 'kdv', 'beyanname', 'muhtasar', 'kurumlar vergisi', 'smmm'],
        reason: 'Şirketlerin vergi riskini azaltmak ve nakit akışını korumak için kritik önemdedir.',
      },
      {
        id: 'acc-excel',
        name: 'İleri Excel, Bütçe & Nakit Akış Analizi',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['excel', 'bütçe', 'nakit akış', 'power bi', 'maliyet', 'raporlama'],
        reason: 'Yönetim raporlaması ve sapma analizlerinin hızla üretilmesini sağlar.',
      },
    ],
  },
  {
    id: 'b2b-sales',
    title: 'B2B Kurumsal Satış & İş Geliştirme',
    sector: 'Satış, Pazarlama & E-Ticaret',
    summary: 'Kota yönetimi, kilit müşteri (Key Account), CRM satış hunisi ve sözleşme müzakeresi.',
    requirements: [
      {
        id: 'sls-b2b',
        name: 'B2B Satış, Key Account & Kota Gerçekleştirme',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['satış', 'b2b', 'key account', 'kota', 'ciro', 'müşteri portföy', 'iş geliştirme'],
        reason: 'Ölçülebilir ciro ve kota başarısı satış pozisyonlarında birincil işe alım kriteridir.',
      },
      {
        id: 'sls-crm',
        name: 'Salesforce / HubSpot CRM & Pipeline Yönetimi',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['crm', 'salesforce', 'hubspot', 'pipeline', 'satış hunisi', 'tahminleme'],
        reason: 'Fırsat takibi ve dönemsel satış öngörülerinin şeffaf yönetimi için şarttır.',
      },
      {
        id: 'sls-neg',
        name: 'Teklif, İhale & Sözleşme Müzakeresi',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['müzakere', 'ihale', 'teklif', 'sözleşme', 'bayi', 'kârlılık', 'meddic'],
        reason: 'Yüksek marjlı anlaşmalar kapatmak ve uzun vadeli müşteri bağlılığı kurmak içindir.',
      },
      {
        id: 'sls-field',
        name: 'Saha Satış, Sunum & Müşteri İlişkileri',
        category: 'İletişim & Analitik',
        importance: 'Destekleyici',
        keywords: ['sunum', 'saha', 'ehliyet', 'seyahat', 'iletişim', 'kpi'],
        reason: 'Bölge ve kurumsal müşteri ziyaretlerini etkin yürütmek için avantaj sağlar.',
      },
    ],
  },
  {
    id: 'education-teacher',
    title: 'Öğretmen, Eğitim Koçu & L&D Uzmanı',
    sector: 'Eğitim, Öğretmenlik & Akademi',
    summary: 'Müfredat tasarımı, ölçme-değerlendirme, dijital eğitim teknolojileri ve öğrenci/çalışan gelişimi.',
    requirements: [
      {
        id: 'edu-curr',
        name: 'Müfredat Planlama & Farklılaştırılmış Öğretim',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['müfredat', 'öğretmen', 'ders', 'pedagoji', 'ib', 'meb', 'stem', 'addie', 'eğitim'],
        reason: 'Farklı öğrenme hızlarına uygun etkili ders ve program tasarımı için temeldir.',
      },
      {
        id: 'edu-tech',
        name: 'LMS, Akıllı Tahta & Dijital Eğitim Araçları',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['lms', 'classroom', 'geogebra', 'articulate', 'dijital', 'akıllı tahta', 'miro'],
        reason: 'Modern okullarda ve kurumsal akademilerde etkileşimli öğrenme deneyimi sunar.',
      },
      {
        id: 'edu-assess',
        name: 'Ölçme-Değerlendirme, Koçluk & Geri Bildirim',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['ölçme', 'değerlendirme', 'koçluk', 'rehberlik', 'veli', 'kirkpatrick', 'gelişim'],
        reason: 'Öğrenci veya çalışan gelişimini somut verilerle izlemek için gereklidir.',
      },
      {
        id: 'edu-lang',
        name: 'Yabancı Dil / Uluslararası Program Yetkinliği',
        category: 'İletişim & Analitik',
        importance: 'Destekleyici',
        keywords: ['ingilizce', 'ib', 'cambridge', 'tübitak', 'proje', 'sunum'],
        reason: 'Özel okullar ve çok uluslu şirket akademilerinde güçlü tercih sebebidir.',
      },
    ],
  },
  {
    id: 'supply-chain-hse',
    title: 'Tedarik Zinciri, Lojistik & İSG/Kalite',
    sector: 'Üretim, Lojistik & Teknik Hizmetler',
    summary: 'İthalat/ihracat, depo/stok yönetimi, SAP MM, ISO kalite sistemleri ve iş güvenliği.',
    requirements: [
      {
        id: 'scm-ops',
        name: 'Tedarik Zinciri, Dış Ticaret veya İSG/Kalite Operasyonu',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['lojistik', 'tedarik', 'dış ticaret', 'gümrük', 'incoterms', 'isg', 'iso 9001', 'iso 45001', 'kalite'],
        reason: 'Üretim ve lojistik tesislerinde mevzuata ve teslimat hedeflerine tam uyum sağlar.',
      },
      {
        id: 'scm-erp',
        name: 'SAP MM/WM, WMS & Stok/Bakım Sistemleri',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['sap', 'wms', 'erp', 'stok', 'excel', 'plc', 'cnc', 'autocad'],
        reason: 'Depo, satın alma, sevkiyat veya bakım kayıtlarının hatasız takibi için gereklidir.',
      },
      {
        id: 'scm-lean',
        name: 'Yalın Üretim (5S, Kaizen, FMEA) & Risk Analizi',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['5s', 'kaizen', 'yalın', 'fmea', 'fine-kinney', '8d', 'otif', 'loto'],
        reason: 'Maliyet düşürme, sıfır iş kazası ve süreç iyileştirme hedefleri için temeldir.',
      },
      {
        id: 'scm-cert',
        name: 'Sektörel Belgeler (ÜDY / İSG Sınıfı / ISO Denetçi / MYK)',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['üdy', 'src', 'myk', 'baş denetçi', 'iş güvenliği', 'sertifika', 'ehliyet'],
        reason: 'Bakanlık ve ISO denetimlerinde resmi yetkinlik belgesi olarak aranır.',
      },
    ],
  },
  {
    id: 'hr-talent',
    title: 'İnsan Kaynakları (HRBP) & Yetenek Yönetimi',
    sector: 'İnsan Kaynakları & Operasyon',
    summary: 'Uçtan uca işe alım, 4857 İş Kanunu & bordro/SGK, performans (OKR) ve çalışan deneyimi.',
    requirements: [
      {
        id: 'hr-rec',
        name: 'Yetkinlik Bazlı İşe Alım & Yetenek Kazanımı (ATS)',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['işe alım', 'mülakat', 'yetenek', 'linkedin recruiter', 'ats', 'onboarding', 'hrbp'],
        reason: 'Doğru adayı hızlı ve objektif süreçlerle kuruma kazandırmak İK’nın temelidir.',
      },
      {
        id: 'hr-law',
        name: '4857 Sayılı İş Kanunu, Bordro & SGK Mevzuatı',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['4857', 'iş kanunu', 'bordro', 'sgk', 'özlük', 'ücretlendirme', 'yan hak'],
        reason: 'Yasal uyum, iş hukuku risk yönetimi ve çalışan haklarının doğru uygulanması için şarttır.',
      },
      {
        id: 'hr-perf',
        name: 'Performans Yönetimi (OKR), Bağlılık & İşveren Markası',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['okr', 'performans', 'bağlılık', 'işveren markası', 'yedekleme', 'kültür'],
        reason: 'Yüksek performanslı ekiplerin elde tutulması (retention) için kritik öneme sahiptir.',
      },
      {
        id: 'hr-sys',
        name: 'İK Sistemleri & İK Analitiği (SuccessFactors / Kolay İK)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['successfactors', 'kolay ik', 'sap hr', 'power bi', 'ik analitiği', 'excel'],
        reason: 'Turnover, işe alım süresi ve bağlılık metriklerini veriye dayalı yönetmeyi sağlar.',
      },
    ],
  },
  {
    id: 'tourism-gastronomy',
    title: 'Otelcilik, Gastronomi & Havacılık Hizmetleri',
    sector: 'Turizm, Gastronomi & Havacılık',
    summary: 'Yüksek servis standartları, mutfak/ön büro operasyonu, hijyen/emniyet ve çok dilli misafir deneyimi.',
    requirements: [
      {
        id: 'tr-ops',
        name: 'Otelcilik / Mutfak / Yolcu Hizmetleri Operasyonu',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['otel', 'ön büro', 'misafir', 'mutfak', 'chef', 'menü', 'food cost', 'kabin', 'havacılık'],
        reason: 'Hizmet sektöründe operasyonel kalite ve kesintisiz misafir memnuniyetinin temelidir.',
      },
      {
        id: 'tr-safety',
        name: 'HACCP / ISO 22000 Hijyen veya İlk Yardım & Emniyet',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['haccp', 'iso 22000', 'hijyen', 'ilk yardım', 'emniyet', 'alerjen', 'gıda güvenliği'],
        reason: 'Gastronomi, turizm ve havacılıkta yasal zorunluluk ve marka güvenliği kriteridir.',
      },
      {
        id: 'tr-sys',
        name: 'Opera PMS, Amadeus, Maliyet veya Rezervasyon Sistemleri',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['opera', 'pms', 'fidelio', 'amadeus', 'stok', 'rezervasyon', 'upsell'],
        reason: 'Gelir yönetimi, doluluk optimizasyonu ve hızlı servis süreçleri için aranır.',
      },
      {
        id: 'tr-lang',
        name: 'Çok Dilli Misafir İletişimi & Kriz Yönetimi',
        category: 'İletişim & Analitik',
        importance: 'Zorunlu',
        keywords: ['ingilizce', 'almanca', 'rusça', 'kriz', 'vip', 'protokol', 'iletişim'],
        reason: 'Uluslararası misafir ve yolcu profilleriyle kusursuz iletişim kurmayı sağlar.',
      },
    ],
  },
  {
    id: 'dentist-clinical',
    title: 'Diş Hekimi & Ortodonti / Estetik Diş Hekimliği',
    sector: 'Sağlık, Tıp & Eczacılık',
    summary: 'Restoratif/protetik tedavi, dijital ölçü (CAD/CAM), sterilizasyon ve hasta iletişimi.',
    requirements: [
      {
        id: 'dn-clin',
        name: 'Restoratif, Endodonti & Protetik Tedavi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['diş', 'endodonti', 'protez', 'implant', 'lamina', 'zirkonyum', 'ortodonti', 'kompozit'],
        reason: 'Klinik poliklinik pratiğinin temel tanı ve tedavi yetkinlikleridir.',
      },
      {
        id: 'dn-dig',
        name: 'Dijital Ölçü & Görüntüleme (CAD/CAM, 3Shape, CBCT)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['cad/cam', '3shape', 'itero', 'cbct', 'tomografi', 'dijital gülüş', 'tarayıcı'],
        reason: 'Modern diş kliniklerinde hata payını düşüren ve hız kazandıran teknolojilerdir.',
      },
      {
        id: 'dn-ster',
        name: 'Sterilizasyon, Enfeksiyon Kontrol & Hasta Güvenliği',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['sterilizasyon', 'enfeksiyon', 'hijyen', 'protokol', 'hasta güvenliği'],
        reason: 'Sağlık Bakanlığı ve klinik kalite denetimlerinin vazgeçilmez kriteridir.',
      },
      {
        id: 'dn-lang',
        name: 'Hasta İletişimi & Sağlık Turizmi (İngilizce)',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['sağlık turizmi', 'ingilizce', 'hasta memnuniyeti', 'tedavi planı'],
        reason: 'Uluslararası hasta portföyüne sahip kliniklerde büyük avantaj sağlar.',
      },
    ],
  },
  {
    id: 'psychologist-therapist',
    title: 'Klinik Psikolog, Psikoterapist & PDR Uzmanı',
    sector: 'Sağlık, Tıp & Eczacılık',
    summary: 'Kanıta dayalı terapi ekolleri, psikometrik testler, süpervizyon ve etik danışmanlık.',
    requirements: [
      {
        id: 'ps-ekol',
        name: 'Terapi Ekolü Eğitimi (BDT, Şema, EMDR, ACT)',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['bdt', 'bilişsel davranışçı', 'şema terapi', 'emdr', 'psikoterapi', 'act', 'danışmanlık'],
        reason: 'Klinik uygulamalarda yapılandırılmış ve bilimsel müdahale yetkinliğini kanıtlar.',
      },
      {
        id: 'ps-test',
        name: 'Psikometrik Ölçme & Test Uygulama (MMPI, WISC, MOXO)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['mmpi', 'wisc', 'moxo', 'beck', 'test', 'ölçek', 'anamnez', 'spss'],
        reason: 'Objektif klinik değerlendirme ve vaka formülasyonu için aranır.',
      },
      {
        id: 'ps-sup',
        name: 'Süpervizyon, Vaka Formülasyonu & Etik İlkeler',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['süpervizyon', 'vaka', 'etik', 'gizlilik', 'kriz müdahalesi'],
        reason: 'Danışan güvenliği ve mesleki yetkinlik güvencesidir.',
      },
    ],
  },
  {
    id: 'dietitian-nutrition',
    title: 'Diyetisyen & Klinik Beslenme Uzmanı',
    sector: 'Sağlık, Tıp & Eczacılık',
    summary: 'Tıbbi beslenme tedavisi, vücut kompozisyon analizi, sporcu beslenmesi ve menü planlama.',
    requirements: [
      {
        id: 'dt-med',
        name: 'Tıbbi Beslenme Tedavisi & Hastalıklarda Beslenme',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['tıbbi beslenme', 'diyet', 'diyabet', 'insülin', 'metabolizma', 'enteral', 'kilo yönetimi'],
        reason: 'Klinik ve hastane diyetisyenliğinin çekirdek uzmanlık alanıdır.',
      },
      {
        id: 'dt-tool',
        name: 'InBody / Tanita Analiz & BeBiS Yazılımı',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['inbody', 'tanita', 'bebis', 'kalori', 'menü', 'haccp'],
        reason: 'Veriye dayalı danışan takibi ve kurumsal toplu beslenme yönetimi sağlar.',
      },
      {
        id: 'dt-comm',
        name: 'Danışan Motivasyonu & Online Takip Sistemi',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['online danışan', 'takip', 'sporcu beslenmesi', 'motivasyon', 'eğitim'],
        reason: 'Uzun vadeli danışan uyumu ve sürdürülebilir sonuçlar üretir.',
      },
    ],
  },
  {
    id: 'physio-rehab',
    title: 'Fizyoterapist & Rehabilitasyon Uzmanı',
    sector: 'Sağlık, Tıp & Eczacılık',
    summary: 'Ortopedik/nörolojik rehabilitasyon, manuel terapi, postür analizi ve egzersiz reçetelendirme.',
    requirements: [
      {
        id: 'ft-man',
        name: 'Manuel Terapi & Ortopedik/Nörolojik Rehabilitasyon',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['manuel terapi', 'mulligan', 'ortopedik', 'nörolojik', 'rehabilitasyon', 'kuru iğneleme', 'skolyoz'],
        reason: 'Klinik ve spor fizyoterapisinde en yüksek talep gören uzmanlıklardır.',
      },
      {
        id: 'ft-dev',
        name: 'Elektroterapi, Postür Analizi & Klinik Pilates',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['elektroterapi', 'eswt', 'pilates', 'reformer', 'postür', 'kinesiotaping', 'gonyometre'],
        reason: 'Bütüncül tedavi ve önleyici egzersiz programlarını güçlendirir.',
      },
    ],
  },
  {
    id: 'veterinary-doctor',
    title: 'Veteriner Hekim',
    sector: 'Sağlık, Tıp & Eczacılık',
    summary: 'Klinik dahiliye, cerrahi operasyon, ultrason/röntgen görüntüleme ve koruyucu hekimlik.',
    requirements: [
      {
        id: 'vt-clin',
        name: 'Klinik Dahiliye, Cerrahi & Yoğun Bakım',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['veteriner', 'dahiliye', 'cerrahi', 'anestezi', 'aşılama', 'yoğun bakım', 'koruyucu hekimlik'],
        reason: 'Hayvan hastanesi ve klinik hekimliğinin temel uygulama alanlarıdır.',
      },
      {
        id: 'vt-diag',
        name: 'Ultrasonografi, Dijital Röntgen & Laboratuvar Yorumlama',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['ultrason', 'röntgen', 'hemogram', 'biyokimya', 'petvet', 'e-reçete'],
        reason: 'Hızlı ve isabetli tanı koyma kapasitesini yükseltir.',
      },
    ],
  },
  {
    id: 'architect-interior',
    title: 'Mimar & İç Mimar (BIM / Revit)',
    sector: 'Mimarlık, İnşaat & Yapı',
    summary: 'Mimari konsept, uygulama projeleri, BIM koordinasyonu, 3D görselleştirme ve mevzuat.',
    requirements: [
      {
        id: 'ar-bim',
        name: 'Revit BIM & AutoCAD Uygulama Çizimi',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['revit', 'bim', 'autocad', 'navisworks', 'uygulama projesi', 'ruhsat', 'pafta'],
        reason: 'Modern mimarlık ofislerinin ve büyük ölçekli yapı projelerinin standart aracıdır.',
      },
      {
        id: 'ar-3d',
        name: '3D Modelleme & Görselleştirme (Rhino / SketchUp / Lumion)',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['rhino', 'sketchup', '3ds max', 'lumion', 'v-ray', 'enscape', 'grasshopper', 'photoshop'],
        reason: 'Konsept tasarım sunumları ve işveren onay süreçlerini hızlandırır.',
      },
      {
        id: 'ar-reg',
        name: 'İmar / Yangın Yönetmeliği & Şantiye Koordinasyonu',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['imar', 'yönetmelik', 'leed', 'şantiye', 'mahal listesi', 'detay'],
        reason: 'Tasarımın sahada hatasız ve mevzuata uygun uygulanmasını sağlar.',
      },
    ],
  },
  {
    id: 'civil-site-eng',
    title: 'İnşaat Mühendisi & Şantiye Şefi',
    sector: 'Mimarlık, İnşaat & Yapı',
    summary: 'Şantiye yönetimi, metraj-hakediş, iş programı (Primavera P6), statik ve taşeron kontrolü.',
    requirements: [
      {
        id: 'cv-site',
        name: 'Şantiye İmalat, Kaba/İnce Yapı & Taşeron Yönetimi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['şantiye', 'betonarme', 'kaba yapı', 'ince yapı', 'taşeron', 'tbdy', 'statik'],
        reason: 'Saha mühendisliği ve proje teslim kalitesinin ana belirleyicisidir.',
      },
      {
        id: 'cv-plan',
        name: 'Metraj, Hakediş & Primavera P6 / MS Project',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['hakediş', 'metraj', 'primavera', 'ms project', 'autocad', 'sap2000', 'idecad', 'amp'],
        reason: 'Maliyet kontrolü ve iş programına uyum için teknik ofis ve sahada zorunludur.',
      },
      {
        id: 'cv-hse',
        name: 'FIDIC Sözleşmeleri & Şantiye İSG Disiplini',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['fidic', 'isg', 'sözleşme', 'keşif', 'kesin hesap'],
        reason: 'Büyük ölçekli taahhüt projelerinde hukuki ve iş güvenliği risklerini azaltır.',
      },
    ],
  },
  {
    id: 'electrical-automation',
    title: 'Elektrik-Elektronik & PLC Otomasyon Mühendisi',
    sector: 'Üretim, Otomotiv & Mühendislik',
    summary: 'PLC/SCADA programlama, EPLAN pano tasarımı, sürücü/sensör devreye alma ve enerji sistemleri.',
    requirements: [
      {
        id: 'ea-plc',
        name: 'PLC & SCADA Programlama (Siemens TIA Portal / WinCC)',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['plc', 'scada', 'tia portal', 'siemens', 's7', 'hmi', 'profinet', 'modbus', 'otomasyon'],
        reason: 'Endüstriyel üretim hatlarının kalbini oluşturan temel otomasyon becerisidir.',
      },
      {
        id: 'ea-eplan',
        name: 'EPLAN P8 / AutoCAD Electrical Pano Projelendirme',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['eplan', 'autocad electrical', 'pano', 'yg', 'ag', 'invertör', 'servo'],
        reason: 'Standartlara uygun elektrik projesi ve arıza takibi için aranır.',
      },
    ],
  },
  {
    id: 'food-agri-eng',
    title: 'Gıda & Ziraat Mühendisi',
    sector: 'Gıda, Tarım & Kalite',
    summary: 'BRCGS/IFS/ISO 22000 gıda güvenliği, HACCP, laboratuvar analizi ve üretim/tarım kalitesi.',
    requirements: [
      {
        id: 'fa-qual',
        name: 'BRCGS, IFS, ISO 22000 & HACCP Kalite Sistemleri',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['brc', 'brcgs', 'ifs', 'iso 22000', 'haccp', 'gıda güvenliği', 'kodeks', 'kalite güvence'],
        reason: 'Gıda üretim ve ihracat tesislerinde yasal ve ticari zorunluluktur.',
      },
      {
        id: 'fa-lab',
        name: 'Laboratuvar Analizi, Raf Ömrü & Üretim Süreçleri',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['mikrobiyoloji', 'raf ömrü', 'analiz', 'ar-ge', 'ziraat', 'tarım', 'capa', 'sap'],
        reason: 'Ürün güvenliğini ve reçete/verim optimizasyonunu garanti altına alır.',
      },
    ],
  },
  {
    id: 'devops-cloud',
    title: 'DevOps & Bulut (Cloud) Altyapı Mühendisi',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'Kubernetes, Terraform (IaC), AWS/GCP/Azure, CI/CD otomasyonu ve SRE gözlemlenebilirlik.',
    requirements: [
      {
        id: 'do-k8s',
        name: 'Docker & Kubernetes Konteyner Orkestrasyonu',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['kubernetes', 'k8s', 'docker', 'helm', 'eks', 'gke', 'konteyner'],
        reason: 'Ölçeklenebilir mikroservis mimarilerinin üretim standardıdır.',
      },
      {
        id: 'do-iac',
        name: 'Bulut (AWS/GCP/Azure) & Terraform / CI-CD',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['aws', 'gcp', 'azure', 'terraform', 'github actions', 'gitlab ci', 'argocd', 'ci/cd', 'linux'],
        reason: 'Tekrarlanabilir altyapı kurulumu ve hızlı sıfır-kesinti dağıtım sağlar.',
      },
      {
        id: 'do-obs',
        name: 'Gözlemlenebilirlik (Prometheus / Grafana / ELK)',
        category: 'Metodoloji',
        importance: 'Öncelikli',
        keywords: ['prometheus', 'grafana', 'loki', 'datadog', 'sre', 'monitoring', 'bash', 'python'],
        reason: 'Kesinti süresini (MTTR) azaltır ve yüksek SLA sağlar.',
      },
    ],
  },
  {
    id: 'qa-automation',
    title: 'QA & Yazılım Test Otomasyon Mühendisi (SDET)',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'E2E test otomasyonu (Playwright/Cypress/Selenium), API testi, yük testi ve ISTQB süreçleri.',
    requirements: [
      {
        id: 'qa-auto',
        name: 'Web/Mobil Test Otomasyon (Playwright / Cypress / Selenium)',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['playwright', 'cypress', 'selenium', 'appium', 'test otomasyon', 'e2e', 'regresyon'],
        reason: 'Hızlı sürüm döngülerinde hatasız canlıya alımın temel garantisidir.',
      },
      {
        id: 'qa-api',
        name: 'API & Performans Testi (Postman / k6 / JMeter / SQL)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['postman', 'restassured', 'k6', 'jmeter', 'sql', 'istqb', 'jira', 'api test'],
        reason: 'Sadece arayüz değil arka uç servis ve performans kalitesini de doğrular.',
      },
    ],
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Siber Güvenlik Analisti (SOC & Pentest)',
    sector: 'Yazılım, Bilişim & Teknoloji',
    summary: 'SIEM tehdit izleme, olay müdahalesi, web/ağ sızma testi (OWASP) ve ISO 27001 güvenliği.',
    requirements: [
      {
        id: 'cs-soc',
        name: 'SIEM, Olay Müdahalesi & Tehdit Avcılığı',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['siem', 'qradar', 'splunk', 'sentinel', 'soc', 'mitre', 'edr', 'olay müdahale'],
        reason: 'Kurumsal ağlarda saldırıların erken tespiti ve durdurulması için zorunludur.',
      },
      {
        id: 'cs-pen',
        name: 'Sızma Testi & Zafiyet Analizi (OWASP / Burp Suite / Nmap)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['pentest', 'burp suite', 'nmap', 'owasp', 'metasploit', 'iso 27001', 'kvkk', 'security+'],
        reason: 'Uygulama ve sistem zafiyetlerini saldırganlardan önce kapatmayı sağlar.',
      },
    ],
  },
  {
    id: 'social-media-pr',
    title: 'Sosyal Medya, PR & Kurumsal İletişim Uzmanı',
    sector: 'Tasarım, Medya & Kreatif Ajans',
    summary: 'İçerik stratejisi, influencer pazarlama, basın/medya ilişkileri, kriz iletişimi ve etkileşim analitiği.',
    requirements: [
      {
        id: 'sm-strat',
        name: 'İçerik Stratejisi, Kısa Video & Topluluk Yönetimi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['sosyal medya', 'reels', 'tiktok', 'influencer', 'içerik', 'topluluk', 'pr', 'basın bülteni'],
        reason: 'Marka bilinirliğini ve organik etkileşimi büyüten temel iletişim becerileridir.',
      },
      {
        id: 'sm-tools',
        name: 'Meta Business Suite, Analitik & Kriz/İtibar Yönetimi',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['meta business', 'canva', 'capcut', 'kriz iletişimi', 'medya ilişkileri', 'roas', 'analytics'],
        reason: 'Yaratıcı iletişimi ölçülebilir iş sonuçlarına bağlar.',
      },
    ],
  },
  {
    id: 'video-motion',
    title: 'Video Kurgu & Motion Graphics Uzmanı',
    sector: 'Tasarım, Medya & Kreatif Ajans',
    summary: 'Premiere Pro, After Effects, DaVinci Resolve renk düzenleme, ses tasarımı ve prodüksiyon.',
    requirements: [
      {
        id: 'vm-edit',
        name: 'Premiere Pro, After Effects & DaVinci Resolve',
        category: 'Araç & Platform',
        importance: 'Zorunlu',
        keywords: ['premiere', 'after effects', 'davinci', 'motion', 'kurgu', 'color grading', 'cinema 4d', 'blender'],
        reason: 'Ajans, reklam ve dijital medya prodüksiyonunun endüstri standartlarıdır.',
      },
      {
        id: 'vm-prod',
        name: 'Showreel, Ses Tasarımı & Hikâye Anlatımı',
        category: 'Teknik',
        importance: 'Öncelikli',
        keywords: ['showreel', 'sound design', 'storyboard', 'kamera', 'prodüksiyon', 'reklam filmi'],
        reason: 'İzleyici tutundurma oranını ve marka algısını doğrudan etkiler.',
      },
    ],
  },
  {
    id: 'real-estate-retail',
    title: 'Gayrimenkul Danışmanı, Mağaza Müdürü & Perakende',
    sector: 'Gayrimenkul, Perakende & Müşteri Deneyimi',
    summary: 'Portföy/mağaza ciro yönetimi, ekspertiz, KPI (UPT/ATV/CR), ekip liderliği ve CRM.',
    requirements: [
      {
        id: 'rr-sales',
        name: 'Ciro, Portföy, Müzakere & Kapanış Yönetimi',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['gayrimenkul', 'portföy', 'mağaza', 'perakende', 'ciro', 'müzakere', 'ekspertiz', 'tapu', 'myk'],
        reason: 'Doğrudan gelir üreten saha ve mağaza başarısının ana ölçütüdür.',
      },
      {
        id: 'rr-kpi',
        name: 'Perakende KPI, Stok/Envanter & Ekip Yönetimi',
        category: 'İletişim & Analitik',
        importance: 'Öncelikli',
        keywords: ['upt', 'atv', 'cr', 'stok', 'nebim', 'crm', 'vardiya', 'görsel düzenleme', 'nps'],
        reason: 'Sürdürülebilir mağaza ve bölge kârlılığı için gereklidir.',
      },
    ],
  },
  {
    id: 'customer-success',
    title: 'Müşteri Başarı (CSM) & Destek Takım Lideri',
    sector: 'Gayrimenkul, Perakende & Müşteri Deneyimi',
    summary: 'Kurumsal onboarding, churn azaltma, QBR, upsell, CSAT/NPS ve destek platformları.',
    requirements: [
      {
        id: 'csm-ret',
        name: 'Onboarding, Churn Önleme & Yenileme (Renewal)',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['customer success', 'onboarding', 'churn', 'qbr', 'upsell', 'csat', 'nps', 'müşteri ilişkileri'],
        reason: 'Mevcut müşteri gelirini koruma ve büyütmenin temel göstergeleridir.',
      },
      {
        id: 'csm-tool',
        name: 'CRM & Destek Sistemleri (HubSpot / Zendesk / Intercom)',
        category: 'Araç & Platform',
        importance: 'Öncelikli',
        keywords: ['hubspot', 'zendesk', 'intercom', 'salesforce', 'jira', 'sla', 'çağrı merkezi'],
        reason: 'Müşteri taleplerini ölçülebilir SLA standartlarıyla çözmeyi sağlar.',
      },
    ],
  },
  {
    id: 'sports-beauty-tech',
    title: 'Spor Antrenörü, Tekniker (CNC) & Estetisyen',
    sector: 'Spor, Teknik Hizmetler & Güzellik',
    summary: 'Uygulamalı mesleki yeterlilik (MYK/MEB), cihaz/tezgâh uzmanlığı, hijyen/İSG ve müşteri/üretim kalitesi.',
    requirements: [
      {
        id: 'sbt-cert',
        name: 'Resmi Mesleki Yeterlilik / Federasyon / MEB Belgesi',
        category: 'Metodoloji',
        importance: 'Zorunlu',
        keywords: ['myk', 'meb', 'ustalık', 'kademe', 'antrenör', 'cnc', 'estetisyen', 'hijyen', 'isg', 'ilk yardım'],
        reason: 'Uygulamalı teknik, spor ve güzellik mesleklerinde yasal çalışma ve güven şartıdır.',
      },
      {
        id: 'sbt-app',
        name: 'Saha Uygulaması, Cihaz/Tezgâh & Ölçülebilir Sonuç',
        category: 'Teknik',
        importance: 'Zorunlu',
        keywords: ['fanuc', 'siemens', 'mikrometre', 'hydrafacial', 'lazer', 'personal trainer', 'pilates', 'inbody', 'bakım'],
        reason: 'Müşteri memnuniyeti veya hatasız üretim çıktısı ile doğrudan değer yaratır.',
      },
    ],
  },
];

interface SkillGapAnalysisCardProps {
  cvData: CVData;
  careerGoal: string;
  sector: string;
  selectedRoleId?: string;
  onRoleIdChange?: (roleId: string) => void;
  onSelectRole: (roleTitle: string, roleSector: string) => void;
  onAddSkillToCV: (skillName: string, categoryLabel?: string) => void;
  onNotify: (msg: string) => void;
}

type GapFilterTab = 'all' | 'missing' | 'matched';

function normalizeTurkish(str: string): string {
  return str
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function inferBestRoleId(careerGoal: string, sector: string): string {
  const g = normalizeTurkish(careerGoal || '');
  if (g.includes('frontend') || g.includes('on yuz') || g.includes('arayuz')) return 'frontend-dev';
  if (g.includes('backend') || g.includes('arka yuz')) return 'backend-dev';
  if (g.includes('full-stack') || g.includes('fullstack') || g.includes('yazilim')) return 'fullstack-dev';
  if (g.includes('veri') || g.includes('data') || g.includes('analist') || g.includes('bi')) return 'data-analyst';
  if (g.includes('yapay zeka') || g.includes('makine ogrenme') || g.includes('ai') || g.includes('ml')) return 'ai-ml-eng';
  if (g.includes('tasarim') || g.includes('ui') || g.includes('ux') || g.includes('grafik')) return 'ui-ux-designer';
  if (g.includes('urun') || g.includes('product') || g.includes('is gelistirme')) return 'product-manager';
  if (g.includes('savunma') || g.includes('havacilik') || g.includes('gomulu')) return 'defense-rnd';
  if (g.includes('makine') || g.includes('uretim') || g.includes('endustri') || g.includes('muhendis')) return 'mech-prod-eng';
  if (g.includes('finans') || g.includes('denetim') || g.includes('banka') || g.includes('muhasebe')) return 'finance-analyst';
  if (g.includes('pazarlama') || g.includes('marketing') || g.includes('e-ticaret')) return 'digital-marketing';

  const bySector = TARGET_ROLE_PROFILES.find((r) => r.sector === sector);
  return bySector ? bySector.id : TARGET_ROLE_PROFILES[0].id;
}

export const SkillGapAnalysisCard: React.FC<SkillGapAnalysisCardProps> = ({
  cvData,
  careerGoal,
  sector,
  selectedRoleId: controlledRoleId,
  onRoleIdChange,
  onSelectRole,
  onAddSkillToCV,
  onNotify,
}) => {
  const [internalRoleId, setInternalRoleId] = useState<string>(() =>
    inferBestRoleId(careerGoal, sector)
  );
  const selectedRoleId = controlledRoleId || internalRoleId;
  const [activeFilter, setActiveFilter] = useState<GapFilterTab>('all');

  const selectedRole = useMemo(
    () =>
      TARGET_ROLE_PROFILES.find((r) => r.id === selectedRoleId) ||
      TARGET_ROLE_PROFILES[0],
    [selectedRoleId]
  );

  // Build searchable slices from the live CV so we can tell WHERE a skill was found
  const cvIndex = useMemo(() => {
    const rawSkills = cvData.skills.flatMap((g) => g.items).filter((s) => s.trim());
    const skillsCorpus = normalizeTurkish(rawSkills.join(' | '));
    const experienceCorpus = normalizeTurkish(
      [
        ...cvData.experience.map((e) => `${e.role} ${e.company} ${e.description}`),
        ...cvData.projects.map((p) => `${p.name} ${p.technologies} ${p.description}`),
        ...cvData.certificates.map((c) => `${c.name} ${c.issuer}`),
        ...cvData.education.map((ed) => `${ed.department} ${ed.coursework}`),
        ...cvData.languages.map((l) => `${l.language} ${l.proficiency}`),
        cvData.summary,
        cvData.personal.title,
      ].join(' | ')
    );

    return {
      rawSkills,
      skillsCorpus,
      experienceCorpus,
    };
  }, [cvData]);

  // Evaluate each requirement against the live CV
  const evaluatedRequirements = useMemo(() => {
    return selectedRole.requirements.map((req) => {
      const normalizedReqName = normalizeTurkish(req.name);
      const matchedInSkills = req.keywords.filter((kw) =>
        cvIndex.skillsCorpus.includes(normalizeTurkish(kw))
      );
      const matchedInContext = req.keywords.filter((kw) =>
        cvIndex.experienceCorpus.includes(normalizeTurkish(kw))
      );
      const exactTitleInSkills = cvIndex.skillsCorpus.includes(normalizedReqName);

      const isMatched =
        exactTitleInSkills ||
        matchedInSkills.length > 0 ||
        matchedInContext.length > 0;

      const sourceLabel =
        exactTitleInSkills || matchedInSkills.length > 0
          ? 'CV Beceriler bölümü'
          : matchedInContext.length > 0
          ? 'Deneyim / Proje / Dil metni'
          : null;

      const matchedTerms = Array.from(
        new Set([...matchedInSkills, ...matchedInContext])
      ).slice(0, 3);

      return {
        ...req,
        isMatched,
        sourceLabel,
        matchedTerms,
      };
    });
  }, [selectedRole, cvIndex]);

  const matchedItems = useMemo(
    () => evaluatedRequirements.filter((r) => r.isMatched),
    [evaluatedRequirements]
  );
  const missingItems = useMemo(
    () => evaluatedRequirements.filter((r) => !r.isMatched),
    [evaluatedRequirements]
  );

  const mandatoryMissingCount = useMemo(
    () => missingItems.filter((r) => r.importance === 'Zorunlu').length,
    [missingItems]
  );

  const totalReqs = evaluatedRequirements.length;
  const coveragePct =
    totalReqs > 0 ? Math.round((matchedItems.length / totalReqs) * 100) : 0;

  const visibleItems = useMemo(() => {
    const ordered = [...missingItems, ...matchedItems];
    if (activeFilter === 'missing') return missingItems;
    if (activeFilter === 'matched') return matchedItems;
    return ordered;
  }, [activeFilter, missingItems, matchedItems]);

  const handleRoleChange = (nextRoleId: string) => {
    setInternalRoleId(nextRoleId);
    onRoleIdChange?.(nextRoleId);
    const nextRole = TARGET_ROLE_PROFILES.find((r) => r.id === nextRoleId);
    if (nextRole) {
      onSelectRole(nextRole.title, nextRole.sector);
    }
  };

  const handleAddSingleSkill = (skillName: string) => {
    onAddSkillToCV(skillName, 'Hedef Pozisyon Becerileri');
    onNotify(`"${skillName}" CV’nizin Beceriler bölümüne eklendi.`);
  };

  const handleAddAllMissing = () => {
    if (missingItems.length === 0) return;
    missingItems.forEach((item) => {
      onAddSkillToCV(item.name, 'Hedef Pozisyon Becerileri');
    });
    onNotify(
      `${missingItems.length} eksik beceri CV’nizin Beceriler bölümüne eklendi.`
    );
  };

  return (
    <section
      aria-label="Beceri Açığı Analiz Kartı"
      className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 overflow-hidden"
    >
      {/* Top Header & Target Role Selector */}
      <div className="p-6 border-b border-slate-200 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              Beceri Açığı Analiz Kartı
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedRole.sector}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              CV’de {cvIndex.rawSkills.length} beceri tarandı
            </span>
          </div>
          <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-100 text-balance">
            {selectedRole.title} Gereksinimleri ile CV Karşılaştırması
          </h3>
          <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            {selectedRole.summary}
          </p>
        </div>

        <div className="w-full lg:w-80 shrink-0 space-y-1.5">
          <label
            htmlFor="skill-gap-role-select"
            className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
          >
            Karşılaştırılacak Hedef Pozisyon
          </label>
          <select
            id="skill-gap-role-select"
            value={selectedRoleId}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-medium bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-zinc-700 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
          >
            {TARGET_ROLE_PROFILES.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quantitative Readiness Summary Strip (Tabular Figures, Hairline Dividers, Zero Nested Cards) */}
      <div className="px-6 py-4 bg-slate-50/70 dark:bg-zinc-950/60 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Pozisyon Gereksinim Karşılama Oranı
            </span>
            <span className="text-base font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
              %{coveragePct}
            </span>
          </div>
          <div
            className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={coveragePct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Hedef pozisyon beceri karşılama yüzdesi"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                coveragePct >= 75
                  ? 'bg-emerald-600'
                  : coveragePct >= 45
                  ? 'bg-indigo-600'
                  : 'bg-amber-500'
              }`}
              style={{ width: `${coveragePct}%` }}
            />
          </div>
        </div>

        <div className="md:col-span-7 grid grid-cols-3 divide-x divide-slate-200 dark:divide-zinc-800">
          <div className="px-3 first:pl-0">
            <div className="text-xs text-slate-500 dark:text-zinc-400">
              CV’de Mevcut
            </div>
            <div className="mt-0.5 text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {matchedItems.length} / {totalReqs}
            </div>
          </div>
          <div className="px-3">
            <div className="text-xs text-slate-500 dark:text-zinc-400">
              Eksik Beceri
            </div>
            <div className="mt-0.5 text-lg font-bold text-rose-700 dark:text-rose-400 tabular-nums">
              {missingItems.length}
            </div>
          </div>
          <div className="px-3">
            <div className="text-xs text-slate-500 dark:text-zinc-400">
              Zorunlu Eksik
            </div>
            <div className="mt-0.5 text-lg font-bold text-amber-700 dark:text-amber-400 tabular-nums">
              {mandatoryMissingCount}
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar: Segmented Filter + Bulk Action */}
      <div className="px-6 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800 rounded-lg"
          role="tablist"
          aria-label="Beceri filtresi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'all'}
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-2xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            Tümü ({totalReqs})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'missing'}
            onClick={() => setActiveFilter('missing')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === 'missing'
                ? 'bg-white dark:bg-zinc-900 text-rose-700 dark:text-rose-400 shadow-2xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            Eksik Beceriler ({missingItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'matched'}
            onClick={() => setActiveFilter('matched')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === 'matched'
                ? 'bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-400 shadow-2xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            CV’de Mevcut ({matchedItems.length})
          </button>
        </div>

        <div className="flex items-center gap-3">
          {missingItems.length > 0 && (
            <button
              type="button"
              onClick={handleAddAllMissing}
              className="px-3.5 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Eksikleri CV’ye Aktar ({missingItems.length})
            </button>
          )}
        </div>
      </div>

      {/* Main Comparison Body: Structured Split Rows (Left: Current CV Skills Snapshot, Right: Gap List) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-zinc-800">
        {/* Left Column: Current CV Skills Inventory */}
        <div className="lg:col-span-4 p-6 space-y-4">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              CV’nizdeki Mevcut Beceriler
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Analizde CV’nizin Beceriler, Deneyim, Proje ve Sertifika alanları taranır.
            </p>
          </div>

          {cvIndex.rawSkills.length > 0 ? (
            <div className="space-y-3">
              {cvData.skills.map((group) => {
                const validItems = group.items.filter((s) => s.trim());
                if (validItems.length === 0) return null;
                return (
                  <div key={group.id} className="space-y-1">
                    <div className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      {group.category || 'Genel Beceriler'}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {validItems.join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-4 text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              CV’nizde henüz kayıtlı beceri bulunmuyor. Sağdaki eksik becerilerden bildiklerinizi tek tıkla CV’nize ekleyerek analizi anında güncelleyebilirsiniz.
            </div>
          )}

          {missingItems.length === 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Tebrikler! Seçili <strong>{selectedRole.title}</strong> pozisyonunun temel gereksinimlerinin tamamı CV’nizde yer alıyor.
              </span>
            </div>
          )}
        </div>

        {/* Right Column: Target Position Requirements & Missing Skills Table */}
        <div className="lg:col-span-8 divide-y divide-slate-100 dark:divide-zinc-800">
          {visibleItems.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Target className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                {activeFilter === 'missing'
                  ? 'Bu pozisyon için eksik beceri bulunmuyor.'
                  : 'Bu pozisyonla henüz eşleşen beceri tespit edilmedi.'}
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {activeFilter === 'missing'
                  ? 'Farklı bir hedef pozisyon seçerek yeni gelişim alanlarını inceleyebilirsiniz.'
                  : 'Eksik Beceriler sekmesinden sahip olduğunuz veya öğrenmek istediğiniz becerileri CV’nize ekleyebilirsiniz.'}
              </p>
            </div>
          ) : (
            visibleItems.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.isMatched ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        CV’de Mevcut
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          item.importance === 'Zorunlu'
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        Eksik ({item.importance})
                      </span>
                    )}
                    <span className="text-slate-300 dark:text-zinc-700" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-zinc-400">
                      {item.category}
                    </span>
                    {item.sourceLabel && (
                      <>
                        <span className="text-slate-300 dark:text-zinc-700" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-zinc-400">
                          Kaynak: {item.sourceLabel}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    {item.name}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {item.reason}
                    {item.matchedTerms.length > 0 && (
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                        {' '}
                        (Eşleşen: {item.matchedTerms.join(', ')})
                      </span>
                    )}
                  </p>
                </div>

                <div className="shrink-0 flex items-center">
                  {item.isMatched ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                      <Check className="w-3.5 h-3.5" />
                      Karşılandı
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddSingleSkill(item.name)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      CV’ye Ekle
                      <ArrowRight className="w-3 h-3 opacity-70" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
