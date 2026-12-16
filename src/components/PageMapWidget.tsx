import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileText,
  Layers,
  Maximize2,
} from 'lucide-react';
import { CVData, PageFitInfo } from '../types/cv';

interface PageMapWidgetProps {
  pages: CVData[];
  activePageIndex: number;
  onSelectPage: (index: number) => void;
  page1EstimatedFillPercent: number;
  hasContinuationPage: boolean;
  measuredFit: PageFitInfo | null;
  onFitZoom?: () => void;
}

export const PageMapWidget: React.FC<PageMapWidgetProps> = ({
  pages,
  activePageIndex,
  onSelectPage,
  page1EstimatedFillPercent,
  hasContinuationPage,
  measuredFit,
  onFitZoom,
}) => {
  const [collapsed, setCollapsed] = useState(true);

  const totalPages = pages.length;
  const activeFillPct =
    measuredFit && measuredFit.pageNumber === activePageIndex + 1
      ? measuredFit.fillPercent
      : activePageIndex === 0
      ? page1EstimatedFillPercent
      : 55;

  const isOverflowAdjusted =
    measuredFit && measuredFit.pageNumber === activePageIndex + 1
      ? measuredFit.isOverflowAdjusted
      : false;

  const fitScalePct =
    measuredFit && measuredFit.pageNumber === activePageIndex + 1
      ? Math.round(measuredFit.fitFactor * 100)
      : 100;

  const heightPx =
    measuredFit && measuredFit.pageNumber === activePageIndex + 1
      ? measuredFit.naturalHeightPx
      : Math.round((activeFillPct / 100) * 1122);

  // Determine real-time A4 boundary status
  let statusBadge: {
    label: string;
    tone: 'emerald' | 'amber' | 'orange';
    hint: string;
  };

  if (isOverflowAdjusted || activeFillPct > 98) {
    statusBadge = {
      label: 'A4 Sınırı Dolu',
      tone: 'orange',
      hint: `İçerik 1122px A4 sınırına ulaştı (%${fitScalePct} otomatik sığdırma aktif).`,
    };
  } else if (activeFillPct >= 86) {
    statusBadge = {
      label: 'Sınıra Yakın',
      tone: 'amber',
      hint: 'A4 alt kenarına yaklaşıldı; taşma olursa devam sayfası açılır.',
    };
  } else {
    statusBadge = {
      label: 'A4 Sınırına İdeal Sığma',
      tone: 'emerald',
      hint: 'İçerik tek A4 yüzü içine rahatça sığıyor.',
    };
  }

  return (
    <div className="no-print absolute bottom-3 right-3 z-30 w-[240px] rounded-xl bg-white/95 dark:bg-[#0B101D]/95 backdrop-blur-md border border-slate-200 dark:border-blue-500/25 shadow-xl overflow-hidden text-slate-900 dark:text-zinc-100 transition-colors">
      {/* Compact Header Bar */}
      <div className="px-3 py-2 bg-[#070A12] text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span className="text-xs font-extrabold tracking-tight truncate">
            Sayfa Haritası
          </span>
          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300 tabular-nums">
            {activePageIndex + 1}/{totalPages}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onFitZoom && (
            <button
              type="button"
              onClick={onFitZoom}
              title="A4 Sayfasını Ekrana Sığdır"
              className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Sayfa Haritasını Genişlet' : 'Küçült'}
            className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors"
          >
            {collapsed ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsed Quick Summary Strip */}
      {collapsed ? (
        <div className="px-3 py-2 flex items-center justify-between gap-2 text-[11px] bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-zinc-100">
            <span
              className={`w-2 h-2 rounded-full ${
                statusBadge.tone === 'emerald'
                  ? 'bg-emerald-500'
                  : statusBadge.tone === 'amber'
                  ? 'bg-amber-500'
                  : 'bg-orange-500'
              }`}
            />
            <span>%{activeFillPct} Dolu</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={activePageIndex === 0}
              onClick={() => onSelectPage(Math.max(0, activePageIndex - 1))}
              className="p-1 rounded border border-slate-200 dark:border-zinc-700 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <button
              type="button"
              disabled={activePageIndex >= totalPages - 1}
              onClick={() =>
                onSelectPage(Math.min(totalPages - 1, activePageIndex + 1))
              }
              className="p-1 rounded border border-slate-200 dark:border-zinc-700 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-3 space-y-3">
          {/* Real-time A4 Fit Status Box */}
          <div
            className={`p-2.5 rounded-xl border space-y-1.5 ${
              statusBadge.tone === 'emerald'
                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60'
                : statusBadge.tone === 'amber'
                ? 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60'
                : 'bg-orange-50/80 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span
                className={`text-[11px] font-extrabold flex items-center gap-1 ${
                  statusBadge.tone === 'emerald'
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : statusBadge.tone === 'amber'
                    ? 'text-amber-800 dark:text-amber-300'
                    : 'text-orange-800 dark:text-orange-300'
                }`}
              >
                {statusBadge.tone === 'emerald' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                )}
                {statusBadge.label}
              </span>
              <span className="text-[11px] font-mono font-bold text-slate-800 dark:text-zinc-100 tabular-nums">
                %{activeFillPct}
              </span>
            </div>

            {/* Live Fill Progress Bar */}
            <div className="h-2 w-full rounded-full bg-white/80 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  statusBadge.tone === 'emerald'
                    ? 'bg-emerald-500'
                    : statusBadge.tone === 'amber'
                    ? 'bg-amber-500'
                    : 'bg-orange-500'
                }`}
                style={{ width: `${Math.min(100, activeFillPct)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-600 dark:text-zinc-300 font-mono tabular-nums">
              <span>{heightPx} / 1122 px (A4)</span>
              <span>Ölçek: %{fitScalePct}</span>
            </div>
            <p className="text-[10px] text-slate-600 dark:text-zinc-400 leading-snug">
              {statusBadge.hint}
            </p>
          </div>

          {/* Mini Page Map Thumbnails for Instant Page Switching */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Sayfa Geçişleri ({totalPages} A4 Sayfa)
              </span>
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={activePageIndex === 0}
                    onClick={() => onSelectPage(Math.max(0, activePageIndex - 1))}
                    className="p-0.5 rounded border border-slate-200 dark:border-zinc-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-zinc-800"
                    title="Önceki Sayfa"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={activePageIndex >= totalPages - 1}
                    onClick={() =>
                      onSelectPage(Math.min(totalPages - 1, activePageIndex + 1))
                    }
                    className="p-0.5 rounded border border-slate-200 dark:border-zinc-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-zinc-800"
                    title="Sonraki Sayfa"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
              {pages.map((pg, idx) => {
                const isActive = idx === activePageIndex;
                const pageFill =
                  idx === activePageIndex
                    ? activeFillPct
                    : idx === 0
                    ? page1EstimatedFillPercent
                    : Math.min(
                        92,
                        Math.max(
                          28,
                          pg.certificates.length * 11 +
                            pg.experience.length * 24 +
                            pg.projects.length * 20
                        )
                      );

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectPage(idx)}
                    className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-blue-600 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 shadow-2xs'
                        : 'border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/80 hover:border-slate-300 dark:hover:border-zinc-600 hover:bg-white dark:hover:bg-zinc-800'
                    }`}
                  >
                    {/* Mini A4 Proportional Wireframe */}
                    <div className="relative w-12 h-[68px] rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-600 overflow-hidden p-1 flex flex-col justify-between">
                      {/* Top Header Wireframe */}
                      <div className="space-y-1">
                        <div
                          className={`h-1.5 w-8 rounded-full ${
                            isActive ? 'bg-blue-600 dark:bg-blue-400' : 'bg-slate-400 dark:bg-zinc-500'
                          }`}
                        />
                        <div className="h-1 w-6 rounded-full bg-slate-300 dark:bg-zinc-700" />
                      </div>

                      {/* Real-time Content Fill Overlay inside Mini A4 */}
                      <div
                        className={`w-full rounded-xs transition-all ${
                          isActive
                            ? 'bg-blue-500/20 dark:bg-blue-500/30 border border-blue-400/50'
                            : 'bg-slate-200/70 dark:bg-zinc-700/70'
                        }`}
                        style={{
                          height: `${Math.min(72, Math.max(16, Math.round(pageFill * 0.65)))}%`,
                        }}
                      />

                      <span
                        className={`absolute bottom-0.5 right-1 text-[8px] font-mono font-bold ${
                          isActive ? 'text-blue-700 dark:text-blue-300' : 'text-slate-500 dark:text-zinc-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold leading-none ${
                        isActive ? 'text-blue-700 dark:text-blue-300' : 'text-slate-600 dark:text-zinc-300'
                      }`}
                    >
                      {idx === 0 ? 'Ana A4' : `Devam ${idx + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {hasContinuationPage && (
            <div className="px-2 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/60 text-[10px] text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
              <FileText className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>
                Taşan içerik otomatik olarak <strong>Devam Sayfasına</strong> aktarıldı.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
