import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  Radar,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { CVData, CVLanguage } from '../types/cv';
import {
  computeTargetRoleMatch,
  getTargetRoleById,
  inferTargetRoleId,
  normalizeTurkishText,
} from '../utils/careerMatch';
import { TARGET_ROLE_PROFILES } from './SkillGapAnalysisCard';
import { copyTextSafe, parseJsonResponseSafe, sanitizeExternalUrl } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';

export interface CompetencyRadarAxis {
  axis: string;
  cvScore: number;
  marketTrendScore: number;
  topPerformerScore: number;
  trendDirection: string;
  insight: string;
  matchedEvidence: string[];
}

export interface TrendingCompetencyItem {
  skill: string;
  category: string;
  marketDemandScore: number;
  growthSignal: string;
  inUserCV: boolean;
  impactOnAxis: string;
  marketNote: string;
}

export interface StrategicRecommendation {
  title: string;
  detail: string;
  expectedBoost: string;
}

export interface SectorCompetencyReport {
  sectorTitle: string;
  overallMarketAlignment: number;
  executiveSummary: string;
  radarAxes: CompetencyRadarAxis[];
  trendingCompetencies: TrendingCompetencyItem[];
  strategicRecommendations: StrategicRecommendation[];
  sources: { title: string; url: string }[];
  analyzedAt?: string;
  isLiveMarketData: boolean;
}

interface SectorCompetencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData;
  cvLanguage: CVLanguage;
  onAddSkillToCV: (skillName: string) => void;
}

function buildCVSearchHaystack(cvData: CVData): string {
  return normalizeTurkishText(
    [
      cvData.personal.title,
      cvData.summary,
      ...cvData.skills.flatMap((g) => g.items),
      ...cvData.experience.map((e) => `${e.role} ${e.company} ${e.description}`),
      ...cvData.projects.map(
        (p) => `${p.name} ${p.technologies} ${p.description}`
      ),
      ...cvData.certificates.map(
        (c) => `${c.name} ${c.issuer} ${(c.skillsVerified || []).join(' ')}`
      ),
      ...cvData.education.map((ed) => `${ed.degree} ${ed.school}`),
    ].join(' ')
  );
}

function isSkillPresentInCV(haystack: string, skillName: string): boolean {
  const norm = normalizeTurkishText(skillName);
  if (!norm) return false;
  if (haystack.includes(norm)) return true;
  const tokens = norm.split(/[\s/&,+()-]+/).filter((t) => t.length >= 2);
  if (tokens.length > 0 && tokens.every((tok) => haystack.includes(tok))) {
    return true;
  }
  return false;
}

