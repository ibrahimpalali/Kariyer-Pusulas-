import React, { useEffect, useMemo, useRef, useState } from 'react';
import { parseJsonResponseSafe, sanitizeExternalUrl } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  Loader2,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  CareerRoadmapAnalysis,
  CareerRoadmapResource,
  CareerSkillGapItem,
  CVData,
  ExperienceItem,
} from '../types/cv';
import { SkillGapAnalysisCard } from './SkillGapAnalysisCard';
import { GrowthProgressBar } from './GrowthProgressBar';
import {
  computeTargetRoleMatch,
  getTargetRoleById,
  inferTargetRoleId,
} from '../utils/careerMatch';
import { recordRoadmapProgress } from '../utils/emotionalTone';

interface CareerRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData;
  onAddSkillToCV: (skillName: string, categoryLabel?: string) => void;
  onAddCertificateToCV: (certName: string, issuer: string, url?: string) => void;
  onUpdateExperienceInCV: (
    expId: string,
    patch: Partial<Pick<ExperienceItem, 'role' | 'company' | 'description'>>
  ) => void;
  onAddExperienceToCV: (exp: {
    company: string;
    role: string;
    type: string;
    startDate: string;
    endDate: string;
    location: string;
    description: string;
  }) => void;
}

const SECTOR_OPTIONS = [
  'Yazılım, Bilişim & Teknoloji',
  'Sağlık, Tıp & Eczacılık',
  'Hukuk, Kamu & Regülasyon',
  'Mimarlık, İnşaat & Yapı',
  'Bankacılık, Finans & Denetim (Big 4)',
  'Finans, Bankacılık & Muhasebe',
  'Satış, Pazarlama & E-Ticaret',
  'Gayrimenkul, Perakende & Müşteri Deneyimi',
  'Üretim, Otomotiv & Mühendislik',
  'Üretim, Lojistik & Teknik Hizmetler',
  'Gıda, Tarım & Kalite',
  'Savunma Sanayi, Havacılık & Ar-Ge',
  'Tasarım, Medya & Kreatif Ajans',
  'Eğitim, Öğretmenlik & Akademi',
  'Turizm, Gastronomi & Havacılık',
  'İnsan Kaynakları & Operasyon',
  'Spor, Teknik Hizmetler & Güzellik',
  'Danışmanlık, İK & İş Geliştirme',
  'Akademik, TÜBİTAK & Lisansüstü',
];

interface SectorBenchmark {
  expectedSkills: {
    name: string;
    keywords: string[];
    category: CareerSkillGapItem['category'];
    priority: CareerSkillGapItem['priority'];
    targetLevel: number;
    reason: string;
    course: {
      title: string;
      provider: string;
      duration: string;
      url: string;
      description: string;
    };
    certificate: {
      title: string;
      provider: string;
      duration: string;
      url: string;
      description: string;
    };
    event: {
      title: string;
      provider: string;
      duration: string;
      url: string;
      description: string;
    };
  }[];
}

