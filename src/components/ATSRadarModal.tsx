import React, { useState } from 'react';
import { parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { ATSRadarIssue, ATSRadarReport, CVLanguage } from '../types/cv';

interface ATSRadarModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: ATSRadarReport;
  cvLanguage: CVLanguage;
  onApplyTextFix: (
    section: 'summary' | 'experience' | 'projects',
    itemId: string | undefined,
    fixedText: string
  ) => void;
}

export const ATSRadarModal: React.FC<ATSRadarModalProps> = ({
  isOpen,
  onClose,
  report,
  cvLanguage,
  onApplyTextFix,
}) => {
  const [fixingId, setFixingId] = useState<string | null>(null);
  const [fixFeedback, setFixFeedback] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const scoreColor =
    report.overallScore >= 85
      ? 'text-emerald-600 dark:text-emerald-400'
      : report.overallScore >= 68
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';

  const ringStroke =
    report.overallScore >= 85
      ? '#10b981'
      : report.overallScore >= 68
      ? '#f59e0b'
      : '#f43f5e';

  const handleOneClickFix = async (issue: ATSRadarIssue) => {
    if (!issue.targetPath || issue.targetPath.section === 'personal') return;

    // Instant local formatting fix (no AI call needed)
    if (issue.localFixValue) {
      onApplyTextFix(
        issue.targetPath.section,
        issue.targetPath.itemId,
        issue.localFixValue
      );
      setFixFeedback((prev) => ({
        ...prev,
        [issue.id]: 'Biçimlendirme ve boşluk düzeni anında düzeltildi.',
      }));
      return;
    }

    if (!issue.targetPath.originalText || fixingId !== null) return;

    setFixingId(issue.id);
    setErrorMsg(null);
    try {
      const response = await byokFetch('/api/ai/ats-fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: issue.targetPath.originalText,
          issueTitle: issue.title,
          issueDetail: issue.detail,
          section: issue.targetPath.section,
          cvLanguage,
        }),
      });
      const result = await parseJsonResponseSafe<{
        fixedText?: string;
        changeSummary?: string;
      }>(response, 'Otomatik düzeltme tamamlanamadı.');
      if (!response.ok || !result.fixedText) {
        throw new Error(result.error || 'Otomatik düzeltme tamamlanamadı.');
      }
      onApplyTextFix(
        issue.targetPath.section,
        issue.targetPath.itemId,
        result.fixedText
      );
      setFixFeedback((prev) => ({
        ...prev,
        [issue.id]: result.changeSummary || 'AI ile metin güçlendirildi ve CV\'ye uygulandı.',
      }));
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Düzeltme sırasında bir hata oluştu.'
      );
    } finally {
      setFixingId(null);
    }
  };

  const categories = [
    { label: 'İletişim & Profil', score: report.categoryScores.contact },
    { label: 'Aksiyon Fiilleri', score: report.categoryScores.actionVerbs },
    { label: 'Ölçülebilir Metrikler', score: report.categoryScores.metrics },
    { label: 'Yazım & ATS Düzeni', score: report.categoryScores.formatting },
    { label: 'A4 Yoğunluk Dengesi', score: report.categoryScores.density },
  ];

  const circumference = 2 * Math.PI * 44;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, report.overallScore)) / 100) * circumference;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                ATS Okunabilirlik &amp; Hata Kontrol Radarı
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Pasif fiiller, eksik metrikler, iletişim hataları ve A4 yoğunluk dengesi gerçek zamanlı denetlenir.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Summary Card */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5">
            {/* Circular Score Gauge */}
            <div className="md:col-span-4 flex flex-col items-center justify-center text-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-200 dark:text-zinc-800"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke={ringStroke}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-3xl font-black tabular-nums ${scoreColor}`}>
                    {report.overallScore}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    / 100 SKOR
                  </span>
                </div>
              </div>
              <div className={`mt-2 text-xs font-bold ${scoreColor}`}>
                {report.statusLabel}
              </div>
            </div>

            {/* 5 Dimension Bars */}
            <div className="md:col-span-8 flex flex-col justify-center space-y-2.5">
              {categories.map((cat) => (
                <div key={cat.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-zinc-200">
                      {cat.label}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      %{cat.score}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        cat.score >= 85
                          ? 'bg-emerald-500'
                          : cat.score >= 65
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${cat.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* Actionable Issues */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Tespit Edilen Bulgular ({report.issues.length})
              </h3>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                İndirme öncesi kritik maddeleri tek tıkla düzeltebilirsiniz
              </span>
            </div>

            {report.issues.length === 0 ? (
              <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <div>
                  <div className="text-sm font-bold">Harika! Kritik ATS hatası bulunamadı.</div>
                  <p className="text-xs opacity-90">
                    CV&apos;niz yazım, aksiyon fiilleri, metrikler ve A4 yoğunluk dengesi açısından gönderime hazır görünüyor.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {report.issues.map((issue) => {
                  const isFixing = fixingId === issue.id;
                  const feedback = fixFeedback[issue.id];
                  const Icon =
                    issue.severity === 'critical'
                      ? AlertCircle
                      : issue.severity === 'warning'
                      ? AlertTriangle
                      : Lightbulb;
                  const badgeClass =
                    issue.severity === 'critical'
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      : issue.severity === 'warning'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300';

                  return (
                    <div
                      key={issue.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${badgeClass}`}
                          >
                            <Icon className="w-3 h-3" />
                            {issue.severity === 'critical'
                              ? 'Kritik'
                              : issue.severity === 'warning'
                              ? 'Uyarı'
                              : 'Öneri'}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                            {issue.title}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                          {issue.detail}
                        </p>
                        {feedback && (
                          <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1 pt-0.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {feedback}
                          </div>
                        )}
                      </div>

                      {issue.canAutoFix && (
                        <button
                          type="button"
                          onClick={() => handleOneClickFix(issue)}
                          disabled={isFixing}
                          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                        >
                          {isFixing ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Düzeltiliyor...
                            </>
                          ) : issue.localFixValue ? (
                            <>
                              <Wand2 className="w-3.5 h-3.5" />
                              Anında Düzelt
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              AI ile Tek Tıkla Düzelt
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Passed Checks */}
          {report.passedChecks.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Başarıyla Geçilen Kontroller ({report.passedChecks.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {report.passedChecks.map((check, i) => (
                  <div
                    key={i}
                    className="px-3 py-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{check}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 transition-opacity"
          >
            Editöre Dön
          </button>
        </div>
      </div>
    </div>
  );
};