function buildBaselineCompetencyReport(
  cvData: CVData,
  roleId: string,
  customSectorName: string
): SectorCompetencyReport {
  const role = getTargetRoleById(roleId);
  const sectorLabel = customSectorName.trim() || role.title;
  const match = computeTargetRoleMatch(cvData, role, sectorLabel);
  const haystack = buildCVSearchHaystack(cvData);

  const allSkills = cvData.skills
    .flatMap((g) => g.items)
    .map((s) => s.trim())
    .filter(Boolean);

  const expCount = cvData.experience.filter((e) => e.role.trim()).length;
  const projCount = cvData.projects.filter((p) => p.name.trim()).length;
  const certCount = cvData.certificates.filter((c) => c.name.trim()).length;
  const hasSummary = cvData.summary.trim().length >= 80;
  const hasMetrics = /\d+%|\+\d+|\d+\s*(kullanıcı|proje|müşteri|saat|kişi|tl|usd)/i.test(
    [
      cvData.summary,
      ...cvData.experience.map((e) => e.description),
      ...cvData.projects.map((p) => p.description),
    ].join(' ')
  );

  const missingSet = new Set(
    match.missingSkillNames.map((n) => normalizeTurkishText(n))
  );
  const matchedCore = role.requirements
    .filter((r) => !missingSet.has(normalizeTurkishText(r.name)))
    .map((r) => r.name);
  const techScore = Math.max(20, Math.min(96, match.overallMatchPct));
  const toolScore = Math.min(
    95,
    Math.round(
      allSkills.length * 6.5 +
        certCount * 8 +
        (match.matchedSkillsCount > 0 ? 18 : 6)
    )
  );
  const projectScore = Math.min(
    96,
    Math.round(projCount * 22 + expCount * 18 + (hasMetrics ? 14 : 0))
  );
  const methodScore = Math.min(
    94,
    Math.round(
      24 +
        expCount * 16 +
        certCount * 9 +
        (haystack.includes('agile') ||
        haystack.includes('scrum') ||
        haystack.includes('git') ||
        haystack.includes('test') ||
        haystack.includes('strateji')
          ? 20
          : 4)
    )
  );
  const dataScore = Math.min(
    95,
    Math.round(
      22 +
        (hasMetrics ? 26 : 0) +
        (haystack.includes('sql') ||
        haystack.includes('excel') ||
        haystack.includes('analytics') ||
        haystack.includes('python') ||
        haystack.includes('veri') ||
        haystack.includes('kpi') ||
        haystack.includes('bi')
          ? 34
          : 10)
    )
  );
  const brandScore = Math.min(
    96,
    Math.round(
      (hasSummary ? 36 : 14) +
        (cvData.personal.linkedin ? 18 : 0) +
        (cvData.personal.website ? 16 : 0) +
        (cvData.languages.length > 0 ? 14 : 0) +
        (cvData.personal.title.trim() ? 10 : 0)
    )
  );

  const radarAxes: CompetencyRadarAxis[] = [
    {
      axis: 'Teknik & Alan Yetkinliği',
      cvScore: techScore,
      marketTrendScore: 86,
      topPerformerScore: 95,
      trendDirection: 'Yükselişte',
      insight:
        techScore >= 75
          ? 'Temel alan yetkinlikleriniz güncel piyasa standartlarıyla yüksek uyum gösteriyor.'
          : `${sectorLabel} ilanlarında aranan temel alan becerilerinin bir kısmı CV'de görünmüyor.`,
      matchedEvidence: matchedCore.slice(0, 4),
    },
    {
      axis: 'Sektörel Araçlar',
      cvScore: toolScore,
      marketTrendScore: 84,
      topPerformerScore: 93,
      trendDirection: 'Yükselişte',
      insight:
        toolScore >= 75
          ? 'Modern araç ve teknoloji yığınınız sektör beklentisini karşılıyor.'
          : 'Güncel sektörel yazılımlar ve yapay zeka destekli üretim araçlarını CV becerilerine ekleyin.',
      matchedEvidence: allSkills.slice(0, 4),
    },
    {
      axis: 'Proje & Somut Çıktı',
      cvScore: projectScore,
      marketTrendScore: 82,
      topPerformerScore: 94,
      trendDirection: 'Yüksek Talep',
      insight:
        projectScore >= 72
          ? 'Portfolyo projeleri ve deneyim kayıtlarınız yetkinliklerinizi somutlaştırıyor.'
          : 'İşverenler teorik bilgi yerine ölçülebilir sonuçlu proje ve staj çıktılarına öncelik veriyor.',
      matchedEvidence: cvData.projects
        .map((p) => p.name)
        .filter(Boolean)
        .slice(0, 3),
    },
    {
      axis: 'Metodoloji & Süreç',
      cvScore: methodScore,
      marketTrendScore: 76,
      topPerformerScore: 89,
      trendDirection: 'Standart',
      insight:
        methodScore >= 70
          ? 'İş akışı, ekip içi süreç ve modern metodoloji deneyiminiz dengeli görünüyor.'
          : 'Çalışma disiplinleri (Agile, versiyon kontrolü, test/kalite veya proje yönetimi) vurgulanmalı.',
      matchedEvidence: cvData.certificates
        .map((c) => c.name)
        .filter(Boolean)
        .slice(0, 3),
    },
    {
      axis: 'Veri & Analitik',
      cvScore: dataScore,
      marketTrendScore: 80,
      topPerformerScore: 92,
      trendDirection: 'Yükselişte',
      insight:
        dataScore >= 70
          ? 'Veri okuryazarlığı ve ölçülebilir etki göstergeleriniz dikkat çekici.'
          : 'Deneyim maddelerine yüzdelik kazanım, KPI veya veri destekli karar örnekleri ekleyin.',
      matchedEvidence: hasMetrics
        ? ['Sayısal etki metrikleri']
        : allSkills
            .filter((s) => /sql|excel|python|veri|analytics|kpi|bi/i.test(s))
            .slice(0, 3),
    },
    {
      axis: 'İletişim & Marka',
      cvScore: brandScore,
      marketTrendScore: 78,
      topPerformerScore: 90,
      trendDirection: 'Yüksek Talep',
      insight:
        brandScore >= 72
          ? 'Profesyonel özet, ünvan ve dijital profil bağlantılarınız güçlü bir ilk izlenim veriyor.'
          : 'Güçlü bir Hakkımda özeti, LinkedIn ve portfolyo bağlantısı İK dönüş oranını artırır.',
      matchedEvidence: [
        hasSummary ? 'Profesyonel Özet' : '',
        cvData.personal.linkedin ? 'LinkedIn Profili' : '',
        cvData.personal.website ? 'Portfolyo / Web' : '',
      ].filter(Boolean),
    },
  ];

  const axisMapping = [
    'Teknik & Alan Yetkinliği',
    'Sektörel Araçlar',
    'Proje & Somut Çıktı',
    'Metodoloji & Süreç',
    'Veri & Analitik',
    'İletişim & Marka',
  ];

  const trendingCompetencies: TrendingCompetencyItem[] = role.requirements.map(
    (req, idx) => {
      const inCV = isSkillPresentInCV(haystack, req.name);
      const demandScore = Math.max(
        68,
        Math.min(
          97,
          (req.importance === 'Zorunlu'
            ? 92
            : req.importance === 'Öncelikli'
            ? 84
            : 76) -
            (idx % 4) * 3
        )
      );
      return {
        skill: req.name,
        category: req.category,
        marketDemandScore: demandScore,
        growthSignal:
          req.importance === 'Zorunlu'
            ? 'Hızla Yükselen'
            : req.importance === 'Öncelikli'
            ? 'Yüksek Talep'
            : 'Temel Gereksinim',
        inUserCV: inCV,
        impactOnAxis: axisMapping[idx % axisMapping.length],
        marketNote: req.reason,
      };
    }
  );

  const avgAxisAlignment = Math.round(
    radarAxes.reduce(
      (sum, a) => sum + Math.min(100, (a.cvScore / Math.max(1, a.marketTrendScore)) * 100),
      0
    ) / radarAxes.length
  );

  const weakestAxis = [...radarAxes].sort(
    (a, b) => a.cvScore - a.marketTrendScore - (b.cvScore - b.marketTrendScore)
  )[0];

  return {
    sectorTitle: sectorLabel,
    overallMarketAlignment: Math.max(15, Math.min(99, avgAxisAlignment)),
    executiveSummary: `Özgeçmişiniz "${sectorLabel}" piyasası için 6 temel yetkinlik ekseninde analiz edildi. En büyük gelişim fırsatı "${weakestAxis.axis}" ekseninde bulunuyor; eksik trend yetkinlikleri ekleyip canlı piyasa verisiyle doğrulayarak rekabet gücünüzü hızla artırabilirsiniz.`,
    radarAxes,
    trendingCompetencies,
    strategicRecommendations: [
      {
        title: `${weakestAxis.axis} eksenindeki farkı kapatın`,
        detail: weakestAxis.insight,
        expectedBoost: `+${Math.max(8, weakestAxis.marketTrendScore - weakestAxis.cvScore)} puan`,
      },
      {
        title: 'Yüksek talepli eksik yetkinlikleri proje kanıtıyla ekleyin',
        detail:
          'Piyasa tablosunda eksik görünen ilk 2 beceriyi yalnızca liste olarak değil, kısa bir proje veya görev çıktısıyla CV’nize yansıtın.',
        expectedBoost: '+12 puan',
      },
      {
        title: 'Canlı web verisiyle güncel ilan trendlerini doğrulayın',
        detail:
          'Yukarıdaki "Canlı Piyasa Analizi" düğmesiyle hedef sektörünüzdeki en güncel iş ilanı standartlarını çekerek radar grafiğinizi güncelleyin.',
        expectedBoost: 'Güncel Veri',
      },
    ],
    sources: [],
    isLiveMarketData: false,
  };
}

