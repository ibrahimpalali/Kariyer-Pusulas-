import React, { useEffect, useState } from 'react';
import { Check, Loader2, RefreshCw, Sparkles, Wand2, X } from 'lucide-react';
import { CVLanguage } from '../types/cv';
import { parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';

interface AIRewriteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialText: string;
  fieldLabel: string;
  roleTarget: string;
  cvLanguage: CVLanguage;
  onApply: (newText: string) => void;
}

export const AIRewriteModal: React.FC<AIRewriteModalProps> = ({
  isOpen,
  onClose,
  initialText,
  fieldLabel,
  roleTarget,
  cvLanguage,
  onApply,
}) => {
  const [mode, setMode] = useState<
    'polish' | 'action_verbs' | 'concise' | 'summary' | 'grammar' | 'generate_from_scratch'
  >('polish');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    improvedText: string;
    alternatives: string[];
    coachTip: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setError(null);
      setCustomPrompt('');
      setMode('polish');
    }
  }, [isOpen, initialText, fieldLabel]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const handleRunRewrite = async (selectedMode = mode) => {
    if (loading) return;
    setMode(selectedMode);
    setLoading(true);
    setError(null);
    try {
      const response = await byokFetch('/api/ai/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: initialText,
          mode: selectedMode,
          roleTarget,
          cvLanguage,
          customPrompt,
        }),
      });
      const data = await parseJsonResponseSafe<{
        improvedText?: string;
        alternatives?: unknown;
        coachTip?: string;
      }>(response, 'Metin düzeltilirken bir hata oluştu.');
      if (!response.ok) {
        throw new Error(data.error || 'Metin düzeltilirken bir hata oluştu.');
      }
      const improvedText =
        typeof data.improvedText === 'string' ? data.improvedText.trim() : '';
      if (!improvedText) {
        throw new Error(
          'Yapay zeka boş yanıt döndürdü. Lütfen tekrar deneyin.'
        );
      }
      const alternatives = Array.isArray(data.alternatives)
        ? data.alternatives.filter(
            (item): item is string => typeof item === 'string' && Boolean(item.trim())
          )
        : [];
      setResult({
        improvedText,
        alternatives,
        coachTip: typeof data.coachTip === 'string' ? data.coachTip : '',
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sunucu bağlantı hatası.');
    } finally {
      setLoading(false);
    }
  };

  const modes: {
    id: 'polish' | 'action_verbs' | 'concise' | 'grammar' | 'summary' | 'generate_from_scratch';
    label: string;
  }[] = [
    { id: 'polish', label: 'Profesyonelleştir' },
    { id: 'action_verbs', label: 'Eylem Fiili Ekle' },
    { id: 'grammar', label: 'İmla & Dilbilgisi Düzelt' },
    { id: 'concise', label: 'Kısalt & Netleştir' },
    { id: 'summary', label: 'Profil Özeti Yap' },
    { id: 'generate_from_scratch', label: 'Sıfırdan Üret' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Sınırsız AI Metin Üretici & Kariyer Düzeltici
              </h3>
              <p className="text-xs text-slate-500">
                {fieldLabel} · Belge Dili:{' '}
                {cvLanguage === 'en' ? 'İngilizce (EN)' : 'Türkçe (TR)'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Original Text Box */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-500">Mevcut Metniniz</div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-line">
            {initialText || 'Henüz metin girilmedi (Aşağıdan özel komutla sıfırdan üretebilirsiniz).'}
          </div>
        </div>

        {/* Unlimited Custom Prompt Box */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Özel Talimat / Anahtar Kelimeler (İsteğe Bağlı — Sınırsız Üretim)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Örn: Python ve veri analizi vurgusu ekle veya 3 maddelik staj açıklaması yaz..."
              className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <button
              onClick={() => handleRunRewrite('generate_from_scratch')}
              disabled={loading || (!initialText.trim() && !customPrompt.trim())}
              className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Üret
            </button>
          </div>
        </div>

        {/* Mode Selector Buttons */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700">
            Hızlı Düzenleme Modları
          </div>
          <div className="flex flex-wrap gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                onClick={() => handleRunRewrite(m.id)}
                disabled={loading || (!initialText.trim() && !customPrompt.trim())}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === m.id && result
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="py-10 flex flex-col items-center justify-center gap-3 text-slate-600">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            <p className="text-xs font-medium">
              Yapay zeka kariyer uzmanınız alternatiflerle birlikte metninizi hazırlıyor...
            </p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {result && !loading && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-900">
                  Önerilen Güçlendirilmiş Metin
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleRunRewrite(mode)}
                    className="px-2.5 py-1.5 bg-white border border-emerald-300 hover:bg-emerald-100 disabled:opacity-50 text-emerald-800 text-xs font-semibold rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Yeniden Üret
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onApply(result.improvedText);
                      onClose();
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Bu Metni Uygula
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-800 whitespace-pre-line break-words leading-relaxed">
                {result.improvedText}
              </p>
              {result.coachTip && (
                <p className="text-[11px] text-emerald-800 pt-1 border-t border-emerald-200/70 break-words">
                  <strong>Kariyer Koçu Notu:</strong> {result.coachTip}
                </p>
              )}
            </div>

            {result.alternatives && result.alternatives.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600">
                  Alternatif Versiyonlar
                </div>
                {result.alternatives.map((alt, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 hover:border-blue-300 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors"
                  >
                    <p className="text-xs text-slate-700 whitespace-pre-line break-words flex-1">
                      {alt}
                    </p>
                    <button
                      onClick={() => {
                        onApply(alt);
                        onClose();
                      }}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors"
                    >
                      Seç & Uygula
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
