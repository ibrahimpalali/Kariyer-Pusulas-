import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Briefcase,
  Check,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { CVData, ExperienceItem } from '../types/cv';
import {
  computeTargetRoleMatch,
  getTargetRoleById,
} from '../utils/careerMatch';

interface ChangeLogEntry {
  id: string;
  label: string;
  delta: number;
  newScore: number;
  timeLabel: string;
}

interface GrowthProgressBarProps {
  cvData: CVData;
  selectedRoleId: string;
  careerGoal: string;
  onAddSkillToCV: (skillName: string, categoryLabel?: string) => void;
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
  onNotify: (msg: string) => void;
}

const BASELINE_STORAGE_KEY = 'cv_studio_roadmap_growth_baselines_v1';

function readStoredBaseline(roleId: string): number | null {
  try {
    const raw = localStorage.getItem(BASELINE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    const val = (parsed as Record<string, unknown>)[roleId];
    return typeof val === 'number' && Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

function writeStoredBaseline(roleId: string, score: number): void {
  try {
    const raw = localStorage.getItem(BASELINE_STORAGE_KEY);
    const parsedRaw: unknown = raw ? JSON.parse(raw) : {};
    const parsed: Record<string, number> =
      parsedRaw && typeof parsedRaw === 'object' && !Array.isArray(parsedRaw)
        ? (parsedRaw as Record<string, number>)
        : {};
    parsed[roleId] = score;
    localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors
  }
}

function formatNowTime(): string {
  const d = new Date();
  return d.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const GrowthProgressBar: React.FC<GrowthProgressBarProps> = ({
  cvData,
  selectedRoleId,
  careerGoal,
  onAddSkillToCV,
  onUpdateExperienceInCV,
  onAddExperienceToCV,
  onNotify,
}) => {
  const selectedRole = useMemo(
    () => getTargetRoleById(selectedRoleId),
    [selectedRoleId]
  );

  const match = useMemo(
    () => computeTargetRoleMatch(cvData, selectedRole, careerGoal),
    [cvData, selectedRole, careerGoal]
  );

  const [baselineScore, setBaselineScore] = useState<number>(() => {
    const stored = readStoredBaseline(selectedRoleId);
    return stored !== null ? stored : match.overallMatchPct;
  });

  const [changeLog, setChangeLog] = useState<ChangeLogEntry[]>([]);
  const [recentDelta, setRecentDelta] = useState<number | null>(null);
  const [activeQuickPanel, setActiveQuickPanel] = useState<
    'none' | 'skill' | 'experience'
  >('none');

  // Inline Quick Skill state
  const [customSkillInput, setCustomSkillInput] = useState('');

  // Inline Quick Experience state
  const [selectedExpId, setSelectedExpId] = useState<string>(() =>
    cvData.experience[0]?.id ? cvData.experience[0].id : '__new__'
  );
  const [expRoleInput, setExpRoleInput] = useState('');
  const [expCompanyInput, setExpCompanyInput] = useState('');
  const [expDescInput, setExpDescInput] = useState('');

  // Track previous CV fingerprint to detect exact user edits live
  const prevStateRef = useRef<{
    roleId: string;
    score: number;
    skillNames: string[];
    experienceCount: number;
    experienceSignature: string;
    certificateCount: number;
    projectCount: number;
    summaryLength: number;
  }>({
    roleId: selectedRoleId,
    score: match.overallMatchPct,
    skillNames: match.cvFingerprint.skillNames,
    experienceCount: match.cvFingerprint.experienceCount,
    experienceSignature: match.cvFingerprint.experienceSignature,
    certificateCount: match.cvFingerprint.certificateCount,
    projectCount: match.cvFingerprint.projectCount,
    summaryLength: match.cvFingerprint.summaryLength,
  });

  // Ensure initial baseline is persisted for the role
  useEffect(() => {
    const stored = readStoredBaseline(selectedRoleId);
    if (stored === null) {
      writeStoredBaseline(selectedRoleId, match.overallMatchPct);
      setBaselineScore(match.overallMatchPct);
    } else {
      setBaselineScore(stored);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoleId]);

  // Detect live CV changes (skill addition, experience update, certificate addition, etc.)
  useEffect(() => {
    const prev = prevStateRef.current;
    const fp = match.cvFingerprint;

    if (prev.roleId !== selectedRoleId) {
      // Role switched — reset reference without logging a CV mutation
      prevStateRef.current = {
        roleId: selectedRoleId,
        score: match.overallMatchPct,
        skillNames: fp.skillNames,
        experienceCount: fp.experienceCount,
        experienceSignature: fp.experienceSignature,
        certificateCount: fp.certificateCount,
        projectCount: fp.projectCount,
        summaryLength: fp.summaryLength,
      };
      setRecentDelta(null);
      return;
    }

    const addedSkills = fp.skillNames.filter(
      (sk) => !prev.skillNames.includes(sk)
    );
    const removedSkills = prev.skillNames.filter(
      (sk) => !fp.skillNames.includes(sk)
    );
    const expChanged = prev.experienceSignature !== fp.experienceSignature;
    const expAdded = fp.experienceCount > prev.experienceCount;
    const certAdded = fp.certificateCount > prev.certificateCount;
    const projChanged = fp.projectCount !== prev.projectCount;
    const summaryChanged = fp.summaryLength !== prev.summaryLength;

    let changeLabel: string | null = null;
    if (addedSkills.length === 1) {
      changeLabel = `"${addedSkills[0]}" becerisi eklendi`;
    } else if (addedSkills.length > 1) {
      changeLabel = `${addedSkills.length} yeni beceri eklendi`;
    } else if (removedSkills.length > 0) {
      changeLabel = `"${removedSkills[0]}" becerisi çıkarıldı`;
    } else if (expAdded) {
      changeLabel = 'Yeni iş/staj deneyimi eklendi';
    } else if (expChanged) {
      changeLabel = 'Deneyim bilgisi güncellendi';
    } else if (certAdded) {
      changeLabel = 'Yeni sertifika eklendi';
    } else if (projChanged) {
      changeLabel = 'Proje listesi güncellendi';
    } else if (summaryChanged) {
      changeLabel = 'Kariyer özeti güncellendi';
    }

    if (changeLabel) {
      const delta = match.overallMatchPct - prev.score;
      setRecentDelta(delta);
      setChangeLog((logs) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: changeLabel as string,
          delta,
          newScore: match.overallMatchPct,
          timeLabel: formatNowTime(),
        },
        ...logs.slice(0, 3),
      ]);
    }

    prevStateRef.current = {
      roleId: selectedRoleId,
      score: match.overallMatchPct,
      skillNames: fp.skillNames,
      experienceCount: fp.experienceCount,
      experienceSignature: fp.experienceSignature,
      certificateCount: fp.certificateCount,
      projectCount: fp.projectCount,
      summaryLength: fp.summaryLength,
    };
  }, [match, selectedRoleId]);

  // Populate inline experience editor when switching selected experience
  useEffect(() => {
    if (selectedExpId === '__new__') {
      setExpRoleInput('');
      setExpCompanyInput('');
      setExpDescInput('');
      return;
    }
    const found = cvData.experience.find((e) => e.id === selectedExpId);
    if (found) {
      setExpRoleInput(found.role);
      setExpCompanyInput(found.company);
      setExpDescInput(found.description);
    } else if (cvData.experience[0]) {
      setSelectedExpId(cvData.experience[0].id);
    } else {
      setSelectedExpId('__new__');
    }
  }, [selectedExpId, cvData.experience]);

  const totalGrowthDelta = match.overallMatchPct - baselineScore;

  const handleResetBaseline = () => {
    writeStoredBaseline(selectedRoleId, match.overallMatchPct);
    setBaselineScore(match.overallMatchPct);
    setRecentDelta(null);
    setChangeLog([]);
    onNotify('Gelişim başlangıç noktası mevcut uyum yüzdesine sıfırlandı.');
  };

  const handleQuickAddSkillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customSkillInput.trim();
    if (!cleaned) return;
    onAddSkillToCV(cleaned, 'Hedef Pozisyon Becerileri');
    setCustomSkillInput('');
    onNotify(`"${cleaned}" becerisi CV’nize eklendi ve uyum yüzdesi güncellendi.`);
  };

  const handleQuickExperienceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedExpId === '__new__') {
      if (!expRoleInput.trim() && !expCompanyInput.trim()) return;
      onAddExperienceToCV({
        company: expCompanyInput.trim() || 'Proje / Kurum',
        role: expRoleInput.trim() || selectedRole.title,
        type: 'Tam Zamanlı / Staj',
        startDate: `${new Date().getFullYear()}`,
        endDate: 'Devam Ediyor',
        location: cvData.personal.location || 'Türkiye',
        description: expDescInput.trim(),
      });
      setExpRoleInput('');
      setExpCompanyInput('');
      setExpDescInput('');
      onNotify('Yeni deneyim CV’nize eklendi ve pozisyon uyumu güncellendi.');
    } else {
      onUpdateExperienceInCV(selectedExpId, {
        role: expRoleInput.trim(),
        company: expCompanyInput.trim(),
        description: expDescInput.trim(),
      });
      onNotify('Deneyim güncellendi ve hedef pozisyon uyumu yeniden hesaplandı.');
    }
  };

  const barFillClass =
    match.readinessTone === 'emerald'
      ? 'bg-emerald-600'
      : match.readinessTone === 'indigo'
      ? 'bg-indigo-600'
      : 'bg-amber-500';

  const statusTextClass =
    match.readinessTone === 'emerald'
      ? 'text-emerald-700 dark:text-emerald-400'
      : match.readinessTone === 'indigo'
      ? 'text-indigo-700 dark:text-indigo-400'
      : 'text-amber-700 dark:text-amber-400';

  const milestones = [
    { value: 25, label: 'Temel' },
    { value: 50, label: 'Orta' },
    { value: 75, label: 'Güçlü' },
    { value: 90, label: 'Hazır' },
  ];

  return (
    <section
      aria-label="Gelişim İlerleme Çubuğu"
      className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 overflow-hidden"
    >
      {/* Top Header Row: Title, Live Compatibility Readout, and Action Toggles */}
      <div className="p-6 border-b border-slate-200 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              Gelişim İlerleme Çubuğu
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedRole.title}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${statusTextClass}`}>
              {match.readinessLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 tabular-nums">
              %{match.overallMatchPct}
              <span className="ml-2 text-sm font-medium text-slate-500 dark:text-zinc-400">
                hedef pozisyon uyumu
              </span>
            </h3>

            {totalGrowthDelta !== 0 && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                  totalGrowthDelta > 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {totalGrowthDelta > 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                Başlangıca göre {totalGrowthDelta > 0 ? `+${totalGrowthDelta}` : totalGrowthDelta}%
              </span>
            )}

            {recentDelta !== null && recentDelta !== 0 && (
              <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 tabular-nums">
                (Son değişiklik: {recentDelta > 0 ? `+${recentDelta}%` : `${recentDelta}%`})
              </span>
            )}
          </div>
        </div>

        {/* Interactive Quick-Edit Controls (Single-Line Buttons) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setActiveQuickPanel((prev) => (prev === 'skill' ? 'none' : 'skill'))
            }
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeQuickPanel === 'skill'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-200 border-slate-300 dark:border-zinc-700 hover:border-indigo-500'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            Beceri Ekle
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveQuickPanel((prev) =>
                prev === 'experience' ? 'none' : 'experience'
              )
            }
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeQuickPanel === 'experience'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-200 border-slate-300 dark:border-zinc-700 hover:border-indigo-500'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Deneyim Güncelle
          </button>

          {totalGrowthDelta !== 0 && (
            <button
              type="button"
              onClick={handleResetBaseline}
              title="Başlangıç referansını mevcut skora eşitle"
              className="px-2.5 py-2 rounded-lg text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sıfırla
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Animated Progress Bar & Milestone Scale */}
      <div className="px-6 py-5 space-y-3 bg-slate-50/60 dark:bg-zinc-950/50 border-b border-slate-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-600 dark:text-zinc-400">
            {match.nextGainHint}
          </span>
          <span className="font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
            Başlangıç: %{baselineScore} → Güncel: %{match.overallMatchPct}
          </span>
        </div>

        {/* Main Progress Track with Baseline Marker */}
        <div className="relative pt-1 pb-5">
          <div
            role="progressbar"
            aria-valuenow={match.overallMatchPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="CV hedef pozisyon uyum yüzdesi ilerleme çubuğu"
            className="relative h-3.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden"
          >
            {/* Dynamic Filled Bar */}
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${barFillClass}`}
              style={{ width: `${match.overallMatchPct}%` }}
            />

            {/* Baseline Reference Marker */}
            {baselineScore > 0 && baselineScore < 100 && (
              <div
                aria-hidden="true"
                title={`Başlangıç seviyesi: %${baselineScore}`}
                className="absolute top-0 bottom-0 w-0.5 bg-slate-900/70 dark:bg-white/80 transition-all duration-300"
                style={{ left: `${baselineScore}%` }}
              />
            )}
          </div>

          {/* Milestone Markers below the bar */}
          <div className="relative mt-2 h-4 text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            <span className="absolute left-0">%0</span>
            {milestones.map((ms) => {
              const reached = match.overallMatchPct >= ms.value;
              return (
                <span
                  key={ms.value}
                  style={{ left: `${ms.value}%` }}
                  className={`absolute -translate-x-1/2 whitespace-nowrap ${
                    reached
                      ? 'font-semibold text-slate-900 dark:text-zinc-100'
                      : 'text-slate-400 dark:text-zinc-500'
                  }`}
                >
                  %{ms.value} {ms.label}
                </span>
              );
            })}
            <span className="absolute right-0">%100</span>
          </div>
        </div>
      </div>

      {/* 3-Column Weighted Breakdown Strip (Hairline Dividers, Zero Nested Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-zinc-800">
        <div className="px-6 py-4 space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              Beceri Uyumu
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
              %{match.skillScore}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${match.skillScore}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            {match.matchedSkillsCount} / {match.totalRequiredSkills} gereksinim eşleşti · Ağırlık %50
          </div>
        </div>

        <div className="px-6 py-4 space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              Deneyim &amp; Proje Derinliği
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
              %{match.experienceScore}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${match.experienceScore}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            {match.cvFingerprint.experienceCount} deneyim · {match.cvFingerprint.projectCount} proje · Ağırlık %30
          </div>
        </div>

        <div className="px-6 py-4 space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              Sertifika &amp; Profil Bütünlüğü
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
              %{match.profileScore}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-slate-700 dark:bg-zinc-300 transition-all duration-500"
              style={{ width: `${match.profileScore}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
            {match.cvFingerprint.certificateCount} sertifika · Özet &amp; ünvan uyumu · Ağırlık %20
          </div>
        </div>
      </div>

      {/* Inline Quick Skill Editor */}
      {activeQuickPanel === 'skill' && (
        <div className="px-6 py-4 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Hızlı Beceri Ekle — Eklediğiniz anda uyum yüzdesi anlık güncellenir
            </div>
            <button
              type="button"
              onClick={() => setActiveQuickPanel('none')}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
            >
              Gizle
            </button>
          </div>

          <form
            onSubmit={handleQuickAddSkillSubmit}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={customSkillInput}
              onChange={(e) => setCustomSkillInput(e.target.value)}
              placeholder="Örn: TypeScript, PostgreSQL, Docker, Power BI, Agile..."
              className="flex-1 px-3.5 py-2 text-xs bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-zinc-700 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={!customSkillInput.trim()}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              CV’ye Ekle ve Hesapla
            </button>
          </form>

          {match.missingSkillNames.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                Eksik öneriler:
              </span>
              {match.missingSkillNames.slice(0, 4).map((skillName) => (
                <button
                  key={skillName}
                  type="button"
                  onClick={() => {
                    onAddSkillToCV(skillName, 'Hedef Pozisyon Becerileri');
                    onNotify(
                      `"${skillName}" CV’nize eklendi ve uyum yüzdesi güncellendi.`
                    );
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 bg-white dark:bg-zinc-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-300 dark:border-zinc-700 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  {skillName}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Inline Quick Experience Editor */}
      {activeQuickPanel === 'experience' && (
        <div className="px-6 py-4 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Hızlı Deneyim Güncelle / Ekle — Kaydettiğiniz anda uyum yüzdesi yeniden hesaplanır
            </div>
            <button
              type="button"
              onClick={() => setActiveQuickPanel('none')}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
            >
              Gizle
            </button>
          </div>

          <form onSubmit={handleQuickExperienceSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                  Düzenlenecek Kayıt
                </label>
                <select
                  value={selectedExpId}
                  onChange={(e) => setSelectedExpId(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-zinc-700 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                >
                  {cvData.experience.map((exp, idx) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.role || exp.company || `Deneyim ${idx + 1}`}
                    </option>
                  ))}
                  <option value="__new__">+ Yeni Deneyim / Staj Ekle</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                  Pozisyon / Rol
                </label>
                <input
                  type="text"
                  value={expRoleInput}
                  onChange={(e) => setExpRoleInput(e.target.value)}
                  placeholder={`Örn: ${selectedRole.title} Stajyeri`}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-zinc-700 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                  Kurum / Şirket
                </label>
                <input
                  type="text"
                  value={expCompanyInput}
                  onChange={(e) => setExpCompanyInput(e.target.value)}
                  placeholder="Örn: Teknoloji A.Ş."
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-zinc-700 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Sorumluluklar, Kullanılan Teknolojiler &amp; Ölçülebilir Sonuçlar
              </label>
              <textarea
                rows={2}
                value={expDescInput}
                onChange={(e) => setExpDescInput(e.target.value)}
                placeholder="Örn: React ve TypeScript ile kullanıcı panelini geliştirerek sayfa yüklenme süresini %35 hızlandırdım; REST API entegrasyonu ve birim testleri yazdım."
                className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-zinc-700 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 resize-y"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {selectedExpId === '__new__'
                  ? 'Deneyimi Ekle ve Uyumu Güncelle'
                  : 'Deneyimi Kaydet ve Uyumu Güncelle'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Live Change History Footer Strip */}
      <div className="px-6 py-3 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        {changeLog.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-zinc-400">
            <span className="font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Son Güncellemeler:
            </span>
            {changeLog.slice(0, 3).map((entry) => (
              <span key={entry.id} className="inline-flex items-center gap-1 tabular-nums">
                <span>{entry.label}</span>
                <span
                  className={`font-semibold ${
                    entry.delta > 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : entry.delta < 0
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  ({entry.delta > 0 ? `+${entry.delta}%` : `${entry.delta}%`})
                </span>
                <span className="text-slate-400 dark:text-zinc-500">
                  · {entry.timeLabel}
                </span>
              </span>
            ))}
          </div>
        ) : (
          <span className="text-slate-500 dark:text-zinc-400">
            CV’nize beceri eklediğinizde, deneyim güncellediğinizde veya sertifika aktardığınızda hedef pozisyon uyumu ve gelişim çubuğu anında güncellenir.
          </span>
        )}
      </div>
    </section>
  );
};