const SECTOR_BENCHMARKS: Record<string, SectorBenchmark> = {
  'Yazılım, Bilişim & Teknoloji': {
    expectedSkills: [
      {
        name: 'Git, CI/CD & Modern Versiyon Kontrolü',
        keywords: ['git', 'github', 'ci/cd', 'docker', 'devops'],
        category: 'Sektörel Araç',
        priority: 'Kritik',
        targetLevel: 90,
        reason:
          'Yazılım ekiplerinde kod entegrasyonu, PR süreçleri ve canlıya alma otomasyonu için temel işe alım kriteridir.',
        course: {
          title: 'Versiyon Kontrolleri: Git ve GitHub Uygulamalı Kursu',
          provider: 'BTK Akademi',
          duration: '14 Saat • Ücretsiz',
          url: 'https://www.btkakademi.gov.tr/portal/catalog',
          description:
            'Branch stratejileri, Pull Request akışları ve takım içi ortak yazılım geliştirme pratiği.',
        },
        certificate: {
          title: 'Docker & Konteyner Mimarisi Başarı Sertifikası',
          provider: 'Patika.dev / BTK Akademi',
          duration: '3 Hafta • Sertifikalı',
          url: 'https://www.patika.dev/programs',
          description:
            'Uygulamaları konteynerize etme ve mikroservis dağıtım süreçlerini belgeleyen teknik sertifika.',
        },
        event: {
          title: 'Coderspace Yazılım Bootcamp & Hackathon Serisi',
          provider: 'Coderspace',
          duration: 'Kayıtları Açık',
          url: 'https://coderspace.io/etkinlikler',
          description:
            'Türkiye’deki teknoloji şirketlerinin canlı vaka ve yazılım bootcamp başvuruları.',
        },
      },
      {
        name: 'SQL, Veri Modelleme & Veritabanı Performansı',
        keywords: ['sql', 'postgresql', 'mysql', 'mongodb', 'veritabanı', 'database'],
        category: 'Teknik Beceri',
        priority: 'Kritik',
        targetLevel: 88,
        reason:
          'Teknik mülakatlarda ve gerçek ürün geliştirmede veri sorgulama ve indeksleme bilgisi zorunludur.',
        course: {
          title: 'Uygulamalı SQL ve İlişkisel Veritabanı Tasarımı',
          provider: 'BTK Akademi & Patika.dev',
          duration: '18 Saat • Ücretsiz',
          url: 'https://www.btkakademi.gov.tr/portal/catalog',
          description:
            'JOIN yapıları, normalizasyon, indeksleme ve performanslı sorgu yazımı eğitimi.',
        },
        certificate: {
          title: 'Google Data Analytics / SQL Profesyonel Sertifikası',
          provider: 'Coursera / Google',
          duration: '4 Hafta • Uluslararası Sertifika',
          url: 'https://www.coursera.org/professional-certificates',
          description:
            'Veri analizi ve SQL sorgulama yetkinliğini uluslararası standartta doğrulayan sertifika.',
        },
        event: {
          title: 'Youthall Teknoloji & Veri Bilimi Staj Programları',
          provider: 'Youthall',
          duration: 'Kayıtları Açık',
          url: 'https://www.youthall.com/tr/events/',
          description:
            'Veri mühendisliği, backend ve analitik alanlarında açık kayıtlı şirket etkinlikleri.',
        },
      },
      {
        name: 'Bulut Bilişim (AWS / Azure / Cloud Deployment)',
        keywords: ['aws', 'azure', 'gcp', 'cloud', 'bulut', 'kubernetes'],
        category: 'Sertifikasyon',
        priority: 'Yüksek',
        targetLevel: 85,
        reason:
          'Modern yazılım ve veri pozisyonlarında bulut servisleriyle çalışabilme yetkinliği adayları öne çıkarır.',
        course: {
          title: 'AWS Cloud Practitioner Essentials Online Eğitimi',
          provider: 'AWS Skill Builder',
          duration: '12 Saat • Ücretsiz',
          url: 'https://explore.skillbuilder.aws/',
          description:
            'Temel bulut mimarisi, EC2, S3, sunucusuz mimari ve güvenlik prensipleri.',
        },
        certificate: {
          title: 'Microsoft Learn Azure Fundamentals (AZ-900) Hazırlık Sertifikası',
          provider: 'Microsoft Learn',
          duration: '20 Saat • Resmi Modül',
          url: 'https://learn.microsoft.com/tr-tr/training/',
          description:
            'Bulut servis modelleri ve kurumsal dağıtım altyapısını doğrulayan sertifika yolu.',
        },
        event: {
          title: 'TEKNOFEST Yazılım & Yapay Zeka Yarışmaları',
          provider: 'TEKNOFEST',
          duration: 'Başvuruları Açık',
          url: 'https://www.teknofest.org/tr/yarismalar/',
          description:
            'Bulut ve yapay zeka tabanlı takım projeleriyle jüri karşısında deneyim kazanma fırsatı.',
        },
      },
      {
        name: 'Birim Testi (Unit Testing) & Temiz Kod Mimarisi',
        keywords: ['test', 'jest', 'junit', 'pytest', 'clean code', 'tdd'],
        category: 'Teknik Beceri',
        priority: 'Yüksek',
        targetLevel: 82,
        reason:
          'Kurumsal yazılım ekiplerinde test yazma alışkanlığı, yeni mezun adayların en çok fark yarattığı alandır.',
        course: {
          title: 'Yazılım Kalite Güvencesi ve Otomatik Test Geliştirme',
          provider: 'Patika.dev',
          duration: '2 Hafta • Ücretsiz',
          url: 'https://www.patika.dev/programs',
          description:
            'Unit test, entegrasyon testi ve sürdürülebilir yazılım mimarisi pratikleri.',
        },
        certificate: {
          title: 'Meta Back-End / Front-End Developer Sertifika Programı',
          provider: 'Coursera / Meta',
          duration: '4 Hafta • Sertifikalı',
          url: 'https://www.coursera.org/professional-certificates',
          description:
            'Test odaklı geliştirme ve üretim kalitesinde kod standartlarını kapsayan sertifika.',
        },
        event: {
          title: 'Toptalent Teknoloji MT & Genç Yetenek Programları',
          provider: 'Toptalent',
          duration: 'Kayıtları Açık',
          url: 'https://toptalent.co/kariyer-programlari',
          description:
            'Kurumsal yazılım ve teknoloji şirketlerinin yeni mezun işe alım programları.',
        },
      },
      {
        name: 'Teknik İngilizce & Agile / Scrum Takım İletişimi',
        keywords: ['agile', 'scrum', 'jira', 'ingilizce', 'english'],
        category: 'Yabancı Dil & İletişim',
        priority: 'Önerilen',
        targetLevel: 85,
        reason:
          'Global dokümantasyon takibi ve çevik (Agile) sprint toplantılarında etkin rol almak için gereklidir.',
        course: {
          title: 'Agile ve Scrum Proje Yönetimi Temelleri',
          provider: 'BTK Akademi',
          duration: '8 Saat • Ücretsiz',
          url: 'https://www.btkakademi.gov.tr/portal/catalog',
          description:
            'Sprint planlama, backlog yönetimi, Jira kullanımı ve çevik takım kültürü.',
        },
        certificate: {
          title: 'Google Project Management / Agile Sertifikası',
          provider: 'Google Kariyer Sertifikaları',
          duration: '3 Hafta • Sertifikalı',
          url: 'https://grow.google/intl/tr/certificates/',
          description:
            'Scrum ritüelleri ve çevik ürün geliştirme süreçlerini belgeleyen sertifika.',
        },
        event: {
          title: 'Anadolu’da Kariyer & Küresel Teknoloji Zirveleri',
          provider: 'Youthall & Üniversite Toplulukları',
          duration: 'Kayıtları Açık',
          url: 'https://www.youthall.com/tr/events/',
          description:
            'Global teknoloji liderleriyle networking ve mülakat simülasyonu oturumları.',
        },
      },
    ],
  },
};

