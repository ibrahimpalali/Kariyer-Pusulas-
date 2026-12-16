import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearStoredGeminiApiKey,
  getStoredGeminiApiKey,
  isGeminiApiKeyRemembered,
  setStoredGeminiApiKey,
} from '../utils/geminiByok';

interface GeminiApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  noticeMessage?: string | null;
  onSaved?: (message: string) => void;
  onDeleted?: (message: string) => void;
}

export const GeminiApiKeyModal: React.FC<GeminiApiKeyModalProps> = ({
  isOpen,
  onClose,
  noticeMessage,
  onSaved,
  onDeleted,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [hasExistingKey, setHasExistingKey] = useState(false);
  const [wasRemembered, setWasRemembered] = useState(false);
  const [rememberOnDevice, setRememberOnDevice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const current = getStoredGeminiApiKey();
    setApiKeyInput(current);
    setHasExistingKey(current.length > 0);
    setWasRemembered(isGeminiApiKeyRemembered());
    // Varsayılan olarak her zaman işaretsiz (yalnızca geçici sekme belleği: sessionStorage)
    setRememberOnDevice(false);
    setShowKey(false);
    setValidationError(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setValidationError('Lütfen geçerli bir Gemini API anahtarı girin.');
      return;
    }
    if (trimmed.length < 15) {
      setValidationError(
        'Girdiğiniz anahtar çok kısa görünüyor. Google AI Studio üzerinden aldığınız tam anahtarı yapıştırın.'
      );
      return;
    }
    setStoredGeminiApiKey(trimmed, rememberOnDevice);
    setHasExistingKey(true);
    setWasRemembered(rememberOnDevice);
    setValidationError(null);
    onSaved?.(
      rememberOnDevice
        ? 'Gemini API anahtarınız bu cihazda hatırlanmak üzere kaydedildi.'
        : 'Gemini API anahtarınız yalnızca bu sekme için kaydedildi (sekme kapanınca silinir).'
    );
    onClose();
  };

  const handleDeleteKey = () => {
    clearStoredGeminiApiKey();
    setApiKeyInput('');
    setHasExistingKey(false);
    setWasRemembered(false);
    setRememberOnDevice(false);
    setValidationError(null);
    onDeleted?.('API anahtarınız tarayıcıdan tamamen silindi');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gemini-api-key-modal-title"
    >
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2
                id="gemini-api-key-modal-title"
                className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate"
              >
                {hasExistingKey
                  ? 'Gemini API Anahtarı Ayarları'
                  : 'Gemini API Anahtarı Gir'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Yapay zeka özelliklerini kendi anahtarınızla (BYOK) güvenle kullanın
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="p-5 space-y-4"
        >
          {noticeMessage && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{noticeMessage}</span>
            </div>
          )}

          {hasExistingKey && !noticeMessage && (
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                {wasRemembered
                  ? 'Kayıtlı Gemini API anahtarınız aktif (bu cihazda hatırlanıyor).'
                  : 'Geçici Gemini API anahtarınız aktif (sekme kapanınca otomatik silinir).'}
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="kariyer-pusulasi-gemini-key-input"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              Gemini API Anahtarı
            </label>
            <div className="relative">
              <input
                id="kariyer-pusulasi-gemini-key-input"
                name="gemini_byok_session_token"
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="AIza..."
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                data-lpignore="true"
                data-1p-ignore="true"
                data-bwignore="true"
                autoFocus
                className="w-full pl-3.5 pr-10 py-2.5 text-xs font-mono rounded-xl bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-700 focus:outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-900 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Anahtarı gizle' : 'Anahtarı göster'}
                title={showKey ? 'Gizle' : 'Göster'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                {showKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {validationError && (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                {validationError}
              </p>
            )}
          </div>

          {/* Opt-in Persistent Storage Checkbox (Unchecked by default -> sessionStorage) */}
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberOnDevice}
              onChange={(e) => setRememberOnDevice(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
            />
            <span className="space-y-0.5 text-xs">
              <span className="block font-semibold text-slate-800 dark:text-zinc-100">
                Bu kişisel cihazım, anahtarı tarayıcıda hatırla
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                İşaretlenmezse anahtar yalnızca bu sekme açıkken geçerli olur ve sekme kapatıldığında otomatik silinir.
              </span>
            </span>
          </label>

          {/* Google AI Studio Link */}
          <div>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>Google AI Studio&apos;dan ücretsiz API anahtarı al</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Clear Quota & Security Guidance Box */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-100">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Gizlilik, Güvenlik ve Kota Bilgilendirmesi</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed list-disc pl-4">
              <li>
                Anahtarınız hiçbir sunucuya gönderilmez; yalnızca kendi tarayıcınızda tutulur ve doğrudan Google Gemini API ile iletişim kurar.
              </li>
              <li>
                Ortak veya herkese açık bilgisayarlarda &quot;Beni hatırla&quot; seçeneğini işaretlemeyin ve işiniz bittiğinde üst menüden &quot;Anahtarı Sil&quot; butonuna basın.
              </li>
              <li>
                Kota ve maliyet kontrolü için Google AI Studio üzerinden ücretsiz anahtar kullanmanız ve gerekirse Google Cloud Console üzerinden anahtarınıza alan adı kısıtlaması tanımlamanız önerilir.
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-zinc-800">
            {hasExistingKey ? (
              <button
                type="button"
                onClick={handleDeleteKey}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/70 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Anahtarı Sil</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Şimdi Değil
              </button>
            )}

            <div className="flex items-center gap-2">
              {hasExistingKey && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  İptal
                </button>
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer shadow-xs"
              >
                Kaydet
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
