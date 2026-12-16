export const GEMINI_API_KEY_STORAGE_KEY = 'kariyer_pusulasi_gemini_key';
export const GEMINI_API_KEY_HEADER = 'X-Gemini-Api-Key';
export const GEMINI_INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 dakika
export const GEMINI_INACTIVITY_TIMEOUT_MESSAGE =
  'Güvenliğiniz için uzun süre işlem yapılmadığından API anahtarınız temizlendi';

type KeyChangeListener = (hasKey: boolean) => void;
type ModalRequestListener = (notice?: string) => void;

const keyChangeListeners = new Set<KeyChangeListener>();
const modalRequestListeners = new Set<ModalRequestListener>();

let isFetchInterceptorInstalled = false;

function readStorageSafe(storage: Storage | undefined): string {
  try {
    if (!storage) return '';
    return (storage.getItem(GEMINI_API_KEY_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

function removeStorageSafe(storage: Storage | undefined): void {
  try {
    storage?.removeItem(GEMINI_API_KEY_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function getStoredGeminiApiKey(): string {
  if (typeof window === 'undefined') return '';
  const sessionKey = readStorageSafe(window.sessionStorage);
  if (sessionKey) return sessionKey;
  return readStorageSafe(window.localStorage);
}

export function isGeminiApiKeyRemembered(): boolean {
  if (typeof window === 'undefined') return false;
  return readStorageSafe(window.localStorage).length > 0;
}

export function hasStoredGeminiApiKey(): boolean {
  return getStoredGeminiApiKey().length > 0;
}

/**
 * Stores the Gemini API key in sessionStorage by default (cleared when tab closes).
 * Only writes to localStorage if rememberInLocalStorage is explicitly true;
 * otherwise removes any previously remembered key from localStorage as well.
 */
export function setStoredGeminiApiKey(
  rawKey: string,
  rememberInLocalStorage = false
): string {
  const cleaned = rawKey.trim();
  if (typeof window !== 'undefined') {
    if (!cleaned) {
      removeStorageSafe(window.sessionStorage);
      removeStorageSafe(window.localStorage);
    } else if (rememberInLocalStorage) {
      try {
        window.localStorage?.setItem(GEMINI_API_KEY_STORAGE_KEY, cleaned);
      } catch {
        // Ignore storage quota or private-mode errors
      }
      removeStorageSafe(window.sessionStorage);
    } else {
      try {
        window.sessionStorage?.setItem(GEMINI_API_KEY_STORAGE_KEY, cleaned);
      } catch {
        // Ignore storage quota or private-mode errors
      }
      // Clear any previous remembered key from localStorage when opt-in is unchecked
      removeStorageSafe(window.localStorage);
    }
  }
  const hasKey = cleaned.length > 0;
  keyChangeListeners.forEach((fn) => fn(hasKey));
  return cleaned;
}

export function clearStoredGeminiApiKey(): void {
  if (typeof window !== 'undefined') {
    removeStorageSafe(window.sessionStorage);
    removeStorageSafe(window.localStorage);
  }
  keyChangeListeners.forEach((fn) => fn(false));
}

export function subscribeGeminiApiKey(listener: KeyChangeListener): () => void {
  keyChangeListeners.add(listener);
  return () => {
    keyChangeListeners.delete(listener);
  };
}

export function subscribeApiKeyModalRequest(
  listener: ModalRequestListener
): () => void {
  modalRequestListeners.add(listener);
  return () => {
    modalRequestListeners.delete(listener);
  };
}

export function requestGeminiApiKeyModal(notice?: string): void {
  modalRequestListeners.forEach((fn) => fn(notice));
}

/**
 * Dynamically creates a fresh GoogleGenAI SDK instance from localStorage on every call.
 * Blocks execution and opens the API key modal if no key is saved.
 */
export async function createDynamicGeminiClient(apiVersion?: string) {
  const apiKey = getStoredGeminiApiKey();
  if (!apiKey) {
    const msg =
      'Yapay zeka özelliğini kullanmak için önce Gemini API anahtarınızı girmelisiniz.';
    requestGeminiApiKeyModal(msg);
    throw new Error(msg);
  }
  const { GoogleGenAI } = await import('@google/genai');
  return apiVersion
    ? new GoogleGenAI({ apiKey, apiVersion })
    : new GoogleGenAI({ apiKey });
}

export function isGeminiAuthErrorStatusOrMessage(
  status?: number,
  message?: string,
  code?: string
): boolean {
  if (code === 'API_KEY_INVALID' || code === 'API_KEY_MISSING') {
    return true;
  }
  if (status === 401 || status === 403) {
    return true;
  }
  const lower = (message || '').toLowerCase();
  const hasKeyKeyword =
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('api_key_service_blocked') ||
    lower.includes('api_key_http_referrer_blocked') ||
    lower.includes('api anahtarı geçersiz') ||
    lower.includes('geçersiz veya yetkisiz') ||
    lower.includes('api anahtarı eksik') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated');

  if (status === 400 && hasKeyKeyword) {
    return true;
  }
  return hasKeyKeyword;
}

export function formatFriendlyGeminiAuthMessage(
  status?: number,
  serverMessage?: string
): string {
  if (serverMessage && serverMessage.trim()) {
    const lower = serverMessage.toLowerCase();
    const alreadyTurkish =
      lower.includes('anahtar') ||
      lower.includes('yetkisiz') ||
      lower.includes('geçersiz');
    if (alreadyTurkish) {
      return serverMessage.trim();
    }
  }
  if (status === 403) {
    return 'Gemini API anahtarınızın bu işlem için yetkisi yok (403). Lütfen geçerli bir anahtar girin.';
  }
  if (status === 401) {
    return 'Gemini API anahtarınız doğrulanamadı (401). Lütfen anahtarınızı kontrol edip yeniden girin.';
  }
  return 'Geçersiz veya yetkisiz Gemini API anahtarı (400/401/403). Lütfen anahtarınızı kontrol edip yeniden girin.';
}

function resolveRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  if (typeof Request !== 'undefined' && input instanceof Request) {
    return input.url;
  }
  return '';
}

function isAiEndpointUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/api/ai/')) return true;
  try {
    const parsed = new URL(
      url,
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
    );
    return parsed.pathname.startsWith('/api/ai/');
  } catch {
    return false;
  }
}

/**
 * Safe BYOK fetch wrapper for /api/ai/* requests.
 * Dynamically reads the latest localStorage key ("kariyer_pusulasi_gemini_key"),
 * blocks empty-key calls by opening the BYOK modal, attaches the X-Gemini-Api-Key
 * header, and intercepts 400/401/403 invalid/unauthorized errors.
 */
export async function byokFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const nativeFetch = window.fetch.bind(window);
  const url = resolveRequestUrl(input);
  if (!isAiEndpointUrl(url)) {
    return nativeFetch(input, init);
  }

  const apiKey = getStoredGeminiApiKey();
  if (!apiKey) {
    const missingMessage =
      'Yapay zeka özelliklerini kullanmak için lütfen Gemini API anahtarınızı girin.';
    requestGeminiApiKeyModal(missingMessage);
    return new Response(
      JSON.stringify({
        error: missingMessage,
        code: 'API_KEY_MISSING',
      }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const headers = new Headers(
    init?.headers || (input instanceof Request ? input.headers : undefined)
  );
  headers.set(GEMINI_API_KEY_HEADER, apiKey);

  let response: Response;
  try {
    response = await nativeFetch(input, {
      ...init,
      headers,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      'İnternet bağlantısı kurulamadı veya sunucuya erişilemiyor. Lütfen bağlantınızı kontrol edip tekrar deneyin.'
    );
  }

  if (
    !response.ok &&
    (response.status === 400 ||
      response.status === 401 ||
      response.status === 403)
  ) {
    try {
      const clonedText = await response.clone().text();
      let parsedError = '';
      let parsedCode = '';
      if (clonedText) {
        try {
          const parsed = JSON.parse(clonedText) as {
            error?: string;
            code?: string;
          };
          parsedError = typeof parsed.error === 'string' ? parsed.error : '';
          parsedCode = typeof parsed.code === 'string' ? parsed.code : '';
        } catch {
          parsedError = clonedText;
        }
      }
      if (
        isGeminiAuthErrorStatusOrMessage(
          response.status,
          parsedError,
          parsedCode
        )
      ) {
        requestGeminiApiKeyModal(
          formatFriendlyGeminiAuthMessage(response.status, parsedError)
        );
      }
    } catch {
      if (response.status === 401 || response.status === 403) {
        requestGeminiApiKeyModal(
          formatFriendlyGeminiAuthMessage(response.status)
        );
      }
    }
  }

  return response;
}

/**
 * Registers cross-tab storage synchronization for the Gemini API key.
 * Does not mutate window.fetch (which may be a read-only getter in sandboxed frames).
 */
export function installGlobalByokFetchInterceptor(): void {
  if (typeof window === 'undefined' || isFetchInterceptorInstalled) return;
  isFetchInterceptorInstalled = true;

  // Sync key state across browser tabs
  window.addEventListener('storage', (event) => {
    if (event.key === GEMINI_API_KEY_STORAGE_KEY || event.key === null) {
      keyChangeListeners.forEach((fn) => fn(hasStoredGeminiApiKey()));
    }
  });
}

/**
 * Monitors mouse, click, keyboard, and touch activity.
 * After 15 minutes of inactivity while an API key is active, wipes both
 * sessionStorage and localStorage and re-opens the API key entry modal.
 */
export function installApiKeyInactivityMonitor(
  onTimeout?: (message: string) => void,
  timeoutMs = GEMINI_INACTIVITY_TIMEOUT_MS
): () => void {
  if (typeof window === 'undefined') return () => {};

  let lastActivityAt = Date.now();
  let timerId: number | null = null;
  let lastThrottleResetAt = 0;

  const triggerTimeout = () => {
    if (!hasStoredGeminiApiKey()) return;
    clearStoredGeminiApiKey();
    if (onTimeout) {
      onTimeout(GEMINI_INACTIVITY_TIMEOUT_MESSAGE);
    } else {
      requestGeminiApiKeyModal(GEMINI_INACTIVITY_TIMEOUT_MESSAGE);
    }
  };

  const scheduleCheck = () => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
    const elapsed = Date.now() - lastActivityAt;
    const remaining = Math.max(0, timeoutMs - elapsed);
    timerId = window.setTimeout(() => {
      if (Date.now() - lastActivityAt >= timeoutMs) {
        triggerTimeout();
      } else {
        scheduleCheck();
      }
    }, remaining);
  };

  const handleActivity = () => {
    const now = Date.now();
    lastActivityAt = now;
    // Avoid rescheduling timer more than once per second during rapid mousemove
    if (now - lastThrottleResetAt >= 1000) {
      lastThrottleResetAt = now;
      scheduleCheck();
    }
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      if (Date.now() - lastActivityAt >= timeoutMs) {
        triggerTimeout();
      } else {
        scheduleCheck();
      }
    }
  };

  const activityEvents: (keyof WindowEventMap)[] = [
    'mousemove',
    'mousedown',
    'click',
    'keydown',
    'touchstart',
    'wheel',
  ];

  activityEvents.forEach((evt) => {
    window.addEventListener(evt, handleActivity, { passive: true });
  });
  document.addEventListener('visibilitychange', handleVisibilityChange);

  scheduleCheck();

  return () => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    activityEvents.forEach((evt) => {
      window.removeEventListener(evt, handleActivity);
    });
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}
