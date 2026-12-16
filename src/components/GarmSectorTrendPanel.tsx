import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  ExternalLink,
  Loader2,
  Maximize2,
  Plus,
  Radar,
  RefreshCw,
  Square,
  Table2,
  TrendingUp,
  Volume2,
  X,
} from 'lucide-react';
import {
  CVData,
  SectorTrendComparison,
  SectorTrendRadarAxis,
  SectorTrendSkillItem,
} from '../types/cv';
import {
  computeTargetRoleMatch,
  getTargetRoleById,
  inferTargetRoleId,
  normalizeTurkishText,
} from '../utils/careerMatch';
import { TARGET_ROLE_PROFILES } from './SkillGapAnalysisCard';
import { sanitizeExternalUrl } from '../utils/safeJson';
import { ResolvedEmotionalTone } from '../utils/emotionalTone';

interface GarmSectorTrendPanelProps {
  cvData: CVData;
  latestTrendComparison: SectorTrendComparison | null;
  isAnalyzing: boolean;
  isSpeaking: boolean;
  isLoadingTts: boolean;
  activeEmotionalTone: ResolvedEmotionalTone;
  onRunLiveComparison: (targetRoleLabel: string) => void;
  onSpeakSummary: (summaryText: string) => void;
  onStopSpeaking: () => void;
  onAddSkillToCV: (skillName: string) => void;
}

function skillExistsInCV(cvData: CVData, skillName: string): boolean {
  const normSkill = normalizeTurkishText(skillName);
  if (!normSkill) return false;
  const tokens = normSkill.split(/[\s/&,+()-]+/).filter((t) => t.length >= 2);
  const haystack = normalizeTurkishText(
    [
      ...cvData.skills.flatMap((g) => g.items),
      ...cvData.projects.map((p) => `${p.name} ${p.technologies} ${p.description}`),
      ...cvData.experience.map((e) => `${e.role} ${e.description}`),
      ...cvData.certificates.map(
        (c) => `${c.name} ${(c.skillsVerified || []).join(' ')}`
      ),
      cvData.summary,
    ].join(' ')
  );
  if (haystack.includes(normSkill)) return true;
  if (tokens.length > 0 && tokens.every((tok) => haystack.includes(tok))) {
    return true;
  }
  return false;
}