interface RadarChartProps {
  axes: CompetencyRadarAxis[];
  simulatedAxes: CompetencyRadarAxis[] | null;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  showCV: boolean;
  showMarket: boolean;
  showTopPerformer: boolean;
}

const InteractiveCompetencyRadar: React.FC<RadarChartProps> = ({
  axes,
  simulatedAxes,
  selectedIndex,
  onSelectIndex,
  showCV,
  showMarket,
  showTopPerformer,
}) => {
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 122;
  const levels = [25, 50, 75, 100];
  const count = Math.max(3, axes.length);

  const angleFor = (idx: number) => (Math.PI * 2 * idx) / count - Math.PI / 2;

  const pointAt = (idx: number, pct: number) => {
    const r = (Math.max(0, Math.min(100, pct)) / 100) * maxR;
    const angle = angleFor(idx);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygon = (values: number[]) =>
    values
      .map((val, idx) => {
        const pt = pointAt(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="w-full flex items-center justify-center select-none">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[390px] h-auto overflow-visible"
        role="img"
        aria-label="Sektörel Yetkinlik Analizi Radar Grafiği"
      >
        {/* Concentric Grid Polygons */}
        {levels.map((lvl) => (
          <polygon
            key={lvl}
            points={toPolygon(axes.map(() => lvl))}
            fill={lvl === 100 ? 'rgba(148, 163, 184, 0.04)' : 'none'}
            className="stroke-slate-200 dark:stroke-zinc-800"
            strokeWidth={lvl === 100 ? 1.2 : 0.9}
            strokeDasharray={lvl === 50 ? '3 3' : undefined}
          />
        ))}

        {/* Scale Labels (25, 50, 75, 100) */}
        {levels.map((lvl) => {
          const y = cy - (lvl / 100) * maxR;
          return (
            <text
              key={`lvl-${lvl}`}
              x={cx + 5}
              y={y + 3}
              className="fill-slate-400 dark:fill-zinc-500 text-[9px] font-mono tabular-nums"
            >
              {lvl}
            </text>
          );
        })}

        {/* Radial Spokes */}
        {axes.map((item, idx) => {
          const outer = pointAt(idx, 100);
          const isActive = idx === selectedIndex;
          return (
            <line
              key={`spoke-${item.axis}`}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              className={
                isActive
                  ? 'stroke-blue-500/70 dark:stroke-blue-400/70'
                  : 'stroke-slate-200 dark:stroke-zinc-800'
              }
              strokeWidth={isActive ? 1.5 : 1}
            />
          );
        })}

        {/* Series 3: Top Performer Benchmark (%90 Dilim) */}
        {showTopPerformer && (
          <polygon
            points={toPolygon(axes.map((a) => a.topPerformerScore))}
            fill="rgba(217, 119, 6, 0.05)"
            stroke="#d97706"
            strokeWidth={1.3}
            strokeDasharray="4 4"
            className="transition-all duration-300"
          />
        )}

        {/* Series 2: Current Market Trend */}
        {showMarket && (
          <polygon
            points={toPolygon(axes.map((a) => a.marketTrendScore))}
            fill="rgba(5, 150, 105, 0.13)"
            stroke="#059669"
            strokeWidth={2}
            className="transition-all duration-300"
          />
        )}

        {/* Simulated What-If Projection */}
        {showCV && simulatedAxes && (
          <polygon
            points={toPolygon(simulatedAxes.map((a) => a.cvScore))}
            fill="rgba(124, 58, 237, 0.14)"
            stroke="#7c3aed"
            strokeWidth={2}
            strokeDasharray="5 3"
            className="transition-all duration-300"
          />
        )}

        {/* Series 1: User's Current CV */}
        {showCV && (
          <polygon
            points={toPolygon(axes.map((a) => a.cvScore))}
            fill="rgba(37, 99, 235, 0.22)"
            stroke="#2563eb"
            strokeWidth={2.4}
            className="transition-all duration-300"
          />
        )}

        {/* Interactive Vertex Points & Axis Labels */}
        {axes.map((item, idx) => {
          const cvPt = pointAt(idx, item.cvScore);
          const marketPt = pointAt(idx, item.marketTrendScore);
          const angle = angleFor(idx);
          const labelR = maxR + 28;
          const lx = cx + labelR * Math.cos(angle);
          const ly = cy + labelR * Math.sin(angle);
          const isSelected = idx === selectedIndex;

          const textAnchor: 'start' | 'middle' | 'end' =
            Math.cos(angle) > 0.25
              ? 'start'
              : Math.cos(angle) < -0.25
              ? 'end'
              : 'middle';

          const words = item.axis.split(' ');
          const line1 =
            words.length > 2 ? words.slice(0, 2).join(' ') : item.axis;
          const line2 = words.length > 2 ? words.slice(2).join(' ') : '';

          return (
            <g
              key={`vertex-${item.axis}`}
              onClick={() => onSelectIndex(idx)}
              onMouseEnter={() => onSelectIndex(idx)}
              className="cursor-pointer"
            >
              {showMarket && (
                <circle
                  cx={marketPt.x}
                  cy={marketPt.y}
                  r={isSelected ? 4 : 2.8}
                  fill="#059669"
                  className="stroke-white dark:stroke-zinc-900"
                  strokeWidth={1.3}
                />
              )}

              {showCV && (
                <>
                  {isSelected && (
                    <circle
                      cx={cvPt.x}
                      cy={cvPt.y}
                      r={9}
                      fill="rgba(37, 99, 235, 0.16)"
                    />
                  )}
                  <circle
                    cx={cvPt.x}
                    cy={cvPt.y}
                    r={isSelected ? 5 : 3.8}
                    fill="#2563eb"
                    className="stroke-white dark:stroke-zinc-900 transition-all"
                    strokeWidth={1.8}
                  />
                </>
              )}

              <text
                x={lx}
                y={line2 ? ly - 4 : ly + 3}
                textAnchor={textAnchor}
                className={`text-[10.5px] font-semibold transition-colors ${
                  isSelected
                    ? 'fill-blue-600 dark:fill-blue-400'
                    : 'fill-slate-700 dark:fill-zinc-300'
                }`}
              >
                <tspan x={lx}>{line1}</tspan>
                {line2 && (
                  <tspan x={lx} dy="12">
                    {line2}
                  </tspan>
                )}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const SectorCompetencyModal: React.FC<SectorCompetencyModalProps> = ({
  isOpen,
  onClose,
  cvData,
  cvLanguage,
  onAddSkillToCV,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(() =>
    inferTargetRoleId(
      cvData.personal.title || cvData.education[0]?.degree || '',
      ''
    )
  );
  const [customSector, setCustomSector] = useState<string>('');
  const [liveReport, setLiveReport] = useState<SectorCompetencyReport | null>(
    null
  );
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedAxisIndex, setSelectedAxisIndex] = useState<number>(0);
  const [showCV, setShowCV] = useState<boolean>(true);
  const [showMarket, setShowMarket] = useState<boolean>(true);
  const [showTopPerformer, setShowTopPerformer] = useState<boolean>(true);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'missing' | 'present' | 'rising'
  >('all');
  const [sortBy, setSortBy] = useState<'priority' | 'demand' | 'category'>(
    'priority'
  );
  const [simulatedSkills, setSimulatedSkills] = useState<string[]>([]);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Sync inferred role when modal first opens for a different CV title
  useEffect(() => {
    if (isOpen && !liveReport) {
      setSelectedRoleId(
        inferTargetRoleId(
          cvData.personal.title || cvData.education[0]?.degree || '',
          ''
        )
      );
    }
  }, [isOpen, cvData.personal.title, cvData.education, liveReport]);

  const cvHaystack = useMemo(() => buildCVSearchHaystack(cvData), [cvData]);

  // Baseline instant report computed directly from live CV data
  const baselineReport = useMemo(
    () => buildBaselineCompetencyReport(cvData, selectedRoleId, customSector),
    [cvData, selectedRoleId, customSector]
  );

  // Merge live AI market report with real-time CV presence detection so "+ CV'ye Ekle" updates instantly
  const activeReport: SectorCompetencyReport = useMemo(() => {
    if (!liveReport) return baselineReport;

    const updatedCompetencies = liveReport.trendingCompetencies.map((item) => ({
      ...item,
      inUserCV: isSkillPresentInCV(cvHaystack, item.skill),
    }));

    // Recompute live CV bonus if user just added missing skills after running live analysis
    const newlyAddedCount = updatedCompetencies.filter(
      (c, i) =>
        c.inUserCV && !liveReport.trendingCompetencies[i]?.inUserCV
    ).length;

    const updatedAxes = liveReport.radarAxes.map((axis) => {
      const axisNewlyAdded = updatedCompetencies.filter(
        (c, i) =>
          c.inUserCV &&
          !liveReport.trendingCompetencies[i]?.inUserCV &&
          normalizeTurkishText(c.impactOnAxis).includes(
            normalizeTurkishText(axis.axis).slice(0, 6)
          )
      ).length;
      const boost = axisNewlyAdded * 7 + (newlyAddedCount > 0 ? 2 : 0);
      return {
        ...axis,
        cvScore: Math.min(100, axis.cvScore + boost),
      };
    });

    const presentCount = updatedCompetencies.filter((c) => c.inUserCV).length;
    const recalculatedAlignment =
      updatedCompetencies.length > 0
        ? Math.min(
            99,
            Math.max(
              liveReport.overallMarketAlignment,
              Math.round(
                liveReport.overallMarketAlignment + newlyAddedCount * 4.5
              )
            )
          )
        : liveReport.overallMarketAlignment;

    return {
      ...liveReport,
      overallMarketAlignment:
        presentCount === updatedCompetencies.length &&
        updatedCompetencies.length > 0
          ? Math.max(92, recalculatedAlignment)
          : recalculatedAlignment,
      radarAxes: updatedAxes,
      trendingCompetencies: updatedCompetencies,
    };
  }, [liveReport, baselineReport, cvHaystack]);

  // What-if simulated radar axes when user toggles "Simüle Et" on missing skills
  const simulatedRadarAxes = useMemo(() => {
    if (simulatedSkills.length === 0) return null;
    const activeSimulated = activeReport.trendingCompetencies.filter(
      (c) => !c.inUserCV && simulatedSkills.includes(c.skill)
    );
    if (activeSimulated.length === 0) return null;

    return activeReport.radarAxes.map((axis) => {
      const axisKey = normalizeTurkishText(axis.axis).slice(0, 6);
      const directMatches = activeSimulated.filter((c) =>
        normalizeTurkishText(c.impactOnAxis).includes(axisKey)
      ).length;
      const boost = directMatches * 9 + activeSimulated.length * 2;
      return {
        ...axis,
        cvScore: Math.min(100, axis.cvScore + boost),
      };
    });
  }, [activeReport, simulatedSkills]);

  const safeAxisIndex = Math.min(
    selectedAxisIndex,
    Math.max(0, activeReport.radarAxes.length - 1)
  );
  const selectedAxis = activeReport.radarAxes[safeAxisIndex];

  const kpiSummary = useMemo(() => {
    const axes = activeReport.radarAxes;
    const strongest = [...axes].sort((a, b) => b.cvScore - a.cvScore)[0];
    const biggestGap = [...axes].sort(
      (a, b) =>
        a.cvScore - a.marketTrendScore - (b.cvScore - b.marketTrendScore)
    )[0];
    const presentCount = activeReport.trendingCompetencies.filter(
      (c) => c.inUserCV
    ).length;
    const totalCount = activeReport.trendingCompetencies.length;

    return {
      strongest,
      biggestGap,
      presentCount,
      totalCount,
    };
  }, [activeReport]);

  const filteredCompetencies = useMemo(() => {
    const q = normalizeTurkishText(searchQuery);
    const list = activeReport.trendingCompetencies.filter((item) => {
      if (statusFilter === 'missing' && item.inUserCV) return false;
      if (statusFilter === 'present' && !item.inUserCV) return false;
      if (
        statusFilter === 'rising' &&
        !normalizeTurkishText(item.growthSignal).includes('yuksel')
      ) {
        return false;
      }
      if (q) {
        const hay = normalizeTurkishText(
          `${item.skill} ${item.category} ${item.marketNote} ${item.impactOnAxis}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'demand') {
        return b.marketDemandScore - a.marketDemandScore;
      }
      if (sortBy === 'category') {
        return a.category.localeCompare(b.category, 'tr');
      }
      // priority: missing first, then highest demand
      if (a.inUserCV !== b.inUserCV) return a.inUserCV ? 1 : -1;
      return b.marketDemandScore - a.marketDemandScore;
    });
  }, [activeReport.trendingCompetencies, searchQuery, statusFilter, sortBy]);

  const handleRunLiveAnalysis = async () => {
    if (isLoadingLive) return;
    setIsLoadingLive(true);
    setErrorMsg(null);
    setSimulatedSkills([]);

    try {
      const roleObj = getTargetRoleById(selectedRoleId);
      const res = await byokFetch('/api/ai/sector-competency-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cvData,
          targetRole: roleObj.title,
          customSector: customSector.trim(),
          cvLanguage,
        }),
      });
      const json = await parseJsonResponseSafe<
        Partial<SectorCompetencyReport> & { error?: string }
      >(res);
      if (!res.ok) {
        throw new Error(
          json.error || 'Canlı piyasa analizi sırasında bir hata oluştu.'
        );
      }

      const axes =
        Array.isArray(json.radarAxes) && json.radarAxes.length >= 3
          ? json.radarAxes
          : baselineReport.radarAxes;
      const comps =
        Array.isArray(json.trendingCompetencies) &&
        json.trendingCompetencies.length > 0
          ? json.trendingCompetencies
          : baselineReport.trendingCompetencies;
      const recs =
        Array.isArray(json.strategicRecommendations) &&
        json.strategicRecommendations.length > 0
          ? json.strategicRecommendations
          : baselineReport.strategicRecommendations;

      setLiveReport({
        sectorTitle: json.sectorTitle || customSector.trim() || roleObj.title,
        overallMarketAlignment:
          typeof json.overallMarketAlignment === 'number'
            ? json.overallMarketAlignment
            : baselineReport.overallMarketAlignment,
        executiveSummary:
          json.executiveSummary || baselineReport.executiveSummary,
        radarAxes: axes,
        trendingCompetencies: comps,
        strategicRecommendations: recs,
        sources: Array.isArray(json.sources) ? json.sources : [],
        analyzedAt: json.analyzedAt,
        isLiveMarketData: true,
      });
      setSelectedAxisIndex(0);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Canlı piyasa verileri alınamadı. Lütfen tekrar deneyin.'
      );
    } finally {
      setIsLoadingLive(false);
    }
  };

  const toggleSimulateSkill = (skill: string) => {
    setSimulatedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleCopyReport = async () => {
    const lines = [
      `SEKTÖREL YETKİNLİK ANALİZİ — ${activeReport.sectorTitle}`,
      `Genel Piyasa Uyumu: %${activeReport.overallMarketAlignment}`,
      '',
      'RADAR EKSENLERİ (CV vs Piyasa Trendi):',
      ...activeReport.radarAxes.map(
        (a) =>
          `- ${a.axis}: CV ${a.cvScore}/100 | Piyasa ${a.marketTrendScore}/100 (${a.trendDirection})`
      ),
      '',
      'ÖNCELİKLİ EKSİK TREND YETKİNLİKLER:',
      ...activeReport.trendingCompetencies
        .filter((c) => !c.inUserCV)
        .map(
          (c) =>
            `- ${c.skill} (${c.category}, Talep: ${c.marketDemandScore}/100): ${c.marketNote}`
        ),
    ].join('\n');

    const ok = await copyTextSafe(lines);
    if (!ok) return;
    setCopiedSummary(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedSummary(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sector-competency-title"
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-zinc-900">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
              <span>Yetkinlik İstihbaratı</span>
              <span aria-hidden="true">·</span>
              <span>
                {activeReport.isLiveMarketData
                  ? 'Canlı Piyasa Verisi Aktif'
                  : 'Anlık Özgeçmiş Analizi'}
              </span>
              {activeReport.analyzedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(activeReport.analyzedAt).toLocaleTimeString(
                      'tr-TR',
                      { hour: '2-digit', minute: '2-digit' }
                    )}
                  </span>
                </>
              )}
            </div>
            <h2
              id="sector-competency-title"
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight flex items-center gap-2 mt-0.5"
            >
              <Radar className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              Sektörel Yetkinlik Analizi
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyReport}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Raporu Kopyala
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRunLiveAnalysis}
              disabled={isLoadingLive}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {isLoadingLive ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              {isLoadingLive
                ? 'Piyasa Verileri Analiz Ediliyor...'
                : 'Canlı Piyasa Trendleriyle Analiz Et'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Paneli kapat"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sector Selector Control Strip */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-zinc-950/60 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 min-w-[220px] flex-1 sm:flex-initial">
            <label
              htmlFor="sector-role-select"
              className="text-xs font-semibold text-slate-600 dark:text-zinc-400 whitespace-nowrap"
            >
              Hedef Rol:
            </label>
            <select
              id="sector-role-select"
              value={selectedRoleId}
              onChange={(e) => {
                setSelectedRoleId(e.target.value);
                setLiveReport(null);
                setSimulatedSkills([]);
              }}
              className="flex-1 sm:w-60 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600"
            >
              {TARGET_ROLE_PROFILES.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <label
              htmlFor="custom-sector-input"
              className="text-xs font-semibold text-slate-600 dark:text-zinc-400 whitespace-nowrap"
            >
              Özel Sektör / Uzmanlık:
            </label>
            <input
              id="custom-sector-input"
              type="text"
              value={customSector}
              onChange={(e) => setCustomSector(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  void handleRunLiveAnalysis();
                }
              }}
              placeholder="Örn: FinTech Ürün Yönetimi, Yapay Zeka Mühendisliği, Dijital Marka..."
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMsg && (
            <div className="px-4 py-3 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
              >
                Kapat
              </button>
            </div>
          )}

          {/* 4-Column Hairline KPI Summary Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-zinc-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
            <div className="p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                Genel Piyasa Uyumu
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 dark:text-zinc-100 font-mono tabular-nums">
                  %{activeReport.overallMarketAlignment}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
                  {activeReport.sectorTitle}
                </span>
              </div>
            </div>

            <div className="p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                En Güçlü Yetkinlik Ekseni
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 truncate">
                  {kpiSummary.strongest?.axis || '—'}
                </span>
                <span className="text-sm font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums shrink-0">
                  {kpiSummary.strongest?.cvScore ?? 0}/100
                </span>
              </div>
            </div>

            <div className="p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                Öncelikli Gelişim Ekseniniz
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-amber-700 dark:text-amber-400 truncate">
                  {kpiSummary.biggestGap?.axis || '—'}
                </span>
                <span className="text-sm font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums shrink-0">
                  {kpiSummary.biggestGap
                    ? `${kpiSummary.biggestGap.cvScore - kpiSummary.biggestGap.marketTrendScore} puan`
                    : '—'}
                </span>
              </div>
            </div>

            <div className="p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                Karşılanan Trend Yetkinlik
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 dark:text-zinc-100 font-mono tabular-nums">
                  {kpiSummary.presentCount}/{kpiSummary.totalCount}
                </span>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  {kpiSummary.totalCount - kpiSummary.presentCount} geliştirilebilir
                </span>
              </div>
            </div>
          </div>

          {/* Executive Summary Prose */}
          {activeReport.executiveSummary && (
            <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed max-w-4xl">
              {activeReport.executiveSummary}
            </p>
          )}

          {/* Main 2-Column Analytical Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Interactive 6-Axis Radar Chart + Selected Axis Inspector */}
            <div className="lg:col-span-6 border border-slate-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                    Yetkinlik Radar Grafiği
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Detaylı karşılaştırma için grafikteki herhangi bir eksene tıklayın veya üzerine gelin.
                  </p>
                </div>

                {/* Interactive Series Visibility Toggles */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowCV((v) => !v)}
                    aria-pressed={showCV}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      showCV
                        ? 'border-blue-600/40 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                    Özgeçmişiniz
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMarket((v) => !v)}
                    aria-pressed={showMarket}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      showMarket
                        ? 'border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                    Piyasa Trendi
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTopPerformer((v) => !v)}
                    aria-pressed={showTopPerformer}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      showTopPerformer
                        ? 'border-amber-600/40 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500'
                    }`}
                  >
                    <span className="w-2.5 h-0.5 bg-amber-600 inline-block" />
                    Sektör Lideri
                  </button>
                </div>
              </div>

              {/* SVG Radar Canvas */}
              <div className="relative py-2">
                {isLoadingLive && (
                  <div className="absolute inset-0 z-10 bg-white/75 dark:bg-zinc-900/75 backdrop-blur-[1px] rounded-lg flex flex-col items-center justify-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-200">
                    <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                    <span>Güncel piyasa ilanları ve trend verileri işleniyor...</span>
                  </div>
                )}
                <InteractiveCompetencyRadar
                  axes={activeReport.radarAxes}
                  simulatedAxes={simulatedRadarAxes}
                  selectedIndex={safeAxisIndex}
                  onSelectIndex={setSelectedAxisIndex}
                  showCV={showCV}
                  showMarket={showMarket}
                  showTopPerformer={showTopPerformer}
                />
              </div>

              {simulatedRadarAxes && (
                <div className="px-3.5 py-2.5 rounded-lg bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/70 flex items-center justify-between gap-2 text-xs">
                  <span className="text-violet-800 dark:text-violet-200 font-medium">
                    Simülasyon Aktif: {simulatedSkills.length} eksik becerinin radar grafiğine tahmini etkisi kesikli mor çizgiyle gösteriliyor.
                  </span>
                  <button
                    type="button"
                    onClick={() => setSimulatedSkills([])}
                    className="text-violet-700 dark:text-violet-300 font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sıfırla
                  </button>
                </div>
              )}

              {/* Selected Axis Detail Inspector */}
              {selectedAxis && (
                <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                        {selectedAxis.axis}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-zinc-400">
                        Piyasa Yönelimi: {selectedAxis.trendDirection}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                      <div>
                        <span className="text-slate-500 dark:text-zinc-400">CV: </span>
                        <strong className="text-blue-600 dark:text-blue-400">
                          {selectedAxis.cvScore}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-zinc-400">Piyasa: </span>
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {selectedAxis.marketTrendScore}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-zinc-400">Fark: </span>
                        <strong
                          className={
                            selectedAxis.cvScore >= selectedAxis.marketTrendScore
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {selectedAxis.cvScore - selectedAxis.marketTrendScore >= 0
                            ? `+${selectedAxis.cvScore - selectedAxis.marketTrendScore}`
                            : selectedAxis.cvScore - selectedAxis.marketTrendScore}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {selectedAxis.insight}
                  </p>

                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    <span className="font-semibold text-slate-700 dark:text-zinc-300">
                      CV’deki Kanıtlar:{' '}
                    </span>
                    {selectedAxis.matchedEvidence.length > 0
                      ? selectedAxis.matchedEvidence.join(' · ')
                      : 'Bu eksende henüz eşleşen belirgin bir beceri veya proje kaydı bulunamadı.'}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Searchable, Filterable Market Trends & Missing Skills Table */}
            <div className="lg:col-span-6 border border-slate-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                    Piyasa Trend Yetkinlikleri Karşılaştırması
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Eksik becerileri simüle edin veya tek tıkla özgeçmişinize ekleyerek radar grafiğini canlı güncelleyin.
                  </p>
                </div>
              </div>

              {/* Search, Segmented Status Filter & Sort */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Yetkinlik veya kategori ara..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSortBy((prev) =>
                        prev === 'priority'
                          ? 'demand'
                          : prev === 'demand'
                          ? 'category'
                          : 'priority'
                      )
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Sırala:{' '}
                    {sortBy === 'priority'
                      ? 'Öncelik'
                      : sortBy === 'demand'
                      ? 'Piyasa Talebi'
                      : 'Kategori'}
                  </button>
                </div>

                {/* Segmented Filter Control */}
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-800/80">
                  {(
                    [
                      ['all', `Tümü (${activeReport.trendingCompetencies.length})`],
                      [
                        'missing',
                        `Eksik (${
                          activeReport.trendingCompetencies.filter(
                            (c) => !c.inUserCV
                          ).length
                        })`,
                      ],
                      [
                        'present',
                        `CV'de Var (${
                          activeReport.trendingCompetencies.filter(
                            (c) => c.inUserCV
                          ).length
                        })`,
                      ],
                      ['rising', 'Hızla Yükselen'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatusFilter(key)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        statusFilter === key
                          ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-xs'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clean High-Density Data Table */}
              <div className="divide-y divide-slate-100 dark:divide-zinc-800 max-h-[420px] overflow-y-auto pr-1">
                {filteredCompetencies.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500 dark:text-zinc-400">
                    Filtrenize uyan yetkinlik bulunamadı. Arama metnini temizleyip tüm trendleri görebilirsiniz.
                  </div>
                ) : (
                  filteredCompetencies.map((item, idx) => {
                    const isSimulated = simulatedSkills.includes(item.skill);
                    return (
                      <div
                        key={`${item.skill}-${idx}`}
                        className="py-3 first:pt-1 last:pb-1 space-y-2 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                                {item.skill}
                              </span>
                              <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                                {item.category} · {item.growthSignal}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                              {item.marketNote}
                            </p>
                            <div className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1">
                              Radar Etkisi: {item.impactOnAxis}
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <div className="text-xs font-mono font-bold text-slate-800 dark:text-zinc-200 tabular-nums">
                              {item.marketDemandScore}/100
                            </div>

                            {item.inUserCV ? (
                              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 whitespace-nowrap">
                                <Check className="w-3.5 h-3.5" />
                                CV’de Mevcut
                              </span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleSimulateSkill(item.skill)}
                                  className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                    isSimulated
                                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
                                      : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:border-violet-400'
                                  }`}
                                >
                                  {isSimulated ? 'Simüle Ediliyor' : 'Simüle Et'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onAddSkillToCV(item.skill);
                                    setSimulatedSkills((prev) =>
                                      prev.filter((s) => s !== item.skill)
                                    );
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  CV’ye Ekle
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Demand Intensity Bar */}
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              item.inUserCV
                                ? 'bg-emerald-500'
                                : isSimulated
                                ? 'bg-violet-500'
                                : 'bg-blue-600'
                            }`}
                            style={{
                              width: `${Math.max(
                                10,
                                Math.min(100, item.marketDemandScore)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Bottom Section: 3 Concrete Strategic Actions + Grounded Web Sources */}
          <div className="border-t border-slate-200 dark:border-zinc-800 pt-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Öncelikli Gelişim Aksiyonları
              </h3>
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                CV ve piyasa verilerine göre kişiselleştirildi
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeReport.strategicRecommendations.map((rec, rIdx) => (
                <div
                  key={`rec-${rIdx}`}
                  className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-400 dark:text-zinc-500">
                      0{rIdx + 1}.
                    </span>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {rec.expectedBoost}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    {rec.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {rec.detail}
                  </p>
                </div>
              ))}
            </div>

            {activeReport.sources.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-zinc-400">
                <span className="font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Güncel Piyasa Kaynakları:
                </span>
                {activeReport.sources.map((src, sIdx) => {
                  const safeUrl = sanitizeExternalUrl(src.url);
                  if (!safeUrl) return null;
                  return (
                    <a
                      key={`src-${sIdx}`}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline max-w-[260px] truncate"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
