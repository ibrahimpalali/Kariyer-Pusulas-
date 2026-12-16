import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  History,
  Maximize2,
  MessageSquareText,
  RotateCcw,
  Search,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  formatTurkishHistoryDate,
  GarmHistoryTopic,
  GarmQAHistoryItem,
} from '../utils/garmHistory';
import { normalizeTurkishText } from '../utils/careerMatch';

interface GarmQAHistoryPanelProps {
  items: GarmQAHistoryItem[];
  speakingMsgId: string | null;
  loadingTtsMsgId: string | null;
  isChatLoading: boolean;
  onRecallItem: (item: GarmQAHistoryItem) => void;
  onRecallTopicQuery: (topicQuery: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onSpeakAnswer: (msgId: string, text: string) => void;
}

const TOPIC_FILTERS: { key: 'all' | 'pinned' | GarmHistoryTopic; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'pinned', label: 'Sabitli' },
  { key: 'Kariyer Stratejisi', label: 'Strateji' },
  { key: 'Sektörel Trendler', label: 'Trendler' },
  { key: 'CV Eleştirisi', label: 'CV Yorumu' },
  { key: 'Mülakat & Başvuru', label: 'Mülakat' },
];

export const GarmQAHistoryPanel: React.FC<GarmQAHistoryPanelProps> = ({
  items,
  speakingMsgId,
  loadingTtsMsgId,
  isChatLoading,
  onRecallItem,
  onRecallTopicQuery,
  onTogglePin,
  onDeleteItem,
  onClearAll,
  onSpeakAnswer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'pinned' | GarmHistoryTopic
  >('all');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredItems = useMemo(() => {
    const normQ = normalizeTurkishText(searchQuery);
    return [...items]
      .filter((item) => {
        if (activeFilter === 'pinned' && !item.pinned) return false;
        if (
          activeFilter !== 'all' &&
          activeFilter !== 'pinned' &&
          item.topic !== activeFilter
        ) {
          return false;
        }
        if (normQ) {
          const hay = normalizeTurkishText(
            `${item.question} ${item.answer} ${item.topic} ${item.keywords.join(' ')}`
          );
          if (!hay.includes(normQ)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [items, searchQuery, activeFilter]);

  const handleTriggerGeneralRecall = () => {
    const trimmed = searchQuery.trim();
    if (trimmed) {
      onRecallTopicQuery(trimmed);
    } else if (filteredItems.length > 0) {
      onRecallTopicQuery(filteredItems[0].topic);
    } else {
      onRecallTopicQuery('');
    }
    setIsModalOpen(false);
  };

  const renderListBody = (isExpandedView: boolean) => (
    <div className="space-y-2.5">
      {/* Recall Bar + Search */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative flex-1 min-w-[155px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                handleTriggerGeneralRecall();
              }
            }}
            placeholder="Konu veya geçmiş soru ara..."
            className="w-full pl-8 pr-2.5 py-1.5 text-[11px] rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>

        <button
          type="button"
          onClick={handleTriggerGeneralRecall}
          disabled={isChatLoading}
          title="Voka’ya geçmiş konuşmalarınızdan bu konuyu hatırlatmasını isteyin"
          className="px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          {searchQuery.trim()
            ? 'Bu Konuyu Hatırlat'
            : 'Daha Önce Ne Konuşmuştuk?'}
        </button>

        {!isExpandedView && items.length > 0 && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            title="Soru/Cevap Geçmişini Geniş Pencerede Aç"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Topic Filter Segmented Bar */}
      {items.length > 0 && (
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800/80">
            {TOPIC_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setActiveFilter(f.key)}
                className={`px-2 py-1 text-[10.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFilter === f.key
                    ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-1.5">
              {confirmClear ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    Evet, Tümünü Sil
                  </button>
                  <span className="text-slate-300 dark:text-zinc-600">·</span>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-[10.5px] text-slate-500 dark:text-zinc-400 hover:underline cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="text-[10.5px] text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                >
                  Geçmişi Temizle
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Records List */}
      {items.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900/60 text-center space-y-1.5">
          <MessageSquareText className="w-5 h-5 text-slate-400 dark:text-zinc-500 mx-auto" />
          <p className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
            Henüz kayıtlı stratejik soru geçmişi yok
          </p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
            Voka’ya sorduğunuz kariyer stratejisi, CV eleştirisi, mülakat ve piyasa trendi soruları otomatik olarak buraya kaydedilir. Sonrasında tek tıkla veya sesli olarak “Daha önce bu konuda ne konuşmuştuk?” diye sorabilirsiniz.
          </p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-5 text-center text-[11px] text-slate-500 dark:text-zinc-400">
          Aramanızla eşleşen geçmiş kayıt bulunamadı.
        </div>
      ) : (
        <div
          className={`divide-y divide-slate-100 dark:divide-zinc-800 border border-slate-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 overflow-y-auto ${
            isExpandedView ? 'max-h-[60vh]' : 'max-h-56'
          }`}
        >
          {filteredItems.map((item) => {
            const isExpanded = expandedItemId === item.id;
            const ttsId = `history-qa-${item.id}`;
            const isSpeakingThis = speakingMsgId === ttsId;
            const isLoadingThis = loadingTtsMsgId === ttsId;

            return (
              <div
                key={item.id}
                className="p-2.5 sm:p-3 space-y-1.5 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedItemId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className="flex-1 min-w-0 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-zinc-400">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {item.topic}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatTurkishHistoryDate(item.createdAt)}
                      </span>
                      {item.pinned && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-600 dark:text-amber-400 font-semibold">
                            Sabitli
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mt-0.5">
                      {item.question}
                    </p>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePin(item.id)}
                      title={item.pinned ? 'Sabitlemeyi kaldır' : 'Üste sabitle'}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${
                        item.pinned
                          ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          item.pinned ? 'fill-current' : ''
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      title="Bu kaydı sil"
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedItemId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      aria-label={isExpanded ? 'Yanıtı daralt' : 'Yanıtı göster'}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Preview or Full Answer */}
                <p
                  className={`text-[11px] text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line ${
                    isExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {item.answer}
                </p>

                {/* Row Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isChatLoading}
                    onClick={() => {
                      onRecallItem(item);
                      setIsModalOpen(false);
                    }}
                    className="px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-600 hover:text-white disabled:opacity-50 text-blue-700 dark:text-blue-300 text-[10.5px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Daha önce ne konuşmuştuk? Hatırlat
                  </button>

                  <button
                    type="button"
                    onClick={() => onSpeakAnswer(ttsId, item.answer)}
                    className={`px-2 py-1 rounded-md text-[10.5px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSpeakingThis
                        ? 'bg-rose-600 text-white hover:bg-rose-500'
                        : 'border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:border-blue-500'
                    }`}
                  >
                    {isSpeakingThis ? (
                      <>
                        <Square className="w-2.5 h-2.5 fill-current" />
                        Durdur
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3 h-3" />
                        {isLoadingThis ? 'Hazırlanıyor...' : 'Dinle'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <>
      {renderListBody(false)}

      {/* Expanded Full-View Q&A Memory Modal */}
      {isModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="garm-history-modal-title"
        >
          <div className="w-full max-w-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  Voka Stratejik Kariyer Hafızası · {items.length} kayıt
                </div>
                <h3
                  id="garm-history-modal-title"
                  className="text-base font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2 mt-0.5"
                >
                  <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Soru &amp; Cevap Geçmişi
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Kapat"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">{renderListBody(true)}</div>
          </div>
        </div>
      )}
    </>
  );
};