function buildBaselineComparison(
  cvData: CVData,
  roleId: string
): {
  comparison: SectorTrendComparison;
  radarAxes: SectorTrendRadarAxis[];
} {
  const role = getTargetRoleById(roleId);
  const match = computeTargetRoleMatch(cvData, role, role.title);

  const trendingSkills: SectorTrendSkillItem[] = role.requirements.map(
    (req, idx) => {
      const inCV =
        skillExistsInCV(cvData, req.name) ||
        req.keywords.some((kw) => skillExistsInCV(cvData, kw));
      const demandScore =
        req.importance === 'Zorunlu'
          ? Math.max(82, 95 - idx * 2)
          : req.importance === 'Öncelikli'
          ? Math.max(72, 86 - idx * 2)
          : Math.max(64, 76 - idx * 2);
      const demandLevel: SectorTrendSkillItem['demandLevel'] =
        req.importance === 'Zorunlu'
          ? 'Yüksek Talep'
          : req.importance === 'Öncelikli'
          ? 'Hızla Yükselen'
          : 'Temel Standart';
      return {
        skill: req.name,
        demandLevel,
        demandScore,
        inUserCV: inCV,
        marketNote: req.reason,
      };
    }
  );

  const matchedSkills = trendingSkills
    .filter((s) => s.inUserCV)
    .map((s) => s.skill);
  const missingTrendingSkills = trendingSkills
    .filter((s) => !s.inUserCV)
    .map((s) => s.skill);

  const byCat = (cat: string) => {
    const group = role.requirements.filter((r) => r.category === cat);
    if (group.length === 0) return match.skillScore;
    const hit = group.filter(
      (r) =>
        skillExistsInCV(cvData, r.name) ||
        r.keywords.some((kw) => skillExistsInCV(cvData, kw))
    ).length;
    return Math.min(100, Math.round((hit / group.length) * 100));
  };

  const portfolioScore = Math.min(
    100,
    cvData.projects.length * 28 +
      cvData.experience.length * 24 +
      (cvData.personal.github || cvData.personal.website ? 16 : 0)
  );
  const certsAndBrandScore = Math.min(
    100,
    cvData.certificates.length * 22 +
      (cvData.summary.trim().length >= 80 ? 30 : 12) +
      (cvData.personal.linkedin ? 20 : 0)
  );

  const radarAxes: SectorTrendRadarAxis[] = [
    {
      axis: 'Teknik Yetkinlik',
      cvScore: byCat('Teknik'),
      targetRoleScore: 90,
      marketScore: 93,
    },
    {
      axis: 'Araç & Platform',
      cvScore: byCat('Araç & Platform'),
      targetRoleScore: 84,
      marketScore: 88,
    },
    {
      axis: 'Metodoloji',
      cvScore: byCat('Metodoloji'),
      targetRoleScore: 78,
      marketScore: 82,
    },
    {
      axis: 'Proje & Portfolyo',
      cvScore: portfolioScore,
      targetRoleScore: 85,
      marketScore: 90,
    },
    {
      axis: 'İletişim & Marka',
      cvScore: Math.round((byCat('İletişim & Analitik') + certsAndBrandScore) / 2),
      targetRoleScore: 82,
      marketScore: 86,
    },
  ];

  const comparison: SectorTrendComparison = {
    sectorTitle: role.title,
    marketMatchPercent: match.overallMatchPct,
    summary:
      missingTrendingSkills.length > 0
        ? `${role.title} için CV'nizde ${matchedSkills.length}/${trendingSkills.length} temel piyasa yetkinliği hazır; ${missingTrendingSkills
            .slice(0, 2)
            .join(' ve ')} öne çıkan gelişim alanları.`
        : `${role.title} için temel piyasa yetkinliklerinin tamamı CV'nizde yer alıyor; güncel piyasa kıyaslamasıyla fark yaratacak trendleri kontrol edin.`,
    matchedSkills,
    missingTrendingSkills,
    trendingSkills,
    radarAxes,
  };

  return { comparison, radarAxes };
}

function buildRadarAxesFromComparison(
  comparison: SectorTrendComparison,
  cvData: CVData,
  fallbackRoleId: string
): SectorTrendRadarAxis[] {
  const baseline = buildBaselineComparison(cvData, fallbackRoleId).radarAxes;
  if (comparison.radarAxes && comparison.radarAxes.length >= 3) {
    // Re-adjust CV scores dynamically if user added newly recommended skills
    const totalTrending = comparison.trendingSkills.length;
    const liveMatched = comparison.trendingSkills.filter(
      (s) => s.inUserCV || skillExistsInCV(cvData, s.skill)
    ).length;
    const origMatched = comparison.trendingSkills.filter((s) => s.inUserCV).length;
    const bonusPct =
      totalTrending > 0 && liveMatched > origMatched
        ? Math.round(((liveMatched - origMatched) / totalTrending) * 28)
        : 0;

    return comparison.radarAxes.slice(0, 6).map((ax) => ({
      ...ax,
      cvScore: Math.min(100, Math.max(0, ax.cvScore + bonusPct)),
    }));
  }
  return baseline;
}

interface RadarChartProps {
  axes: SectorTrendRadarAxis[];
  size?: number;
  selectedAxisIdx: number | null;
  onSelectAxis: (idx: number | null) => void;
  visibleSeries: { cv: boolean; target: boolean; market: boolean };
}