function buildBaselineRoadmap(
  cvData: CVData,
  careerGoal: string,
  sector: string
): CareerRoadmapAnalysis {
  const activeGoal =
    careerGoal.trim() || cvData.personal.title || 'Yeni Mezun / Stajyer Uzman';

  // Flatten all user CV text & skills to check what is already present
  const allSkillItems = cvData.skills.flatMap((g) => g.items);
  const allCertNames = cvData.certificates.map((c) => `${c.name} ${c.issuer}`);
  const allExpTexts = cvData.experience.map(
    (e) => `${e.company} ${e.role} ${e.description}`
  );
  const allProjTexts = cvData.projects.map(
    (p) => `${p.name} ${p.technologies} ${p.description}`
  );
  const fullCorpus = [
    ...allSkillItems,
    ...allCertNames,
    ...allExpTexts,
    ...allProjTexts,
    cvData.summary,
    cvData.personal.title,
  ]
    .join(' ')
    .toLowerCase();

  const benchmark =
    SECTOR_BENCHMARKS[sector] ||
    SECTOR_BENCHMARKS['Yazılım, Bilişim & Teknoloji'];

  const existingStrengths: string[] = [];
  allSkillItems.slice(0, 5).forEach((sk) => {
    if (sk.trim()) existingStrengths.push(sk.trim());
  });
  if (cvData.experience.length > 0) {
    existingStrengths.push(
      `${cvData.experience[0].company} (${cvData.experience[0].role}) Deneyimi`
    );
  }
  if (cvData.certificates.length > 0) {
    existingStrengths.push(
      `${cvData.certificates.length} Doğrulanmış Sertifika (${cvData.certificates[0].name})`
    );
  }

  const missingSkills: CareerSkillGapItem[] = [];
  const stage1Resources: CareerRoadmapResource[] = [];
  const stage2Resources: CareerRoadmapResource[] = [];
  const stage3Resources: CareerRoadmapResource[] = [];

  benchmark.expectedSkills.forEach((expSkill, idx) => {
    const matchedCount = expSkill.keywords.filter((kw) =>
      fullCorpus.includes(kw.toLowerCase())
    ).length;

    const currentLevel =
      matchedCount >= 2 ? 72 : matchedCount === 1 ? 45 : 20;
    const status: CareerSkillGapItem['status'] =
      matchedCount >= 2 ? 'partial' : 'missing';

    missingSkills.push({
      skillName: expSkill.name,
      category: expSkill.category,
      currentLevel,
      targetLevel: expSkill.targetLevel,
      priority: expSkill.priority,
      status,
      reason: expSkill.reason,
    });

    stage1Resources.push({
      id: `res-course-${idx}`,
      title: expSkill.course.title,
      type: 'course',
      provider: expSkill.course.provider,
      targetSkill: expSkill.name,
      duration: expSkill.course.duration,
      priority: expSkill.priority,
      url: expSkill.course.url,
      description: expSkill.course.description,
    });

    stage2Resources.push({
      id: `res-cert-${idx}`,
      title: expSkill.certificate.title,
      type: 'certificate',
      provider: expSkill.certificate.provider,
      targetSkill: expSkill.name,
      duration: expSkill.certificate.duration,
      priority: expSkill.priority,
      url: expSkill.certificate.url,
      description: expSkill.certificate.description,
    });

    stage3Resources.push({
      id: `res-event-${idx}`,
      title: expSkill.event.title,
      type: 'event',
      provider: expSkill.event.provider,
      targetSkill: expSkill.name,
      duration: expSkill.event.duration,
      priority: expSkill.priority,
      url: expSkill.event.url,
      description: expSkill.event.description,
    });
  });

  const skillScore = Math.min(92, Math.max(35, allSkillItems.length * 9));
  const expProjScore = Math.min(
    90,
    Math.max(30, cvData.experience.length * 22 + cvData.projects.length * 18)
  );
  const certScore = Math.min(
    95,
    Math.max(25, cvData.certificates.filter((c) => c.included !== false).length * 22)
  );
  const langScore = Math.min(
    92,
    Math.max(40, cvData.languages.length * 28 + (cvData.summary.length > 80 ? 20 : 5))
  );

  const overallMatchScore = Math.round(
    (skillScore + expProjScore + certScore + langScore) / 4
  );

  return {
    targetGoal: activeGoal,
    targetSector: sector,
    overallMatchScore,
    matchSummary: `"${activeGoal}" hedefiniz ve "${sector}" sektörü için mevcut CV’nizde ${allSkillItems.length} beceri, ${cvData.experience.length} iş/staj deneyimi ve ${cvData.certificates.length} sertifika tespit edildi. Hedef pozisyonda öne çıkmak için aşağıdaki eksik becerileri online kurs, sertifika ve açık etkinliklerle tamamlamanız önerilir.`,
    dimensionScores: [
      {
        label: 'Teknik & Araç Yetkinliği',
        currentScore: skillScore,
        targetScore: 90,
      },
      {
        label: 'İş/Staj & Proje Derinliği',
        currentScore: expProjScore,
        targetScore: 85,
      },
      {
        label: 'Sertifikasyon & Doğrulama',
        currentScore: certScore,
        targetScore: 88,
      },
      {
        label: 'Sektörel & İletişim Uyumu',
        currentScore: langScore,
        targetScore: 85,
      },
    ],
    existingStrengths:
      existingStrengths.length > 0
        ? existingStrengths
        : ['Temel Akademik Eğitim', 'Kariyer Motivasyonu'],
    missingSkills,
    stages: [
      {
        stageNumber: 1,
        title: '1. Aşama: Kritik Beceri Eksiklerini Kapatma & Online Kurslar',
        timeframe: '0 - 4 Hafta (Kısa Vade)',
        focusSummary:
          'CV’nizde hedef pozisyon için eksik görünen temel teknik ve sektörel araçları ücretsiz/erişilebilir online kurslarla hızla tamamlayın.',
        milestones: [
          'En yüksek öncelikli 2 eksik beceri için online kursa başla',
          'Öğrendiğin araçları mevcut CV Beceriler bölümüne ekle',
          'GitHub veya portfolyo hesabında kurs çıktısını yayınla',
        ],
        skillsToAcquire: missingSkills.slice(0, 2).map((m) => m.skillName),
        recommendedResources: stage1Resources.slice(0, 3),
      },
      {
        stageNumber: 2,
        title: '2. Aşama: Sertifikasyon & Uygulamalı Portfolyo Projesi',
        timeframe: '1 - 3 Ay (Orta Vade)',
        focusSummary:
          'İşverenlerin CV’de doğrulama aradığı alanlarda resmi sertifika programlarını tamamlayın ve ölçülebilir sonuç üreten 1 proje ekleyin.',
        milestones: [
          'En az 1 sektörel veya uluslararası sertifika sınavını/modülünü tamamla',
          'Sertifikayı CV’nin "Sertifikalar & Başarılar" bölümünde Öne Çıkan olarak işaretle',
          'Hedef pozisyona özel 1 uçtan uca vaka/uygulama projesi geliştir',
        ],
        skillsToAcquire: missingSkills.slice(1, 4).map((m) => m.skillName),
        recommendedResources: stage2Resources.slice(0, 3),
      },
      {
        stageNumber: 3,
        title: '3. Aşama: Açık Kayıtlı Etkinlik, Bootcamp & Mülakat Simülasyonu',
        timeframe: '3 - 6 Ay (Hedefe Ulaşma)',
        focusSummary:
          'Kayıtları açık olan bootcamp, hackathon ve genç yetenek programlarına başvurarak doğrudan işe alım havuzlarına girin.',
        milestones: [
          'Kaydı açık en az 2 bootcamp veya genç yetenek (MT/Staj) programına başvur',
          'Kariyer Pusulası Mülakat Hazırlık ve AI Mülakat Simülasyonu ile soru/cevap pratiği yap',
          'Güncellenmiş tek sayfa A4 CV ile hedef şirketlere başvurunu tamamla',
        ],
        skillsToAcquire: missingSkills.slice(2, 5).map((m) => m.skillName),
        recommendedResources: stage3Resources.slice(0, 3),
      },
    ],
  };
}

