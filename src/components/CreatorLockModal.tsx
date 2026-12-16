import React, { useEffect, useState } from 'react';
import { parseJsonResponseSafe } from '../utils/safeJson';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';

interface CreatorLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCreatorName: string;
  isDefaultCreator: boolean;
  isLockEditable?: boolean;
  onUpdated: (nextName: string, isDefault: boolean) => void;
}

export const CreatorLockModal: React.FC<CreatorLockModalProps> = ({
  isOpen,
  onClose,
  currentCreatorName,
  isDefaultCreator,
  isLockEditable = false,
  onUpdated,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newCreatorName, setNewCreatorName] = useState(currentCreatorName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNewCreatorName(currentCreatorName);
      setPassword('');
      setError(null);
      setSuccessMsg(null);
      setShowPassword(false);
    }
  }, [isOpen, currentCreatorName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const submitUpdate = async (resetToDefault = false) => {
    if (loading) return;
    setError(null);
    setSuccessMsg(null);

    if (!password.trim()) {
      setError('Devam etmek için geliştirici kilidi şifresini girmelisiniz.');
      return;
    }

    if (!resetToDefault) {
      const trimmed = newCreatorName.trim();
      if (trimmed.length < 2 || trimmed.length > 80) {
        setError('Geliştirici adı 2 ile 80 karakter arasında olmalıdır.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/attribution/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          newCreatorName: newCreatorName.trim(),
          resetToDefault,
        }),
      });
      const json = await parseJsonResponseSafe<{
        creatorName?: string;
        isDefault?: boolean;
      }>(res, 'Şifre doğrulanamadı veya güncelleme başarısız oldu.');
      if (!res.ok) {
        throw new Error(
          json.error || 'Şifre doğrulanamadı veya güncelleme başarısız oldu.'
        );
      }

      if (typeof json.creatorName === 'string') {
        onUpdated(json.creatorName, Boolean(json.isDefault));
      }
      setSuccessMsg(
        resetToDefault
          ? 'Geliştirici adı varsayılan kilitli isme başarıyla sıfırlandı.'
          : 'Geliştirici adı kriptografik imza ile güncellendi.'
      );
      setPassword('');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'İşlem sırasında beklenmeyen bir hata oluştu.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="creator-lock-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-zinc-800 text-white flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="creator-lock-title"
                className="text-sm font-bold text-slate-900 dark:text-zinc-100"
              >
                Geliştirici Adı Kilidi
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Sunucu doğrulamalı ve şifre korumalı imza kilidi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isLockEditable) return;
            submitUpdate(false);
          }}
          className="p-6 space-y-5"
        >
          {/* Current Verified Creator */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                Aktif Kilitli Geliştirici Adı
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-zinc-100 mt-0.5">
                {currentCreatorName}
              </div>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
              <ShieldCheck className="w-4 h-4" />
              <span>Kilitli</span>
            </div>
          </div>

          {!isLockEditable ? (
            <>
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs leading-relaxed">
                Bu herkese açık kurulumda geliştirici kilidi{' '}
                <strong>salt okunur</strong> moddadır. Kod tabanında sabit şifre
                bulunmaz; kendi sunucunuzda düzenleme yetkisi açmak için sunucu
                ortam değişkenlerinde <code className="font-mono">CREATOR_LOCK_PASSWORD</code>{' '}
                tanımlamanız gerekir.
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 transition-opacity"
                >
                  Kapat
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                Bu uygulamanın yapımcı bilgisi kilitlidir ve yetkisiz değişikliklere
                karşı korunur. Geliştirici adını yalnızca sunucuda tanımlı yönetici
                şifresini girerek düzenleyebilirsiniz.
              </p>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label
                  htmlFor="creator-lock-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
                >
                  Yönetici Şifresi
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="creator-lock-password"
                    name="creator_lock_admin_pass"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-bwignore="true"
                    placeholder="Düzenleme şifresini girin"
                    className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Creator Name Field */}
              <div className="space-y-1.5">
                <label
                  htmlFor="creator-lock-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
                >
                  Geliştirici Adı
                </label>
                <input
                  id="creator-lock-name"
                  type="text"
                  value={newCreatorName}
                  onChange={(e) => setNewCreatorName(e.target.value)}
                  maxLength={80}
                  placeholder="Geliştirici adını yazın"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {!isDefaultCreator ? (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitUpdate(true)}
                    className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Varsayılana Sıfırla
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white transition-colors flex items-center gap-1.5"
                  >
                    {loading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    Şifreyle Güncelle
                  </button>
                </div>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