const InteractiveRadarSVG: React.FC<RadarChartProps> = ({
  axes,
  size = 240,
  selectedAxisIdx,
  onSelectAxis,
  visibleSeries,
}) => {
  const count = axes.length;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.31;
  const rings = [25, 50, 75, 100];

  const getPoint = (idx: number, value: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (Math.min(100, Math.max(0, value)) / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygonPoints = (values: number[]) =>
    values
      .map((v, i) => {
        const pt = getPoint(i, v);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[280px] mx-auto select-none overflow-visible"
      role="img"
      aria-label="Sektörel Trend Karşılaştırma Radar Grafiği"
    >
      {/* Concentric Grid Polygons */}
      {rings.map((ring) => {
        const pts = axes
          .map((_, i) => {
            const p = getPoint(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill={ring === 100 ? 'rgba(148,163,184,0.06)' : 'none'}
            stroke="currentColor"
            className="text-slate-200 dark:text-zinc-700"
            strokeWidth={ring === 100 ? 1.2 : 0.8}
            strokeDasharray={ring === 50 ? '2 2' : undefined}
          />
        );
      })}

      {/* Radial Axis Lines & Labels */}
      {axes.map((ax, i) => {
        const outer = getPoint(i, 100);
        const labelPt = getPoint(i, 126);
        const isSelected = selectedAxisIdx === i;
        const anchor =
          Math.abs(labelPt.x - cx) < 10
            ? 'middle'
            : labelPt.x > cx
            ? 'start'
            : 'end';

        return (
          <g
            key={ax.axis}
            onMouseEnter={() => onSelectAxis(i)}
            onClick={() => onSelectAxis(isSelected ? null : i)}
            className="cursor-pointer"
          >
            <line
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="currentColor"
              className={
                isSelected
                  ? 'text-blue-500 dark:text-blue-400'
                  : 'text-slate-200 dark:text-zinc-700'
              }
              strokeWidth={isSelected ? 1.5 : 0.9}
            />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor={anchor}
              dominantBaseline="middle"
              className={`text-[9px] font-semibold transition-colors ${
                isSelected
                  ? 'fill-blue-700 dark:fill-blue-300'
                  : 'fill-slate-600 dark:fill-zinc-300'
              }`}
            >
              {ax.axis.length > 16 ? `${ax.axis.slice(0, 15)}…` : ax.axis}
            </text>
          </g>
        );
      })}

      {/* Series 1: Current Market Demand */}
      {visibleSeries.market && (
        <polygon
          points={toPolygonPoints(axes.map((a) => a.marketScore))}
          fill="rgba(99, 102, 241, 0.12)"
          stroke="#6366f1"
          strokeWidth={1.6}
          strokeDasharray="4 2.5"
        />
      )}

      {/* Series 2: Target Position Requirements */}
      {visibleSeries.target && (
        <polygon
          points={toPolygonPoints(axes.map((a) => a.targetRoleScore))}
          fill="rgba(245, 158, 11, 0.10)"
          stroke="#f59e0b"
          strokeWidth={1.6}
        />
      )}

      {/* Series 3: User Current CV Competency */}
      {visibleSeries.cv && (
        <>
          <polygon
            points={toPolygonPoints(axes.map((a) => a.cvScore))}
            fill="rgba(16, 185, 129, 0.24)"
            stroke="#10b981"
            strokeWidth={2}
          />
          {axes.map((ax, i) => {
            const pt = getPoint(i, ax.cvScore);
            const isSelected = selectedAxisIdx === i;
            return (
              <circle
                key={`cv-node-${i}`}
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 4.5 : 3.2}
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth={1.5}
                onMouseEnter={() => onSelectAxis(i)}
                onClick={() => onSelectAxis(isSelected ? null : i)}
                className="cursor-pointer transition-all"
              />
            );
          })}
        </>
      )}
    </svg>
  );
};

export const GarmSectorTrendPanel: React.FC<GarmSectorTrendPanelProps> = ({
  cvData,
  latestTrendComparison,
  isAnalyzing,
  isSpeaking,
  isLoadingTts,
  activeEmotionalTone,
  onRunLiveComparison,
  onSpeakSummary,
  onStopSpeaking,
  onAddSkillToCV,
}) => {
  const inferredRoleId = useMemo(
    () =>
      inferTargetRoleId(
        cvData.personal.title || '',
        'Yazılım, Bilişim & Teknoloji'
      ),
    [cvData.personal.title]
  );

  const [selectedRoleId, setSelectedRoleId] = useState<string>(inferredRoleId);
  const [activeView, setActiveView] = useState<'radar' | 'table'>('radar');
  const [skillFilter, setSkillFilter] = useState<'all' | 'missing' | 'present'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<'demand' | 'missing_first'>(
    'missing_first'
  );
  const [selectedAxisIdx, setSelectedAxisIdx] = useState<number | null>(0);
  const [visibleSeries, setVisibleSeries] = useState({
    cv: true,
    target: true,
    market: true,
  });
  const [isExpandedModal, setIsExpandedModal] = useState(false);

  const selectedRole = useMemo(
    () => getTargetRoleById(selectedRoleId),
    [selectedRoleId]
  );

  const isUsingLiveAI = Boolean(latestTrendComparison);

  // Merge live AI comparison (when present) with live CV skill state so clicking "+ Ekle" updates UI instantaneously
  const activeComparison = useMemo(() => {
    const base =
      latestTrendComparison ||
      buildBaselineComparison(cvData, selectedRoleId).comparison;

    const liveSkills: SectorTrendSkillItem[] = base.trendingSkills.map((item) => ({
      ...item,
      inUserCV: item.inUserCV || skillExistsInCV(cvData, item.skill),
    }));

    const matchedSkills = liveSkills
      .filter((s) => s.inUserCV)
      .map((s) => s.skill);
    const missingTrendingSkills = liveSkills
      .filter((s) => !s.inUserCV)
      .map((s) => s.skill);

    const liveMatchPct =
      liveSkills.length > 0
        ? Math.min(
            100,
            Math.max(
              base.marketMatchPercent,
              Math.round((matchedSkills.length / liveSkills.length) * 100)
            )
          )
        : base.marketMatchPercent;

    return {
      ...base,
      marketMatchPercent: liveMatchPct,
      matchedSkills,
      missingTrendingSkills,
      trendingSkills: liveSkills,
    };
  }, [latestTrendComparison, cvData, selectedRoleId]);

  const radarAxes = useMemo(
    () => buildRadarAxesFromComparison(activeComparison, cvData, selectedRoleId),
    [activeComparison, cvData, selectedRoleId]
  );

  const filteredTableSkills = useMemo(() => {
    let list = [...activeComparison.trendingSkills];
    if (skillFilter === 'missing') {
      list = list.filter((s) => !s.inUserCV);
    } else if (skillFilter === 'present') {
      list = list.filter((s) => s.inUserCV);
    }
    if (sortBy === 'missing_first') {
      list.sort((a, b) => {
        if (a.inUserCV !== b.inUserCV) return a.inUserCV ? 1 : -1;
        return b.demandScore - a.demandScore;
      });
    } else {
      list.sort((a, b) => b.demandScore - a.demandScore);
    }
    return list;
  }, [activeComparison.trendingSkills, skillFilter, sortBy]);

  const activeAxis =
    selectedAxisIdx !== null && radarAxes[selectedAxisIdx]
      ? radarAxes[selectedAxisIdx]
      : radarAxes[0];

  const handleVoiceNarration = () => {
    if (isSpeaking || isLoadingTts) {
      onStopSpeaking();
      return;
    }
    const missingList = activeComparison.missingTrendingSkills.slice(0, 3);
    const matchedList = activeComparison.matchedSkills.slice(0, 3);
    const spokenText = `${activeComparison.sectorTitle} alanında CV'nin güncel piyasa uyumu yüzde ${activeComparison.marketMatchPercent}. ${
      matchedList.length > 0
        ? `CV'nde halihazırda güçlü olan ve piyasada karşılık bulan yetkinlikler: ${matchedList.join(', ')}. `
        : ''
    }${
      missingList.length > 0
        ? `Piyasada şu an en çok aranan ancak CV'nde eksik kalan öncelikli yetkinlikler ise: ${missingList.join(', ')}. Bunları somut bir proje çıktısıyla destekleyerek tablodan tek tıkla CV'ne ekleyebilirsin.`
        : `Temel piyasa yetkinliklerinin tamamı CV'nde bulunuyor; canlı piyasa kıyaslamasıyla en yeni yükselen araçları takip edebilirsin.`
    }`;
    onSpeakSummary(spokenText);
  };

  const renderRadarBlock = (compact: boolean) => (
    <div className="space-y-2.5">
      {/* Interactive Series Legend Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setVisibleSeries((s) => ({ ...s, cv: !s.cv }))}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-semibold transition-opacity cursor-pointer ${
              visibleSeries.cv
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-zinc-700 text-slate-400 opacity-50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Mevcut CV
          </button>
          <button
            type="button"
            onClick={() =>
              setVisibleSeries((s) => ({ ...s, target: !s.target }))
            }
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-semibold transition-opacity cursor-pointer ${
              visibleSeries.target
                ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-zinc-700 text-slate-400 opacity-50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Hedef Pozisyon
          </button>
          <button
            type="button"
            onClick={() =>
              setVisibleSeries((s) => ({ ...s, market: !s.market }))
            }
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-semibold transition-opacity cursor-pointer ${
              visibleSeries.market
                ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-zinc-700 text-slate-400 opacity-50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            Güncel Piyasa
          </button>
        </div>
      </div>

      {/* Interactive Radar SVG */}
      <div className="py-1">
        <InteractiveRadarSVG
          axes={radarAxes}
          size={compact ? 236 : 290}
          selectedAxisIdx={selectedAxisIdx}
          onSelectAxis={setSelectedAxisIdx}
          visibleSeries={visibleSeries}
        />
      </div>

      {/* Selected Axis Readout Strip */}
      {activeAxis && (
        <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-slate-800 dark:text-zinc-100">
              {activeAxis.axis}
            </span>
            <span
              className={`font-semibold tabular-nums ${
                activeAxis.cvScore >= activeAxis.marketScore
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {activeAxis.cvScore >= activeAxis.marketScore
                ? `+${activeAxis.cvScore - activeAxis.marketScore} piyasa üstü`
                : `${activeAxis.cvScore - activeAxis.marketScore} puan açık`}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] tabular-nums">
            <div className="px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800">
              <div className="text-slate-500 dark:text-zinc-400">Mevcut CV</div>
              <div className="font-bold text-emerald-700 dark:text-emerald-400">
                {activeAxis.cvScore}/100
              </div>
            </div>
            <div className="px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800">
              <div className="text-slate-500 dark:text-zinc-400">Hedef Rol</div>
              <div className="font-bold text-amber-700 dark:text-amber-400">
                {activeAxis.targetRoleScore}/100
              </div>
            </div>
            <div className="px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800">
              <div className="text-slate-500 dark:text-zinc-400">Piyasa</div>
              <div className="font-bold text-indigo-700 dark:text-indigo-400">
                {activeAxis.marketScore}/100
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderTableBlock = () => (
    <div className="space-y-2">
      {/* Filter & Sort Row */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
        <div className="flex items-center gap-1">
          {(
            [
              {
                id: 'all',
                label: `Tümü (${activeComparison.trendingSkills.length})`,
              },
              {
                id: 'missing',
                label: `Eksik (${activeComparison.missingTrendingSkills.length})`,
              },
              {
                id: 'present',
                label: `CV’de Var (${activeComparison.matchedSkills.length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSkillFilter(f.id)}
              className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer transition-colors ${
                skillFilter === f.id
                  ? 'bg-slate-900 dark:bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            setSortBy((prev) =>
              prev === 'missing_first' ? 'demand' : 'missing_first'
            )
          }
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 font-semibold cursor-pointer"
          title="Sıralamayı değiştir"
        >
          <ArrowUpDown className="w-3 h-3" />
          {sortBy === 'missing_first' ? 'Eksikler Üstte' : 'Talep Puanı'}
        </button>
      </div>

      {/* Structured Missing & Market Skills Table */}
      <div className="border border-slate-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 text-[10px] font-bold text-slate-500 dark:text-zinc-400">
                <th className="py-1.5 px-2.5">Yetkinlik &amp; Piyasa Notu</th>
                <th className="py-1.5 px-2 text-right whitespace-nowrap">
                  Talep
                </th>
                <th className="py-1.5 px-2.5 text-right whitespace-nowrap">
                  CV Durumu
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 text-[11px]">
              {filteredTableSkills.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="py-4 px-3 text-center text-slate-500 dark:text-zinc-400 text-[11px]"
                  >
                    Bu filtrede gösterilecek yetkinlik bulunmuyor.
                  </td>
                </tr>
              ) : (
                filteredTableSkills.map((item, idx) => (
                  <tr
                    key={`${item.skill}-${idx}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-2 px-2.5 align-top">
                      <div className="font-semibold text-slate-800 dark:text-zinc-100 leading-tight">
                        {item.skill}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                        <span className="font-medium text-indigo-600 dark:text-indigo-400">
                          {item.demandLevel}
                        </span>
                        {item.marketNote ? ` · ${item.marketNote}` : ''}
                      </div>
                    </td>
                    <td className="py-2 px-2 align-top text-right tabular-nums whitespace-nowrap">
                      <div className="font-bold text-slate-700 dark:text-zinc-200 text-[10px]">
                        {item.demandScore}/100
                      </div>
                      <div className="w-12 h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden ml-auto mt-1">
                        <div
                          className={`h-full rounded-full ${
                            item.inUserCV ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{
                            width: `${Math.min(100, Math.max(12, item.demandScore))}%`,
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-2 px-2.5 align-top text-right whitespace-nowrap">
                      {item.inUserCV ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                          <Check className="w-3 h-3" />
                          CV’de Var
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddSkillToCV(item.skill)}
                          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-semibold transition-colors cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          Ekle
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Web Sources */}
      {activeComparison.sources && activeComparison.sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 dark:text-zinc-400 pt-0.5">
          <span className="font-semibold text-slate-600 dark:text-zinc-300">
            Kaynaklar:
          </span>
          {activeComparison.sources.map((src, sIdx) => {
            const safeHref = sanitizeExternalUrl(src.url);
            if (!safeHref) return null;
            return (
              <a
                key={sIdx}
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5 max-w-[160px] truncate"
              >
                <span className="truncate">{src.title}</span>
                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );

  const toneBadgeLabel =
    activeEmotionalTone === 'soft'
      ? 'Yumuşak'
      : activeEmotionalTone === 'energetic'
      ? 'Enerjik'
      : 'Dengeli';

  return (
    <>
      <div className="border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-2.5">
        {/* Top Header: Title + Match Score + Voice & Expand Controls */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                Sektörel Trend Karşılaştırma
              </h4>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 shrink-0">
                · {isUsingLiveAI ? 'Canlı Piyasa' : 'Anlık CV'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">
              CV yetkinlikleri vs. hedef pozisyon &amp; güncel piyasa talebi
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleVoiceNarration}
              title={`Voka ile sesli dinle (${toneBadgeLabel} ton)`}
              className={`px-2 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                isSpeaking
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-slate-100 dark:bg-zinc-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-zinc-200'
              }`}
            >
              {isLoadingTts ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : isSpeaking ? (
                <Square className="w-2.5 h-2.5 fill-current" />
              ) : (
                <Volume2 className="w-3 h-3" />
              )}
              <span>{isSpeaking ? 'Durdur' : 'Dinle'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExpandedModal(true)}
              title="Radar Grafiği ve Tabloyu Tam Ekranda Yan Yana Gör"
              aria-label="Sektörel Trend Karşılaştırmayı Genişlet"
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 cursor-pointer transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Target Role Selector + Live AI Compare Button */}
        <div className="flex items-center gap-1.5">
          <select
            value={selectedRoleId}
            onChange={(e) => setSelectedRoleId(e.target.value)}
            aria-label="Hedef pozisyon seçin"
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-zinc-700 focus:outline-none focus:border-blue-500"
          >
            {TARGET_ROLE_PROFILES.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => onRunLiveComparison(selectedRole.title)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAnalyzing ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <RefreshCw className="w-3 h-3" />
            )}
            <span>Kıyasla &amp; Dinle</span>
          </button>
        </div>

        {/* Live Match Summary Bar + View Tabs (Radar Grafiği / Eksik Beceriler Tablosu) */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2 text-[11px] tabular-nums">
            <span className="font-extrabold text-slate-900 dark:text-zinc-100">
              %{activeComparison.marketMatchPercent}
            </span>
            <span className="text-slate-500 dark:text-zinc-400">
              Piyasa Uyumu · {activeComparison.missingTrendingSkills.length} eksik
            </span>
          </div>
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-zinc-800 p-0.5">
            <button
              type="button"
              onClick={() => setActiveView('radar')}
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                activeView === 'radar'
                  ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              <Radar className="w-3 h-3" />
              Radar
            </button>
            <button
              type="button"
              onClick={() => setActiveView('table')}
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                activeView === 'table'
                  ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              <Table2 className="w-3 h-3" />
              Tablo
            </button>
          </div>
        </div>

        {/* Active Interactive Visual View */}
        {activeView === 'radar' ? renderRadarBlock(true) : renderTableBlock()}
      </div>

      {/* Expanded Full-Focus Modal: Side-by-Side Radar Chart + Missing Skills Table */}
      {isExpandedModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="garm-sector-trend-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsExpandedModal(false)}
        >
          <div
            className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
                  <h3
                    id="garm-sector-trend-modal-title"
                    className="text-sm font-bold truncate"
                  >
                    Voka · Sektörel Trend Karşılaştırma —{' '}
                    {activeComparison.sectorTitle}
                  </h3>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Mevcut CV yetkinlikleriniz, hedef pozisyon gereksinimleri ve
                  güncel iş piyasası verileriyle canlı radar ve tablo analizi
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleVoiceNarration}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isSpeaking
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {isLoadingTts ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isSpeaking ? (
                    <Square className="w-3 h-3 fill-current" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSpeaking
                      ? 'Anlatımı Durdur'
                      : `Voka ile Sesli Dinle (${toneBadgeLabel})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpandedModal(false)}
                  aria-label="Kapat"
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body: Side-by-Side Radar & Missing Skills Table */}
            <div className="p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                    Yetkinlik Radar Grafiği
                  </span>
                  <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Piyasa Uyumu %{activeComparison.marketMatchPercent}
                  </span>
                </div>
                {renderRadarBlock(false)}
                {activeComparison.summary && (
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed bg-slate-50 dark:bg-zinc-950 p-3 rounded-xl border border-slate-200 dark:border-zinc-800">
                    {activeComparison.summary}
                  </p>
                )}
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                    Eksik Beceriler &amp; Güncel Piyasa Tablosu
                  </span>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => onRunLiveComparison(selectedRole.title)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" />
                    )}
                    Canlı Piyasa Verisiyle Yenile
                  </button>
                </div>
                {renderTableBlock()}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