export const CareerRoadmapModal: React.FC<CareerRoadmapModalProps> = ({
  isOpen,
  onClose,
  cvData,
  onAddSkillToCV,
  onAddCertificateToCV,
  onUpdateExperienceInCV,
  onAddExperienceToCV,
}) => {
  const [careerGoal, setCareerGoal] = useState<string>(
    cvData.personal.title || 'Yeni Mezun / Stajyer Uzman'
  );
  const [sector, setSector] = useState<string>('Yazılım, Bilişim & Teknoloji');
  const [selectedRoleId, setSelectedRoleId] = useState<string>(() =>
    inferTargetRoleId(
      cvData.personal.title || 'Yeni Mezun / Stajyer Uzman',
      'Yazılım, Bilişim & Teknoloji'
    )
  );
  const [aiAnalysis, setAiAnalysis] = useState<CareerRoadmapAnalysis | null>(
    null
  );
  const [loadingAI, setLoadingAI] = useState<boolean>(false);
  const [errorAI, setErrorAI] = useState<string | null>(null);
  const [resourceFilter, setResourceFilter] = useState<
    'all' | 'course' | 'certificate' | 'event'
  >('all');
  const [completedMilestones, setCompletedMilestones] = useState<
    Record<string, boolean>
  >({});
  const [addedItemsNotice, setAddedItemsNotice] = useState<string | null>(null);

  useEffect(() => {
    if (cvData.personal.title && !careerGoal) {
      setCareerGoal(cvData.personal.title);
    }
  }, [cvData.personal.title, careerGoal]);

  const liveMatch = useMemo(
    () =>
      computeTargetRoleMatch(
        cvData,
        getTargetRoleById(selectedRoleId),
        careerGoal
      ),
    [cvData, selectedRoleId, careerGoal]
  );

  const baselineAnalysis = useMemo(() => {
    const base = buildBaselineRoadmap(cvData, careerGoal, sector);
    return {
      ...base,
      overallMatchScore: liveMatch.overallMatchPct,
    };
  }, [cvData, careerGoal, sector, liveMatch.overallMatchPct]);

  const activeRoadmap = useMemo(
    () =>
      aiAnalysis
        ? {
            ...aiAnalysis,
            overallMatchScore: liveMatch.overallMatchPct,
          }
        : baselineAnalysis,
    [aiAnalysis, baselineAnalysis, liveMatch.overallMatchPct]
  );

  const totalMilestonesCount = activeRoadmap.stages.reduce(
    (acc, st) => acc + st.milestones.length,
    0
  );
  const completedCount = Object.values(completedMilestones).filter(Boolean)
    .length;
  const roadmapProgressPct =
    totalMilestonesCount > 0
      ? Math.round((completedCount / totalMilestonesCount) * 100)
      : 0;

  const noticeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimeoutRef.current !== null) {
        window.clearTimeout(noticeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    recordRoadmapProgress({
      roadmapMatchPct: liveMatch.overallMatchPct,
      roadmapMilestonePct: roadmapProgressPct,
      roadmapCompletedCount: completedCount,
      roadmapTotalCount: totalMilestonesCount,
    });
  }, [
    isOpen,
    liveMatch.overallMatchPct,
    roadmapProgressPct,
    completedCount,
    totalMilestonesCount,
  ]);

  if (!isOpen) return null;

  const handleRunAIRoadmap = async () => {
    if (loadingAI) return;
    setLoadingAI(true);
    setErrorAI(null);
    try {
      const res = await byokFetch('/api/ai/career-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          careerGoal:
            careerGoal.trim() ||
            cvData.personal.title ||
            'Yeni Mezun / Stajyer Uzman',
          sector,
          cvData,
        }),
      });
      const json = await parseJsonResponseSafe<CareerRoadmapAnalysis>(
        res,
        'Kariyer gelişim haritası üretilemedi.'
      );
      if (!res.ok) {
        throw new Error(json.error || 'Kariyer gelişim haritası üretilemedi.');
      }
      setAiAnalysis(json as CareerRoadmapAnalysis);
    } catch (err: unknown) {
      setErrorAI(
        err instanceof Error
          ? err.message
          : 'AI analizi sırasında bir hata oluştu.'
      );
    } finally {
      setLoadingAI(false);
    }
  };

  const toggleMilestone = (key: string) => {
    setCompletedMilestones((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const allResources = activeRoadmap.stages.flatMap(
    (s) => s.recommendedResources
  );
  const filteredResources =
    resourceFilter === 'all'
      ? allResources
      : allResources.filter((r) => r.type === resourceFilter);

  const triggerNotice = (msg: string) => {
    setAddedItemsNotice(msg);
    if (noticeTimeoutRef.current !== null) {
      window.clearTimeout(noticeTimeoutRef.current);
    }
    noticeTimeoutRef.current = window.setTimeout(() => {
      setAddedItemsNotice(null);
      noticeTimeoutRef.current = null;
    }, 3200);
  };

  // SVG Circular Gauge math
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference -
    (Math.min(100, Math.max(0, activeRoadmap.overallMatchScore)) / 100) *
      circumference;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  Kariyer Gelişim Haritası & Eksik Beceri (Skill-Gap) Görselleştirmesi
                </h2>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-300 text-[11px] font-bold">
                  CV vs. İş Hedefi Analizi
                </span>
              </div>
              <p className="text-xs text-indigo-200">
                Girdiğiniz iş hedefi ile mevcut CV’nizi karşılaştırır; eksik kalan becerileri tamamlamanız için online kurs, sertifika ve etkinlik yol haritası sunar
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Career Goal & Sector Comparison Bar */}
        <div className="px-6 py-3.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-end gap-3 shrink-0">
          <div className="flex-1 min-w-[220px]">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Hedeflediğiniz İş / Pozisyon
            </label>
            <input
              type="text"
              value={careerGoal}
              onChange={(e) => {
                const nextGoal = e.target.value;
                setCareerGoal(nextGoal);
                setSelectedRoleId(inferTargetRoleId(nextGoal, sector));
                setAiAnalysis(null);
              }}
              placeholder="Örn: Full-Stack Yazılım Mühendisi, Savunma Sanayi Ar-Ge Mühendisi, Veri Analisti..."
              className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600"
            />
          </div>

          <div className="w-full sm:w-64">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Hedef Sektör
            </label>
            <select
              value={sector}
              onChange={(e) => {
                const nextSector = e.target.value;
                setSector(nextSector);
                setSelectedRoleId(inferTargetRoleId(careerGoal, nextSector));
                setAiAnalysis(null);
              }}
              className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600"
            >
              {SECTOR_OPTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleRunAIRoadmap}
            disabled={loadingAI}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-extrabold rounded-xl flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            {loadingAI ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-300" />
            )}
            {loadingAI
              ? 'AI Haritayı Hesaplıyor...'
              : 'AI ile Kişiselleştirilmiş Harita Üret'}
          </button>
        </div>

        {addedItemsNotice && (
          <div className="px-6 py-2 bg-emerald-600 text-white text-xs font-bold flex items-center justify-between shrink-0">
            <span>✓ {addedItemsNotice}</span>
          </div>
        )}

        {errorAI && (
          <div className="px-6 py-2 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-semibold shrink-0">
            {errorAI}
          </div>
        )}

        {/* Main Scrollable Visualization Body */}
        <div className="p-6 overflow-y-auto space-y-8 bg-slate-50/70 dark:bg-zinc-950/70">
          {/* DYNAMIC GROWTH PROGRESS BAR — LIVE TARGET POSITION COMPATIBILITY */}
          <GrowthProgressBar
            cvData={cvData}
            selectedRoleId={selectedRoleId}
            careerGoal={careerGoal}
            onAddSkillToCV={onAddSkillToCV}
            onUpdateExperienceInCV={onUpdateExperienceInCV}
            onAddExperienceToCV={onAddExperienceToCV}
            onNotify={triggerNotice}
          />

          {/* SECTION 0: TARGET POSITION SKILL GAP ANALYSIS CARD */}
          <SkillGapAnalysisCard
            cvData={cvData}
            careerGoal={careerGoal}
            sector={sector}
            selectedRoleId={selectedRoleId}
            onRoleIdChange={(nextId) => {
              setSelectedRoleId(nextId);
              setAiAnalysis(null);
            }}
            onSelectRole={(roleTitle, roleSector) => {
              setCareerGoal(roleTitle);
              setSector(roleSector);
              setAiAnalysis(null);
            }}
            onAddSkillToCV={onAddSkillToCV}
            onNotify={triggerNotice}
          />

          {/* SECTION 1: VISUAL READINESS SCORE & 4-AXIS COMPETENCY COMPARISON */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Circular SVG Goal Match Score */}
            <div className="lg:col-span-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-4">
                <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                  <svg className="w-28 h-28 -rotate-90" viewBox="0 0 108 108">
                    <circle
                      cx="54"
                      cy="54"
                      r={radius}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="10"
                    />
                    <circle
                      cx="54"
                      cy="54"
                      r={radius}
                      fill="none"
                      stroke={
                        activeRoadmap.overallMatchScore >= 75
                          ? '#10b981'
                          : activeRoadmap.overallMatchScore >= 50
                          ? '#4f46e5'
                          : '#f59e0b'
                      }
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-slate-900">
                      %{activeRoadmap.overallMatchScore}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-slate-500">
                      Hedef Uyumu
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    Hedef Pozisyon Analizi
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                    {activeRoadmap.targetGoal}
                  </h3>
                  <div className="text-xs font-semibold text-slate-500">
                    {activeRoadmap.targetSector}
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {activeRoadmap.matchSummary}
              </p>
            </div>

            {/* 4-Dimension Visual Competency Chart (Current CV vs. Target Goal) */}
            <div className="lg:col-span-8 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                    Mevcut CV Yetkinliği vs. Hedef Pozisyon Beklentisi
                  </h3>
                  <p className="text-xs text-slate-500">
                    Mavi çubuk mevcut CV’nizi, kesikli çizgi ise hedef pozisyon için beklenen seviyeyi gösterir
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5 text-indigo-700">
                    <span className="w-3 h-3 rounded-xs bg-indigo-600 inline-block" />
                    Mevcut CV Seviyeniz
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-700">
                    <span className="w-3 h-3 rounded-xs bg-amber-400 inline-block" />
                    Hedef Beklenti
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {activeRoadmap.dimensionScores.map((dim, idx) => {
                  const gap = Math.max(0, dim.targetScore - dim.currentScore);
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">
                          {dim.label}
                        </span>
                        <span className="font-extrabold text-indigo-700">
                          %{dim.currentScore}{' '}
                          <span className="text-slate-400 font-normal">
                            / Hedef %{dim.targetScore}
                          </span>
                        </span>
                      </div>

                      {/* Dual Layer Progress Bar */}
                      <div className="relative h-3 w-full rounded-full bg-slate-200 overflow-hidden">
                        {/* Target Benchmark Marker Bar */}
                        <div
                          className="absolute top-0 left-0 h-full bg-amber-300/60 rounded-full"
                          style={{ width: `${Math.min(100, dim.targetScore)}%` }}
                        />
                        {/* Current CV Score Bar */}
                        <div
                          className="absolute top-0 left-0 h-full bg-indigo-600 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, dim.currentScore)}%`,
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">
                          {gap > 15
                            ? `Hedefe ulaşmak için +${gap} puan gelişim alanı var`
                            : 'Hedef beklentiye oldukça yakın'}
                        </span>
                        <span
                          className={`font-bold ${
                            gap > 25
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {gap > 0 ? `Eksik: %${gap}` : 'Tamamlandı'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SECTION 2: SKILL-GAP MATRIX (MEVCUT BECERİLER VS. EKSİK KALAN BECERİLER) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Existing Strengths in CV */}
            <div className="lg:col-span-4 p-5 rounded-2xl bg-emerald-950 text-white space-y-3.5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <h3 className="text-sm font-extrabold">
                    CV’nizde Tespit Edilen Güçlü Yönler ({activeRoadmap.existingStrengths.length})
                  </h3>
                </div>
                <p className="text-xs text-emerald-200 leading-relaxed">
                  Bu yetkinlikler ve deneyimler mevcut CV’nizde yer alıyor ve hedef pozisyonunuzu doğrudan destekliyor:
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeRoadmap.existingStrengths.map((str, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-emerald-900/90 border border-emerald-700 text-emerald-100 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      {str}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-900/60 border border-emerald-800 text-[11px] text-emerald-200">
                <strong>İpucu:</strong> Sağdaki eksik becerilerden bildiklerinizi veya kursla tamamladıklarınızı tek tıkla CV’nize ekleyebilirsiniz.
              </div>
            </div>

            {/* Right: Missing / To-Be-Completed Skills Visualization */}
            <div className="lg:col-span-8 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Target className="w-4 h-4 text-rose-600" />
                    Hedef Pozisyon İçin Eksik Kalan / Güçlendirilecek Beceriler ({activeRoadmap.missingSkills.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    İş hedefiniz ile mevcut CV’niz arasındaki beceri farkları ve öncelik sırası
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {activeRoadmap.missingSkills.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:shadow-xs transition-all flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                            {item.category}
                          </span>
                          <h4 className="text-xs font-extrabold text-slate-900">
                            {item.skillName}
                          </h4>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                            item.priority === 'Kritik'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : item.priority === 'Yüksek'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-blue-100 text-blue-800 border border-blue-200'
                          }`}
                        >
                          {item.priority} Öncelik
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {item.reason}
                      </p>
                    </div>

                    <div className="space-y-2 pt-1 border-t border-slate-200/70">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 font-medium">
                          CV Uyumu: %{item.currentLevel} → Hedef: %{item.targetLevel}
                        </span>
                        <button
                          onClick={() => {
                            onAddSkillToCV(item.skillName, 'Hedef Pozisyon Becerileri');
                            triggerNotice(
                              `"${item.skillName}" CV’nizin Beceriler bölümüne eklendi!`
                            );
                          }}
                          className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          CV’me Ekle
                        </button>
                      </div>

                      <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden flex">
                        <div
                          className="h-full bg-indigo-600"
                          style={{ width: `${item.currentLevel}%` }}
                        />
                        <div
                          className="h-full bg-rose-400/70"
                          style={{
                            width: `${Math.max(
                              0,
                              item.targetLevel - item.currentLevel
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 3: INTERACTIVE VISUAL CAREER GROWTH MAP (3 CONNECTED STAGES) */}
          <div className="p-6 rounded-3xl bg-white border-2 border-indigo-100 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                  Adım Adım Görsel Yol Haritası
                </div>
                <h3 className="text-base font-black text-slate-900">
                  İnteraktif Kariyer Gelişim Haritası ({activeRoadmap.targetGoal})
                </h3>
                <p className="text-xs text-slate-500">
                  Tamamladığınız adımları işaretleyerek hedef pozisyona ilerleyişinizi takip edin ve her aşamadaki kurs, sertifika veya etkinliklere katılın
                </p>
              </div>

              {/* Milestone Progress Tracker */}
              <div className="px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center gap-3">
                <div>
                  <div className="text-[10px] font-bold uppercase text-indigo-600">
                    Harita İlerlemeniz
                  </div>
                  <div className="text-sm font-black text-indigo-950">
                    {completedCount} / {totalMilestonesCount} Adım (%{roadmapProgressPct})
                  </div>
                </div>
                <div className="w-24 h-2.5 bg-indigo-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${roadmapProgressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Visual Horizontal / Vertical Node Pipeline */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
              {activeRoadmap.stages.map((stage, sIdx) => (
                <div
                  key={stage.stageNumber}
                  className="rounded-2xl border-2 border-slate-200 bg-slate-50/60 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Stage Node Banner */}
                    <div
                      className={`p-4 text-white space-y-1.5 ${
                        sIdx === 0
                          ? 'bg-gradient-to-r from-indigo-700 to-blue-700'
                          : sIdx === 1
                          ? 'bg-gradient-to-r from-violet-700 to-indigo-800'
                          : 'bg-gradient-to-r from-emerald-700 to-teal-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold">
                          AŞAMA {stage.stageNumber}
                        </span>
                        <span className="text-[11px] font-semibold text-white/90">
                          {stage.timeframe}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold leading-snug">
                        {stage.title}
                      </h4>
                      <p className="text-[11px] text-white/85 leading-relaxed">
                        {stage.focusSummary}
                      </p>
                    </div>

                    <div className="p-4 space-y-4">
                      {/* Target Skills in this Stage */}
                      {stage.skillsToAcquire.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Kazanılacak Eksik Beceriler
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {stage.skillsToAcquire.map((sk, kIdx) => (
                              <span
                                key={kIdx}
                                className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[11px] font-bold"
                              >
                                + {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Checkable Roadmap Milestones */}
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Uygulama Adımları (Tamamladıkça İşaretleyin)
                        </div>
                        <div className="space-y-1.5">
                          {stage.milestones.map((ms, mIdx) => {
                            const key = `st-${stage.stageNumber}-m-${mIdx}`;
                            const isDone = !!completedMilestones[key];
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => toggleMilestone(key)}
                                className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-start gap-2 transition-colors cursor-pointer ${
                                  isDone
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 line-through'
                                    : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-300'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isDone}
                                  onChange={() => {}}
                                  className="mt-0.5 rounded text-indigo-600"
                                />
                                <span className="leading-snug font-medium">
                                  {ms}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Stage Specific Courses / Certificates / Events */}
                      <div className="space-y-2">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Bu Aşama İçin Önerilen Kurs, Sertifika & Etkinlik
                        </div>
                        {stage.recommendedResources.map((res) => (
                          <div
                            key={res.id}
                            className="p-3 rounded-xl bg-white border border-slate-200 space-y-2 shadow-2xs"
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold flex items-center gap-1 ${
                                  res.type === 'course'
                                    ? 'bg-blue-100 text-blue-800'
                                    : res.type === 'certificate'
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {res.type === 'course' && (
                                  <BookOpen className="w-3 h-3" />
                                )}
                                {res.type === 'certificate' && (
                                  <Award className="w-3 h-3" />
                                )}
                                {res.type === 'event' && (
                                  <Calendar className="w-3 h-3" />
                                )}
                                {res.type === 'course'
                                  ? 'Online Kurs'
                                  : res.type === 'certificate'
                                  ? 'Sertifika'
                                  : 'Açık Etkinlik'}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-500">
                                {res.provider}
                              </span>
                            </div>

                            <div className="text-xs font-bold text-slate-900 leading-snug">
                              {res.title}
                            </div>
                            <p className="text-[11px] text-slate-600 leading-relaxed">
                              {res.description}
                            </p>

                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                              {(() => {
                                const safeResUrl = sanitizeExternalUrl(res.url);
                                if (!safeResUrl) {
                                  return (
                                    <span className="text-[11px] font-medium text-slate-400">
                                      Bağlantı mevcut değil
                                    </span>
                                  );
                                }
                                return (
                                  <a
                                    href={safeResUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                                  >
                                    Platforma Git
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                );
                              })()}

                              {res.type === 'certificate' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onAddCertificateToCV(
                                      res.title,
                                      res.provider,
                                      res.url
                                    );
                                    triggerNotice(
                                      `"${res.title}" CV’nizin Sertifikalar bölümüne eklendi!`
                                    );
                                  }}
                                  className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  Sertifikalarıma Ekle
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 4: FILTERABLE COURSE, CERTIFICATE & EVENT CATALOG */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Eksik Becerilerinizi Tamamlayacak Tüm Online Kurs, Sertifika ve Etkinlik Önerileri
                </h3>
                <p className="text-xs text-slate-500">
                  Hedef pozisyonunuza özel seçilmiş doğrulanmış öğrenme kaynakları
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: `Tümü (${allResources.length})` },
                  {
                    id: 'course',
                    label: `Online Kurslar (${
                      allResources.filter((r) => r.type === 'course').length
                    })`,
                  },
                  {
                    id: 'certificate',
                    label: `Sertifikalar (${
                      allResources.filter((r) => r.type === 'certificate')
                        .length
                    })`,
                  },
                  {
                    id: 'event',
                    label: `Etkinlik & Bootcamp (${
                      allResources.filter((r) => r.type === 'event').length
                    })`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() =>
                      setResourceFilter(tab.id as typeof resourceFilter)
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      resourceFilter === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredResources.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-xs transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                          item.type === 'course'
                            ? 'bg-blue-100 text-blue-800'
                            : item.type === 'certificate'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.type === 'course'
                          ? 'Online Kurs'
                          : item.type === 'certificate'
                          ? 'Sertifika Programı'
                          : 'Etkinlik / Bootcamp'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {item.duration}
                      </span>
                    </div>

                    <div className="text-xs font-extrabold text-slate-900">
                      {item.title}
                    </div>
                    <div className="text-[11px] font-semibold text-indigo-700">
                      Kurum: {item.provider} • Tamamladığı Beceri: {item.targetSkill}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                    {(() => {
                      const safeItemUrl = sanitizeExternalUrl(item.url);
                      if (!safeItemUrl) {
                        return (
                          <span className="text-[11px] font-medium text-slate-400">
                            Bağlantı mevcut değil
                          </span>
                        );
                      }
                      return (
                        <a
                          href={safeItemUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center gap-1.5"
                        >
                          Kaynağı Aç
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => {
                        if (item.type === 'certificate') {
                          onAddCertificateToCV(
                            item.title,
                            item.provider,
                            item.url
                          );
                          triggerNotice(
                            `"${item.title}" CV’nizin Sertifikalar bölümüne eklendi!`
                          );
                        } else {
                          onAddSkillToCV(
                            item.targetSkill,
                            'Tamamlanan Hedef Beceriler'
                          );
                          triggerNotice(
                            `"${item.targetSkill}" CV’nizin Beceriler bölümüne eklendi!`
                          );
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      CV’me Ekle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
