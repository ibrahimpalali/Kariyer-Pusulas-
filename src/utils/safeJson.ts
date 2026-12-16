/**
 * Defensive response parsing, URL sanitization, and safe storage helpers
 * to prevent uncaught JSON SyntaxError, SecurityError, or QuotaExceededError crashes.
 */

export async function parseJsonResponseSafe<T = Record<string, unknown>>(
  res: Response,
  fallbackError?: string
): Promise<T & { error?: string }> {
  let raw = '';
  try {
    raw = await res.text();
  } catch {
    throw new Error(
      fallbackError || 'Sunucu yanıtı okunamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.'
    );
  }

  const statusFallback = (status: number): string => {
    if (status === 429) {
      return 'Çok fazla istek gönderildi veya API kotası doldu (429). Lütfen birkaç saniye bekleyip tekrar deneyin.';
    }
    if (status === 413) {
      return 'Gönderilen dosya veya veri boyutu çok büyük. Lütfen daha küçük bir dosya deneyin.';
    }
    if (status === 502 || status === 503 || status === 504) {
      return `Sunucu geçici olarak yanıt veremedi (${status}). Lütfen kısa süre sonra tekrar deneyin.`;
    }
    return fallbackError || `Sunucu hatası (${status}). Lütfen tekrar deneyin.`;
  };

  if (!raw || !raw.trim()) {
    if (!res.ok) {
      throw new Error(statusFallback(res.status));
    }
    return {} as T & { error?: string };
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as T & { error?: string };
    }
    return { data: parsed } as unknown as T & { error?: string };
  } catch {
    throw new Error(
      res.ok
        ? fallbackError || 'Sunucudan beklenmeyen yanıt formatı alındı. Lütfen tekrar deneyin.'
        : statusFallback(res.status)
    );
  }
}

export async function copyTextSafe(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for sandboxed iframes where Clipboard API is restricted
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function safeLocalStorageGet(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeLocalStorageSet(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
