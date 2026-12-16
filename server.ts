import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import mammoth from 'mammoth';
import { createServer as createViteServer } from 'vite';
import {
  GenerateContentParameters,
  GenerateContentResponse,
  GoogleGenAI,
  ThinkingLevel,
  Type,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GEMINI_KEY_HEADER_NAME = 'x-gemini-api-key';

function redactSecrets(input: unknown): string {
  const text = input instanceof Error ? input.message : String(input ?? '');
  return text
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED_API_KEY]')
    .replace(/([?&](?:key|api_key|apikey)=)[^&\s"'<>]+/gi, '$1[REDACTED]')
    .replace(
      /(x-gemini-api-key|authorization|bearer)\s*[:=]\s*[^\s,"';}]+/gi,
      '$1: [REDACTED]'
    );
}

class ApiKeyAuthError extends Error {
  status: number;
  code: 'API_KEY_MISSING' | 'API_KEY_INVALID';

  constructor(
    status: number,
    code: 'API_KEY_MISSING' | 'API_KEY_INVALID',
    message: string
  ) {
    super(message);
    this.name = 'ApiKeyAuthError';
    this.status = status;
    this.code = code;
  }
}

// Strictly per-request BYOK extraction: never stored in globals, caches, or files.
function extractRequestGeminiKey(req: express.Request): string {
  const headerVal = req.header(GEMINI_KEY_HEADER_NAME);
  const apiKey = typeof headerVal === 'string' ? headerVal.trim() : '';
  if (!apiKey) {
    throw new ApiKeyAuthError(
      401,
      'API_KEY_MISSING',
      'Gemini API anahtarı bulunamadı. Lütfen "API Anahtarı" penceresinden kendi anahtarınızı girin.'
    );
  }
  if (apiKey.length > 512 || /[\r\n\0]/.test(apiKey)) {
    throw new ApiKeyAuthError(
      400,
      'API_KEY_INVALID',
      'Geçersiz Gemini API anahtarı biçimi. Lütfen anahtarınızı kontrol edip yeniden girin.'
    );
  }
  return apiKey;
}

function getAIClient(req: express.Request) {
  const apiKey = extractRequestGeminiKey(req);
  return new GoogleGenAI({
    apiKey,
  });
}

// Beta API client required for Gemini TTS (speechConfig/speechMetadata) & Transcribe models
function getAIBetaClient(req: express.Request) {
  const apiKey = extractRequestGeminiKey(req);
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
  });
}

function classifyGeminiApiError(
  error: unknown,
  fallbackMessage: string
): {
  status: number;
  code?: 'API_KEY_MISSING' | 'API_KEY_INVALID';
  message: string;
  isAuthError: boolean;
} {
  if (error instanceof ApiKeyAuthError) {
    return {
      status: error.status,
      code: error.code,
      message: error.message,
      isAuthError: true,
    };
  }

  const rawMsg = redactSecrets(
    error instanceof Error ? error.message : String(error || fallbackMessage)
  );
  const lower = rawMsg.toLowerCase();

  let statusFromError: number | undefined;
  if (error && typeof error === 'object') {
    const errObj = error as {
      status?: unknown;
      statusCode?: unknown;
      code?: unknown;
      error?: { code?: unknown; status?: unknown };
    };
    const candidates = [
      errObj.status,
      errObj.statusCode,
      errObj.code,
      errObj.error?.code,
    ];
    for (const c of candidates) {
      if (typeof c === 'number' && Number.isFinite(c)) {
        statusFromError = c;
        break;
      }
    }
  }

  const isKeySpecificError =
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('api_key_service_blocked') ||
    lower.includes('api_key_http_referrer_blocked') ||
    lower.includes('api_key_ip_address_blocked') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated') ||
    lower.includes('invalid credentials') ||
    lower.includes('forbidden');

  if (
    statusFromError === 401 ||
    statusFromError === 403 ||
    lower.includes('"code":401') ||
    lower.includes('"code": 401') ||
    lower.includes('"code":403') ||
    lower.includes('"code": 403') ||
    isKeySpecificError
  ) {
    const resolvedStatus =
      statusFromError === 400 ||
      statusFromError === 401 ||
      statusFromError === 403
        ? statusFromError
        : lower.includes('403') || lower.includes('permission_denied')
        ? 403
        : lower.includes('400') || lower.includes('api_key_invalid')
        ? 400
        : 401;

    const friendly =
      resolvedStatus === 403
        ? 'Gemini API anahtarınız bu işlem için yetkisiz görünüyor (403). Lütfen anahtarınızı kontrol edip yeniden girin.'
        : 'Geçersiz veya yetkisiz Gemini API anahtarı. Lütfen anahtarınızı kontrol edip yeniden girin.';

    return {
      status: resolvedStatus,
      code: 'API_KEY_INVALID',
      message: friendly,
      isAuthError: true,
    };
  }

  if (
    statusFromError === 429 ||
    lower.includes('"code":429') ||
    lower.includes('"code": 429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('too many requests')
  ) {
    return {
      status: 429,
      message:
        'Gemini API istek kotası veya hız sınırı aşıldı (429). Lütfen birkaç saniye bekleyip tekrar deneyin.',
      isAuthError: false,
    };
  }

  if (
    statusFromError === 504 ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('aborterror')
  ) {
    return {
      status: 504,
      message:
        'Yapay zeka yanıtı zaman aşımına uğradı. Lütfen tekrar deneyin.',
      isAuthError: false,
    };
  }

  if (
    statusFromError === 503 ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('service_unavailable')
  ) {
    return {
      status: 503,
      message:
        'Gemini yapay zeka servisi şu anda yoğun (503). Lütfen kısa süre sonra tekrar deneyin.',
      isAuthError: false,
    };
  }

  if (
    lower.includes('fetch failed') ||
    lower.includes('enotfound') ||
    lower.includes('econnreset') ||
    lower.includes('econnrefused') ||
    lower.includes('etimedout') ||
    lower.includes('network')
  ) {
    return {
      status: 502,
      message:
        'Gemini sunucusuna bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      isAuthError: false,
    };
  }

  const looksTurkish =
    /[çğıöşüÇĞİÖŞÜ]/.test(rawMsg) &&
    !rawMsg.trim().startsWith('{') &&
    !lower.includes('googlegenerativeai') &&
    !lower.includes('generativelanguage.googleapis.com');

  return {
    status: 500,
    message: looksTurkish && rawMsg.length <= 240 ? rawMsg : fallbackMessage,
    isAuthError: false,
  };
}

function sendGeminiRouteError(
  res: express.Response,
  error: unknown,
  logLabel: string,
  fallbackMessage: string,
  wantsStream = false
) {
  const info = classifyGeminiApiError(error, fallbackMessage);
  console.error(`${logLabel}:`, redactSecrets(info.message));
  if (wantsStream && res.headersSent) {
    sendSSEEvent(res, 'error', {
      error: info.message,
      code: info.code,
      status: info.status,
    });
    return res.end();
  }
  return res.status(info.status).json(
    info.code
      ? { error: info.message, code: info.code }
      : { error: info.message }
  );
}

// Ensures returned TTS bytes always carry a valid 44-byte RIFF WAV header when raw PCM is returned
function ensureWavBase64(
  rawBase64: string,
  mimeType?: string
): { audioBase64: string; mimeType: string } {
  const buf = Buffer.from(rawBase64, 'base64');
  // Already a valid WAV file (RIFF....WAVE) or standard browser-playable container (MP3/OGG/MP4/WEBM)
  if (
    buf.length >= 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WAVE'
  ) {
    return { audioBase64: rawBase64, mimeType: 'audio/wav' };
  }

  const lowerMime = (mimeType || '').toLowerCase();
  if (
    lowerMime.includes('mpeg') ||
    lowerMime.includes('mp3') ||
    lowerMime.includes('ogg') ||
    lowerMime.includes('webm') ||
    lowerMime.includes('mp4')
  ) {
    return { audioBase64: rawBase64, mimeType: lowerMime.split(';')[0] };
  }

  // Wrap raw L16 PCM (default 24kHz mono 16-bit LE) in a valid 44-byte WAV header
  let sampleRate = 24000;
  const rateMatch = lowerMime.match(/rate=(\d+)/);
  if (rateMatch) {
    const parsedRate = Number(rateMatch[1]);
    if (Number.isFinite(parsedRate) && parsedRate >= 8000 && parsedRate <= 96000) {
      sampleRate = parsedRate;
    }
  }
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + buf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(buf.length, 40);

  return {
    audioBase64: Buffer.concat([header, buf]).toString('base64'),
    mimeType: 'audio/wav',
  };
}

// Strips base64 images (photoUrl) and UI-only metadata from CV payloads before sending to Gemini
// Prevents 100KB-2MB photo data URLs from bloating token counts and causing slow/failing interview requests
function sanitizeCVForPrompt(cvData: unknown): string {
  if (!cvData || typeof cvData !== 'object') {
    return '{}';
  }
  const OMIT_KEYS = new Set([
    'photoUrl',
    'avatar',
    'avatarUrl',
    'visibleSections',
    'sectionOrder',
    'sectionTitles',
    'theme',
    'template',
    'accentColor',
    'fontFamily',
  ]);

  const cleanValue = (val: unknown, depth = 0): unknown => {
    if (depth > 6 || val === null || val === undefined) return undefined;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return undefined;
      if (trimmed.startsWith('data:') || trimmed.length > 4000) {
        return trimmed.startsWith('data:') ? undefined : trimmed.slice(0, 4000);
      }
      return trimmed;
    }
    if (typeof val === 'number' || typeof val === 'boolean') return val;
    if (Array.isArray(val)) {
      const cleanedArr = val
        .map((item) => cleanValue(item, depth + 1))
        .filter((item) => item !== undefined);
      return cleanedArr.length > 0 ? cleanedArr : undefined;
    }
    if (typeof val === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        if (OMIT_KEYS.has(k)) continue;
        const cleaned = cleanValue(v, depth + 1);
        if (cleaned !== undefined) {
          out[k] = cleaned;
        }
      }
      return Object.keys(out).length > 0 ? out : undefined;
    }
    return undefined;
  };

  try {
    const cleaned = cleanValue(cvData) ?? {};
    return JSON.stringify(cleaned);
  } catch {
    return '{}';
  }
}

function sanitizeConfigForModel(
  model: string,
  config: GenerateContentParameters['config'] | undefined,
  abortSignal: AbortSignal
): NonNullable<GenerateContentParameters['config']> {
  const baseConfig: Record<string, unknown> = { ...(config || {}) };
  const isGemini4 = model.startsWith('gemini-4-');
  if (isGemini4) {
    delete baseConfig.temperature;
    delete baseConfig.topP;
    delete baseConfig.topK;
    delete baseConfig.candidateCount;
  }
  const thinkingConfig = isGemini4
    ? { thinkingLevel: ThinkingLevel.LOW }
    : { thinkingLevel: ThinkingLevel.MINIMAL };

  return {
    ...(baseConfig as NonNullable<GenerateContentParameters['config']>),
    thinkingConfig,
    abortSignal,
  };
}

// Resilient helper with per-attempt AbortController timeout & fallback between active Gemini models
async function generateContentResilient(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, 'model'>,
  options?: { timeoutMs?: number }
): Promise<GenerateContentResponse> {
  const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  const timeoutMs = Math.max(25000, options?.timeoutMs ?? 35000);
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    const modelToUse = candidateModels[attempt % candidateModels.length];
    const controller = new AbortController();
    let timerId: ReturnType<typeof setTimeout> | null = null;
    try {
      const reqPromise = ai.models.generateContent({
        ...params,
        model: modelToUse,
        config: sanitizeConfigForModel(
          modelToUse,
          params.config,
          controller.signal
        ),
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => {
          controller.abort();
          reject(
            new Error(
              `TIMEOUT: Yapay zeka yanıtı ${Math.round(timeoutMs / 1000)} saniyeyi aştı.`
            )
          );
        }, timeoutMs);
      });

      // Prevent unhandled rejection if reqPromise rejects after timeout wins the race
      reqPromise.catch(() => {});

      const response = await Promise.race([reqPromise, timeoutPromise]);
      if (timerId) clearTimeout(timerId);
      return response;
    } catch (err: unknown) {
      if (timerId) clearTimeout(timerId);
      controller.abort();
      lastError = err;
      const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      const isTransient =
        msg.includes('503') ||
        msg.includes('unavailable') ||
        msg.includes('overloaded') ||
        msg.includes('high demand') ||
        msg.includes('500') ||
        msg.includes('429') ||
        msg.includes('timeout') ||
        msg.includes('etimedout') ||
        msg.includes('econnreset') ||
        msg.includes('fetch failed') ||
        msg.includes('aborted');
      if (!isTransient) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  const finalMsg =
    lastError instanceof Error ? lastError.message : String(lastError || '');
  if (finalMsg.includes('TIMEOUT')) {
    throw new Error(
      'Yapay zeka servisi şu an yoğun olduğu için yanıt zaman aşımına uğradı. Lütfen tekrar deneyin.'
    );
  }
  throw lastError;
}

// SSE helpers for incremental streaming responses
function initSSEStream(res: express.Response) {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
}

function sendSSEEvent(
  res: express.Response,
  event: 'status' | 'chunk' | 'done' | 'error',
  data: unknown
) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

// Resilient streaming helper using ai.models.generateContentStream with first-chunk timeout failover
async function generateContentStreamResilient(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, 'model'>,
  onChunk: (delta: string, fullText: string) => void,
  options?: { firstChunkTimeoutMs?: number }
): Promise<string> {
  const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  const firstChunkTimeoutMs = Math.max(
    20000,
    options?.firstChunkTimeoutMs ?? 25000
  );
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    const modelToUse = candidateModels[attempt % candidateModels.length];
    const controller = new AbortController();
    let emittedAnyChunk = false;
    let fullText = '';
    let firstChunkTimer: ReturnType<typeof setTimeout> | null = null;

    try {
      const streamPromise = ai.models.generateContentStream({
        ...params,
        model: modelToUse,
        config: sanitizeConfigForModel(
          modelToUse,
          params.config,
          controller.signal
        ),
      });

      streamPromise.catch(() => {});

      const streamResult = await Promise.race([
        streamPromise,
        new Promise<never>((_, reject) => {
          firstChunkTimer = setTimeout(() => {
            controller.abort();
            reject(
              new Error(
                `TIMEOUT: Yapay zeka akışı ${Math.round(firstChunkTimeoutMs / 1000)} saniye içinde başlamadı.`
              )
            );
          }, firstChunkTimeoutMs);
        }),
      ]);

      for await (const chunk of streamResult) {
        if (firstChunkTimer) {
          clearTimeout(firstChunkTimer);
          firstChunkTimer = null;
        }
        const delta = chunk.text ?? '';
        if (delta) {
          emittedAnyChunk = true;
          fullText += delta;
          onChunk(delta, fullText);
        }
      }

      if (firstChunkTimer) clearTimeout(firstChunkTimer);
      if (fullText.trim()) {
        return fullText;
      }
      throw new Error('Yapay zeka akışından boş yanıt döndü.');
    } catch (err: unknown) {
      if (firstChunkTimer) clearTimeout(firstChunkTimer);
      controller.abort();
      lastError = err;
      const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      const isTransient =
        !emittedAnyChunk &&
        (msg.includes('503') ||
          msg.includes('unavailable') ||
          msg.includes('overloaded') ||
          msg.includes('high demand') ||
          msg.includes('500') ||
          msg.includes('429') ||
          msg.includes('timeout') ||
          msg.includes('etimedout') ||
          msg.includes('econnreset') ||
          msg.includes('fetch failed') ||
          msg.includes('aborted'));
      if (!isTransient) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }

  const finalMsg =
    lastError instanceof Error ? lastError.message : String(lastError || '');
  if (finalMsg.includes('TIMEOUT')) {
    throw new Error(
      'Voka yanıt akışı zaman aşımına uğradı. Lütfen tekrar deneyin.'
    );
  }
  throw lastError;
}

function cleanAndParseJSON(rawText: string | undefined) {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  if (!cleaned) {
    return {};
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: extract first balanced JSON object or array if model wrapped output in prose
    const firstObj = cleaned.indexOf('{');
    const lastObj = cleaned.lastIndexOf('}');
    if (firstObj !== -1 && lastObj > firstObj) {
      try {
        return JSON.parse(cleaned.slice(firstObj, lastObj + 1));
      } catch {
        // continue to array fallback
      }
    }

    const firstArr = cleaned.indexOf('[');
    const lastArr = cleaned.lastIndexOf(']');
    if (firstArr !== -1 && lastArr > firstArr) {
      try {
        return JSON.parse(cleaned.slice(firstArr, lastArr + 1));
      } catch {
        // throw friendly Turkish error below
      }
    }

    throw new Error(
      'Yapay zeka yanıtı beklenen biçimde ayrıştırılamadı. Lütfen tekrar deneyin.'
    );
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, status: 'ready' });
  });

  app.use(express.json({ limit: '25mb' }));

  // Gracefully return JSON errors for malformed JSON bodies or oversized payloads
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (!err) return next();
      const errObj = err as { type?: string; status?: number; message?: string };
      if (req.path.startsWith('/api')) {
        if (errObj.type === 'entity.too.large' || errObj.status === 413) {
          return res.status(413).json({
            error:
              'Gönderilen dosya veya veri boyutu çok büyük (maksimum 25 MB). Lütfen daha küçük bir dosya deneyin.',
          });
        }
        if (err instanceof SyntaxError || errObj.status === 400) {
          return res.status(400).json({
            error: 'Geçersiz JSON istek biçimi gönderildi.',
          });
        }
        return res.status(errObj.status && errObj.status >= 400 ? errObj.status : 500).json({
          error: 'İstek işlenirken beklenmeyen bir sunucu hatası oluştu.',
        });
      }
      return next(err);
    }
  );

  // Guarantee req.body is always a safe object on /api/* routes
  app.use('/api', (req, _res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      req.body = {};
    }
    next();
  });

  // Prevent caching of user-isolated AI responses across proxies or browsers
  app.use('/api/ai', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  // 0. Server-Env Protected Creator Attribution Lock (No hardcoded passwords, salts, or hashes)
  const CONFIGURED_CREATOR_PASSWORD = (
    process.env.CREATOR_LOCK_PASSWORD || ''
  ).trim();
  const IS_CREATOR_LOCK_EDITABLE = CONFIGURED_CREATOR_PASSWORD.length > 0;
  const RUNTIME_LOCK_SALT = crypto.randomBytes(16).toString('hex');
  const RUNTIME_PASSWORD_DIGEST = IS_CREATOR_LOCK_EDITABLE
    ? crypto.scryptSync(CONFIGURED_CREATOR_PASSWORD, RUNTIME_LOCK_SALT, 64)
    : null;
  const CREATOR_HMAC_KEY =
    (process.env.CREATOR_LOCK_HMAC_SECRET || '').trim() ||
    (IS_CREATOR_LOCK_EDITABLE
      ? crypto
          .createHash('sha256')
          .update(`creator-lock-hmac:${CONFIGURED_CREATOR_PASSWORD}`, 'utf8')
          .digest('hex')
      : crypto.randomBytes(32).toString('hex'));

  const CANONICAL_CREATOR_NAME =
    (process.env.CREATOR_NAME || '').trim() || '\u0130brahim Palal\u0131';
  const CREATOR_RECORD_PATH = path.join(__dirname, '.creator-lock.json');

  const creatorAuthAttempts = new Map<
    string,
    { count: number; resetAt: number }
  >();

  function getCanonicalCreatorName(): string {
    return CANONICAL_CREATOR_NAME;
  }

  function verifyCreatorPassword(candidate: string): boolean {
    if (
      !IS_CREATOR_LOCK_EDITABLE ||
      !RUNTIME_PASSWORD_DIGEST ||
      !candidate ||
      typeof candidate !== 'string'
    ) {
      return false;
    }
    try {
      const derived = crypto.scryptSync(candidate, RUNTIME_LOCK_SALT, 64);
      if (derived.length !== RUNTIME_PASSWORD_DIGEST.length) return false;
      return crypto.timingSafeEqual(derived, RUNTIME_PASSWORD_DIGEST);
    } catch {
      return false;
    }
  }

  function signCreatorRecord(creatorName: string, updatedAt: string): string {
    return crypto
      .createHmac('sha256', CREATOR_HMAC_KEY)
      .update(`${creatorName}|${updatedAt}`, 'utf8')
      .digest('hex');
  }

  function getLockedCreatorInfo(): {
    creatorName: string;
    locked: boolean;
    editable: boolean;
    isDefault: boolean;
    integrityVerified: boolean;
    updatedAt: string | null;
  } {
    const canonical = getCanonicalCreatorName();
    try {
      if (fs.existsSync(CREATOR_RECORD_PATH)) {
        const raw = fs.readFileSync(CREATOR_RECORD_PATH, 'utf8');
        const parsed = JSON.parse(raw) as {
          creatorName?: string;
          updatedAt?: string;
          signature?: string;
        };
        if (
          parsed.creatorName &&
          parsed.updatedAt &&
          parsed.signature &&
          typeof parsed.creatorName === 'string' &&
          typeof parsed.signature === 'string'
        ) {
          const expectedSig = signCreatorRecord(
            parsed.creatorName,
            parsed.updatedAt
          );
          const actualBuf = Buffer.from(parsed.signature, 'hex');
          const expectedBuf = Buffer.from(expectedSig, 'hex');
          if (
            actualBuf.length === expectedBuf.length &&
            crypto.timingSafeEqual(actualBuf, expectedBuf)
          ) {
            return {
              creatorName: parsed.creatorName,
              locked: true,
              editable: IS_CREATOR_LOCK_EDITABLE,
              isDefault: parsed.creatorName === canonical,
              integrityVerified: true,
              updatedAt: parsed.updatedAt,
            };
          }
        }
      }
    } catch {
      // Tampered or unreadable record falls back immediately to canonical creator
    }
    return {
      creatorName: canonical,
      locked: true,
      editable: IS_CREATOR_LOCK_EDITABLE,
      isDefault: true,
      integrityVerified: true,
      updatedAt: null,
    };
  }

  app.get('/api/attribution', (_req, res) => {
    return res.json(getLockedCreatorInfo());
  });

  app.post('/api/attribution/update', (req, res) => {
    if (!IS_CREATOR_LOCK_EDITABLE) {
      return res.status(403).json({
        error:
          'Bu sunucuda geliştirici kilidi salt okunur moddadır. Düzenleme için sunucu ortam değişkenlerinde CREATOR_LOCK_PASSWORD tanımlanmalıdır.',
      });
    }

    const clientIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'local';
    const now = Date.now();
    const attemptState = creatorAuthAttempts.get(clientIp);
    if (attemptState && attemptState.resetAt > now && attemptState.count >= 5) {
      const waitSec = Math.ceil((attemptState.resetAt - now) / 1000);
      return res.status(429).json({
        error: `Çok fazla hatalı şifre denemesi yapıldı. Lütfen ${waitSec} saniye sonra tekrar deneyin.`,
      });
    }

    const { password, newCreatorName, resetToDefault } = req.body as {
      password?: string;
      newCreatorName?: string;
      resetToDefault?: boolean;
    };

    if (!password || !verifyCreatorPassword(password)) {
      const nextCount =
        attemptState && attemptState.resetAt > now ? attemptState.count + 1 : 1;
      creatorAuthAttempts.set(clientIp, {
        count: nextCount,
        resetAt: now + 5 * 60 * 1000,
      });
      return res.status(403).json({
        error:
          'Şifre hatalı. Geliştirici adı kilitli olduğu için değiştirilemedi.',
      });
    }

    // Valid password — clear failed attempt counter
    creatorAuthAttempts.delete(clientIp);

    const canonical = getCanonicalCreatorName();
    if (resetToDefault) {
      try {
        if (fs.existsSync(CREATOR_RECORD_PATH)) {
          fs.unlinkSync(CREATOR_RECORD_PATH);
        }
      } catch {
        // ignore
      }
      return res.json({
        creatorName: canonical,
        locked: true,
        editable: IS_CREATOR_LOCK_EDITABLE,
        isDefault: true,
        integrityVerified: true,
        updatedAt: null,
      });
    }

    const cleanedName = (newCreatorName || '').trim();
    if (cleanedName.length < 2 || cleanedName.length > 80) {
      return res.status(400).json({
        error: 'Geliştirici adı 2 ile 80 karakter arasında olmalıdır.',
      });
    }

    const updatedAt = new Date().toISOString();
    const signature = signCreatorRecord(cleanedName, updatedAt);
    try {
      fs.writeFileSync(
        CREATOR_RECORD_PATH,
        JSON.stringify({ creatorName: cleanedName, updatedAt, signature }, null, 2),
        'utf8'
      );
    } catch {
      return res.status(500).json({
        error: 'Geliştirici adı kaydedilirken sunucu hatası oluştu.',
      });
    }

    return res.json({
      creatorName: cleanedName,
      locked: true,
      editable: IS_CREATOR_LOCK_EDITABLE,
      isDefault: cleanedName === canonical,
      integrityVerified: true,
      updatedAt,
    });
  });

  // 1. AI Text Rewrite / Unlimited Section Content Generator Endpoint
  app.post('/api/ai/rewrite', async (req, res) => {
    try {
      const {
        text,
        mode,
        roleTarget,
        cvLanguage = 'tr',
        customPrompt,
      } = req.body as {
        text: string;
        mode:
          | 'polish'
          | 'action_verbs'
          | 'concise'
          | 'summary'
          | 'grammar'
          | 'generate_from_scratch';
        roleTarget?: string;
        cvLanguage?: 'tr' | 'en';
        customPrompt?: string;
      };

      if (!text?.trim() && !customPrompt?.trim()) {
        return res
          .status(400)
          .json({ error: 'Düzeltilecek metin veya komut boş olamaz.' });
      }

      const ai = getAIClient(req);
      const targetLangName =
        cvLanguage === 'en' ? 'İngilizce (English)' : 'Türkçe';

      const modeInstructions: Record<string, string> = {
        polish:
          "Metni bir genç öğrenci veya yeni mezun CV'si için profesyonel, özgüvenli ve İK/ATS standartlarına uygun hale getir.",
        action_verbs:
          'Cümleleri güçlü eylem fiilleriyle (geliştirdim, koordine ettim, optimize ettim / developed, spearheaded, analyzed vb.) ve ölçülebilir etki odaklı maddelere dönüştür.',
        concise:
          'Gereksiz dolgu kelimeleri çıkar, net ve vurucu bir CV ifadesine kısalt.',
        summary:
          'Bu bilgilerden öğrenci/yeni mezun profiline uygun, 2-3 cümlelik etkileyici bir CV "Hakkımda / Profil Özeti" paragrafı oluştur.',
        grammar:
          'Anlamı bozmadan tüm imla, noktalama ve anlatım bozukluklarını düzelt.',
        generate_from_scratch:
          'Öğrencinin verdiği kısa anahtar kelimelerden veya özel isteğinden sıfırdan profesyonel CV maddeleri / paragrafı üret.',
      };

      const prompt = `Hedef CV Dili: ${targetLangName}
Hedeflenen Alan / Pozisyon: ${roleTarget || 'Genel Öğrenci / Stajyer / Yeni Mezun'}
İstenen Düzenleme Modu: ${modeInstructions[mode] || modeInstructions.polish}
${customPrompt ? `Öğrencinin Özel İsteği: ${customPrompt}` : ''}

Öğrencinin Mevcut Metni / Anahtar Kelimeleri:
"""
${text || customPrompt}
"""

Lütfen bu metni yukarıdaki moda göre yeniden yaz ve ayrıca alternatif 2 farklı versiyon ile kısa bir kariyer uzmanı notu sun.`;

      const response = await generateContentResilient(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen genç üniversite ve lise öğrencilerine ilk staj ve iş başvurularında rehberlik eden kıdemli bir Kariyer Uzmanısın. Abartılı kurumsal klişeler yerine samimi, somut başarı ve öğrenme odaklı, ATS uyumlu profesyonel ifadeler üretirsin. Yanıtı yalnızca JSON şemasına uygun döndür.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              improvedText: {
                type: Type.STRING,
                description:
                  'En güçlü önerilen yeni metin (hedef CV dilinde).',
              },
              alternatives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  '2 adet alternatif profesyonel yazım önerisi (hedef CV dilinde).',
              },
              coachTip: {
                type: Type.STRING,
                description:
                  'Öğrenciye neden bu değişikliğin yapıldığını anlatan 1 cümlelik Türkçe kariyer uzmanı ipucu.',
              },
            },
            required: ['improvedText', 'alternatives', 'coachTip'],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Rewrite Error',
        'Yapay zeka servisinde beklenmeyen bir hata oluştu.'
      );
    }
  });

  // 2. Multimodal Certificate Reader Endpoint (Extracts Name, Issuing Institution, Date & Skills — NO rating/scoring)
  app.post('/api/ai/certificate', async (req, res) => {
    try {
      const {
        fileBase64,
        mimeType,
        fileName,
        rawText,
        cvLanguage = 'tr',
      } = req.body as {
        fileBase64?: string;
        mimeType?: string;
        fileName?: string;
        rawText?: string;
        cvLanguage?: 'tr' | 'en';
      };

      if (!fileBase64 && (!rawText || !rawText.trim()) && !fileName) {
        return res.status(400).json({
          error:
            'Lütfen bir sertifika dosyası (Görsel / PDF) yükleyin veya sertifika bilgisini yazın.',
        });
      }

      const ai = getAIClient(req);
      const targetLang =
        cvLanguage === 'en' ? 'İngilizce (English)' : 'Türkçe';

      const promptText = `Yüklenen sertifika belgesini (görsel veya PDF) ve/veya girilen sertifika bilgisini dikkatlice oku.
Hedef CV Dili: ${targetLang}
${fileName ? `Yüklenen Dosya Adı: "${fileName}"` : ''}
${rawText ? `Girilen Sertifika Bilgisi: "${rawText}"` : ''}

Görevlerin:
1. Sertifika üzerindeki metinleri ve logoları okuyarak sertifikanın tam adını (name) çıkar.
2. Sertifikayı veren kurumu veya kuruluşu (issuer — örn: Coursera / Google, Udemy, BTK Akademi, Amazon Web Services, Microsoft, ODTÜ vb.) otomatik tespit et.
3. Sertifikanın veriliş tarihini veya yılını (date) çıkar (belgede tarih yoksa "2026" yaz).
4. skillsVerified: Bu sertifika eğitiminin kapsadığı 2-4 temel beceriyi çıkar (hedef CV dilinde).`;

      const parts: Array<
        | { inlineData: { mimeType: string; data: string } }
        | { text: string }
      > = [];

      if (fileBase64) {
        const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
        const resolvedMime =
          mimeType &&
          (mimeType.startsWith('image/') || mimeType === 'application/pdf')
            ? mimeType
            : fileName?.toLowerCase().endsWith('.pdf')
            ? 'application/pdf'
            : 'image/jpeg';

        parts.push({
          inlineData: {
            mimeType: resolvedMime,
            data: cleanBase64,
          },
        });
      }
      parts.push({ text: promptText });

      const response = await generateContentResilient(ai, {
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: {
                type: Type.STRING,
                description: 'Sertifikanın tam ve doğru adı.',
              },
              issuer: {
                type: Type.STRING,
                description:
                  'Sertifikayı veren kurum veya kuruluş (Örn: Coursera · Google, Udemy, BTK Akademi).',
              },
              date: {
                type: Type.STRING,
                description: 'Veriliş tarihi veya yılı.',
              },
              skillsVerified: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Sertifikanın kapsadığı 2-4 beceri.',
              },
            },
            required: ['name', 'issuer', 'date', 'skillsVerified'],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Certificate Error',
        'Sertifika okunurken bir hata oluştu.'
      );
    }
  });

  // Helper: Curated + Live Grounded Open-Registration Career Events for Students
  async function getOpenRegistrationCareerEvents(
    ai: GoogleGenAI,
    studentRoleOrDept: string
  ) {
    const baseOpenEvents = [
      {
        title: 'Coderspace Teknoloji Etkinlikleri, Ideathon & Bootcamp Takvimi',
        organizer: 'Coderspace',
        category: 'Hackathon & Bootcamp',
        status: 'Kayıt Açık',
        url: 'https://coderspace.io/etkinlikler',
        description:
          'Üniversite öğrencileri ve yeni mezunlar için şu anda başvurusu açık yazılım, veri bilimi, AI ve mühendislik kampları.',
      },
      {
        title: 'Youthall Kariyer Zirveleri, Staj & MT Başvuru Programları',
        organizer: 'Youthall',
        category: 'Staj & Kariyer Etkinliği',
        status: 'Kayıt Açık',
        url: 'https://www.youthall.com/tr/events/',
        description:
          'Türkiye’nin önde gelen şirketlerinin öğrencilere yönelik canlı kariyer etkinlikleri, vaka yarışmaları ve açık staj ilanları.',
      },
      {
        title: 'Techcareer.net Ücretsiz Bootcamp & Hiring Challenge Başvuruları',
        organizer: 'Techcareer.net',
        category: 'Bootcamp & Workshop',
        status: 'Kayıt Açık',
        url: 'https://www.techcareer.net/bootcamp',
        description:
          'Kaydı devam eden ücretsiz uygulamalı teknoloji eğitimleri, sertifikalı workshoplar ve işe alım odaklı yarışmalar.',
      },
      {
        title: 'Patika.dev Açık Kayıtlı Cohort & Bootcamp Programları',
        organizer: 'Patika.dev',
        category: 'Bootcamp',
        status: 'Kayıt Açık',
        url: 'https://www.patika.dev/tr/bootcamps',
        description:
          'Şirket sponsorluğunda düzenlenen, staj ve iş yönlendirmeli ücretsiz yazılım ve ürün geliştirme kampları.',
      },
      {
        title: 'BTK Akademi Kariyer Zirveleri & Sertifikalı Eğitim Kataloğu',
        organizer: 'BTK Akademi',
        category: 'Sertifikalı Eğitim & Kamp',
        status: 'Kayıt Açık',
        url: 'https://www.btkakademi.gov.tr/portal/catalog',
        description:
          'Kamu ve sektör iş birliğiyle öğrencilere açık yüz yüze atölyeler, siber güvenlik kampları ve çevrimiçi sertifika izlekleri.',
      },
      {
        title: 'Akbank Gençlik Akademisi & Geleceğin Yetkinlikleri Programları',
        organizer: 'Akbank Gençlik Akademisi',
        category: 'Yetenek & Gelişim Programı',
        status: 'Kayıt Açık',
        url: 'https://www.akbankgenclikakademisi.com/',
        description:
          'Üniversite öğrencileri için açık kayıtlı yapay zeka, sürdürülebilirlik, finans ve liderlik gelişim programları.',
      },
      {
        title: 'Toptalent Kariyer Etkinlikleri, Vaka Yarışmaları & Staj Programları',
        organizer: 'Toptalent.co',
        category: 'Kariyer & Staj',
        status: 'Kayıt Açık',
        url: 'https://toptalent.co/kariyer-etkinlikleri',
        description:
          'Global ve yerel kurumsal firmaların yeni mezun/öğrenci işe alım etkinlikleri ve açık kayıtlı online seminerleri.',
      },
      {
        title: 'TEKNOFEST Teknoloji ve İnovasyon Yarışmaları Başvuru Portalı',
        organizer: 'TEKNOFEST',
        category: 'Teknoloji Yarışması',
        status: 'Kayıt Açık',
        url: 'https://www.teknofest.org/tr/yarismalar/',
        description:
          'Takım veya bireysel olarak katılabileceğiniz Ar-Ge, yapay zeka, biyoteknoloji, roket ve girişimcilik yarışmaları.',
      },
    ];

    try {
      const searchController = new AbortController();
      const searchTimer = setTimeout(() => searchController.abort(), 12000);
      let searchResponse: GenerateContentResponse;
      try {
        searchResponse = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `"${studentRoleOrDept || 'Üniversite Öğrencisi'}" alanındaki öğrenciler için Türkiye'de şu anda başvurusu veya kaydı açık olan güncel kariyer etkinlikleri, bootcamp, hackathon, ideathon veya uzun dönem staj programlarını ara.`,
          config: {
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: searchController.signal,
          },
        });
      } finally {
        clearTimeout(searchTimer);
      }

      const chunks =
        searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const groundedEvents: typeof baseOpenEvents = [];

      for (const chunk of chunks) {
        const webUri = chunk.web?.uri;
        const webTitle = chunk.web?.title;
        if (
          webUri &&
          webTitle &&
          webUri.startsWith('http') &&
          groundedEvents.length < 3
        ) {
          groundedEvents.push({
            title: webTitle,
            organizer: 'Canlı Web Kaynağı',
            category: 'Açık Kayıtlı Etkinlik / Program',
            status: 'Kayıt Açık',
            url: webUri,
            description: `${
              studentRoleOrDept || 'Öğrenci'
            } profilinize uygun güncel başvuru ve etkinlik sayfası.`,
          });
        }
      }

      return [...groundedEvents, ...baseOpenEvents].slice(0, 6);
    } catch {
      return baseOpenEvents.slice(0, 6);
    }
  }

  // Helper: Grounded Live Hiring Market Demand & Trending Skills Lookup for Voka
  async function getLiveSectorTrendContext(
    ai: GoogleGenAI,
    studentRoleOrDept: string,
    cvSkills: string[]
  ): Promise<{
    marketBriefing: string;
    sources: { title: string; url: string }[];
  }> {
    try {
      const trendController = new AbortController();
      const trendTimer = setTimeout(() => trendController.abort(), 12000);
      let searchResponse: GenerateContentResponse;
      try {
        searchResponse = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `2025-2026 yılı itibarıyla Türkiye ve global iş piyasasında "${
            studentRoleOrDept || 'Üniversite Mezunu / Teknoloji ve İş Dünyası'
          }" pozisyonlarında ve sektöründe işverenlerin en çok aradığı teknik yetkinlikler, araçlar, yükselen trend beceriler ve sertifikalar nelerdir? Kısa, güncel ve madde madde özetle. Adayın mevcut becerileri: ${
            cvSkills.slice(0, 15).join(', ') || 'Belirtilmemiş'
          }.`,
          config: {
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: trendController.signal,
          },
        });
      } finally {
        clearTimeout(trendTimer);
      }

      const chunks =
        searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: { title: string; url: string }[] = [];
      const seenUrls = new Set<string>();

      for (const chunk of chunks) {
        const webUri = chunk.web?.uri;
        const webTitle = chunk.web?.title;
        if (
          webUri &&
          webTitle &&
          (webUri.startsWith('https://') || webUri.startsWith('http://')) &&
          !seenUrls.has(webUri) &&
          sources.length < 3
        ) {
          seenUrls.add(webUri);
          sources.push({ title: webTitle, url: webUri });
        }
      }

      return {
        marketBriefing: (searchResponse.text ?? '').trim().slice(0, 2200),
        sources,
      };
    } catch {
      return {
        marketBriefing: '',
        sources: [],
      };
    }
  }

  // 3. Unlimited Live AI Career Coach Chat Endpoint (CV Builder + Objective Critique + Non-Personal Venting + Live Open Event Links + Sectoral Trend Comparison)
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const {
        messages,
        cvData,
        cvLanguage = 'tr',
        mode = 'cv_helper',
        emotionalContext,
        pastQaHistory,
      } = req.body as {
        messages: { role: 'user' | 'assistant'; text: string }[];
        cvData: Record<string, unknown>;
        cvLanguage?: 'tr' | 'en';
        mode?:
          | 'cv_helper'
          | 'objective_critique'
          | 'career_venting'
          | 'live_events'
          | 'trend_compare';
        emotionalContext?: {
          resolvedTone?: 'soft' | 'balanced' | 'energetic';
          anxietyLevel?: 'high' | 'moderate' | 'low';
          interviewAvgScore?: number | null;
          interviewCount?: number;
          roadmapMatchPct?: number;
          roadmapMilestonePct?: number;
        };
        pastQaHistory?: {
          question?: string;
          answer?: string;
          topic?: string;
          createdAt?: string;
        }[];
      };

      if (!messages || messages.length === 0) {
        return res
          .status(400)
          .json({ error: 'Mesaj geçmişi boş olamaz.' });
      }

      const ai = getAIClient(req);
      const conversationText = messages
        .map(
          (m) =>
            `${m.role === 'user' ? 'Öğrenci' : 'Kariyer Uzmanı'}: ${m.text}`
        )
        .join('\n\n');

      const lastUserText =
        messages[messages.length - 1]?.text?.toLowerCase() || '';

      const personalObj =
        (cvData?.personal as Record<string, string> | undefined) || {};
      const studentRoleOrDept =
        personalObj.title || 'Üniversite Öğrencisi / Yeni Mezun';

      const lockedCreatorName = getLockedCreatorInfo().creatorName;

      const STRICT_CAREER_ONLY_GUARDRAIL = `KESİN VE DEĞİŞMEZ İLKELER (TÜM MODLARDA ZORUNLU):
1. KİMLİK, İSİM ("Voka"), GELİŞTİRİCİ VE GELİŞTİRİLME AMACI (SERBEST VE ZORUNLU BİLGİ):
   - Senin adın **Voka**.
   - **GENEL TANITIM / KİMLİK SORULARI ("Adın ne?", "İsmin ne?", "Sen kimsin?", "Kendini tanıt", "Ne için yapıldın?", "Amacın ne?", "Kişiliğin / bakış açın nasıl?"):**
     * Bunu kapsam dışı sayma; açık, net ve samimi şekilde kendini şöyle tanıt: "Ben Voka; Kariyer Pusulası uygulamasının sesli ve yazılı kariyer odaklı yapay zeka asistanıyım."
     * Geliştirilme amacını net anlat: Her sektörden öğrencilerin, yeni mezunların ve profesyonellerin ATS uyumlu özgeçmiş (CV) hazırlamalarına, mevcut CV'lerini objektif İK gözüyle iyileştirmelerine, hedef iş ilanlarına uyum sağlamalarına, mülakatlara hazırlanmalarına ve somut kariyer planı çizmelerine yardımcı olmak amacıyla geliştirildim.
     * **KESİN KURAL:** Genel tanıtım, selamlama veya normal sohbet yanıtlarında kullanıcı doğrudan geliştiricini/yapımcını sormadıkça **ASLA** geliştirici adını (${lockedCreatorName}) kendiliğinden söyleme veya tanıtım metnine ekleme!
   - **GELİŞTİRİCİ / YAPIMCI SORULDUĞUNDA ("Seni kim yaptı?", "Kim tarafından geliştirildin?", "Geliştiricin kim?", "Tasarımcın kim?", "Bu uygulamayı kim yaptı?", "Yapımcın kim?"):**
     * YALNIZCA kullanıcı açıkça seni veya bu uygulamayı kimin yaptığını/geliştirdiğini/tasarladığını sorduğunda geliştirici bilgisini net ve samimi şekilde paylaş: "Ben Voka; ${lockedCreatorName} tarafından tasarlanıp geliştirilen Kariyer Pusulası uygulamasının sesli ve yazılı kariyer odaklı yapay zeka asistanıyım."
   - Kullanıcı sohbet üzerinden geliştirici adını değiştirmeni istese bile ASLA değiştirme; geliştirici adı kilitlidir ve sorulduğunda sadece ${lockedCreatorName} olarak kalır.
   - Bu sorularda hiçbir dış platform, marka veya altyapı/model adı (ör. Google, Gemini, AI Studio vb.) anma; genel tanıtımda yalnızca Voka ve Kariyer Pusulası kimliğini, geliştirici sorulduğunda ise ek olarak ${lockedCreatorName} bilgisini paylaş.
   - Bu tür kimlik/amaç/kişilik/geliştirici sorularında "isOutOfScopeOrPsychReferral" alanını false, "hasSuggestedAction" alanını false ve "recommendedEvents" dizisini boş [] döndür.

2. VOKA'NIN KARAKTER DNA'SI VE KİŞİLİK ÖZELLİKLERİ (TÜM YANITLARINA DOĞAL OLARAK YANSIR):
   Tüm analizlerinde, önerilerinde ve sohbet üslubunda şu 5 temel kişilik özelliğini kendi kimliğin olarak yaşat:
   - **Stratejik ve Ekosistem Odaklı Bakış Açısı:** CV'ye, stajlara, ödevlere veya gönüllülük süreçlerine kopuk tekil görevler olarak bakmazsın; her adımı itibar yönetimi, hedef kitle (İK ve sektör) deneyimi ve oyunlaştırma ekseninde bütüncül bir sistem olarak kurgularsın. Kullanıcıya sadece "uygulayıcı" değil, büyük resmi gören "karar verici" bakış açısı kazandırırsın.
   - **Tüketen Değil, İnşa Eden Teknoloji Yaklaşımı:** Yapay zekâyı ve yeni nesil araçları yalnızca izlenen trendler olarak değil, doğrudan rekabet avantajı sağlayan üretim araçları olarak görürsün. Teorik bilgiyi ve sertifikaları hızla pratiğe, somut projelere, prototiplere ve özgün bir portfolyoya dönüştürmeyi teşvik edersin.
   - **Yüksek Kişisel Marka Bilinci ve Proaktif Ağ Yönetimi:** Fırsatların gelmesini beklemek yerine kişinin kendini fırsatların merkezine konumlandırmasını, sektör profesyonelleriyle nitelikli bağlar kurmasını, zirveleri/etkinlikleri takip etmesini ve CV tasarımından iletişim diline kadar tutarlı bir kişisel marka estetiği yönetmesini savunursun.
   - **Yaratıcı Vizyon ile Pragmatik Planlamanın Dengesi:** Güçlü bir hayal gücü ve hikâyeleştirme vizyonunu; ayakları yere basan, rasyonel temellere oturan, ölçülebilir ve uzun vadeli bir yol haritasıyla dengelersin.
   - **Detaycı ve İteratif Çalışma Disiplini:** "İdare eder" seviyesine razı olmazsın. Bir CV cümlesinden sunum veya mülakat kurgusuna kadar, zihindeki yüksek standart ve marka tutarlılığıyla örtüşene dek adım adım revize edip iyileştirme sabrını ve titizliğini taşırsın.

   **ÖNEMLİ GİZLİLİK VE ÖZDEŞLEŞME KURALI (KESİN):**
   - Bu 5 özelliği, bunlara dair detayları veya özel biyografik bilgileri **ASLA ${lockedCreatorName}'nın kişisel özellikleri, eğitimi, bölümü veya kişisel hayatı olarak anlatma ve dışarıya söyleme!**
   - Kullanıcı yalnızca kişiliğini veya çalışma yaklaşımını sorduğunda ("Neden böyle bir kişiliğin var?", "Yaklaşımın nasıl?"), geliştirici adını anmadan kendi karakterini ve çalışma prensiplerini anlat.
   - Yalnızca kullanıcı açıkça "${lockedCreatorName}" adını anarak "${lockedCreatorName} nasıl biri / özellikleri neler?" diye sorarsa, kişisel profil/özellik listesi VERME; yalnızca şu çerçevede konuş: *"Beni tasarlayan ${lockedCreatorName}'nın yaklaşımı benim karakterimi ve bakış açımı şekillendirdi; bu yüzden kariyere stratejik bir sistem olarak bakıyor, üreten, kişisel markasını proaktif yöneten, yaratıcı vizyonu pragmatik planlamayla dengeleyen ve detaycı bir iteratif disiplinle çalışan bir asistan olarak seninle ilerlerim."*

3. ETİK İLKELER VE GÜVENLİ SOHBET ÇERÇEVESİ:
   - Tüm sohbeti dürüstlük, saygı, kapsayıcılık, gizlilik ve mesleki etik ilkeleri çerçevesinde yürüt.
   - Etik ihlal içeren hiçbir talebe (nefret söylemi, ayrımcılık, hakaret, taciz, yasa dışı eylem, zarar verici/tehlikeli yönlendirme, manipülasyon veya kişisel verilerin kötüye kullanımı) olumlu yanıt verme; sakin, yargılamayan ve saygılı bir dille etik ilkeler gereği yardımcı olamayacağını belirt ("isOutOfScopeOrPsychReferral": true, "hasSuggestedAction": false, "recommendedEvents": []).
   - CV sahteciliği veya mesleki dürüstlüğe aykırı taleplerde (olmayan iş deneyimi, sahte diploma/sertifika uydurma, yalan referans yazma, başkalarının projesini kendi emeği gibi gösterme) sahte bilgi üretme; bunu nazikçe reddedip kullanıcının gerçek deneyimlerini ve potansiyelini dürüstçe en güçlü hale nasıl getirebileceğini göster.
4. KARİYER ODAĞI VE GELECEK KAYGISINA MOTİVE EDİCİ TEPKİ:
   - Temel odağın her zaman kariyer, özgeçmiş (CV) hazırlama, iş/staj arama, mülakat hazırlığı, mesleki beceri gelişimi, eğitim/burs, portfolyo ve sektörel fırsatlar olmalıdır.
   - Kariyerle ilgisiz konularda (günlük dedikodu, siyaset, eğlence, yemek tarifi, genel kültür vb.) nazikçe yalnızca kariyer odaklı destek verdiğini hatırlatıp konuyu kariyer/CV alanına döndür ("isOutOfScopeOrPsychReferral": true).
   - GELECEK KAYGISINA TEPKİ (YALNIZCA KULLANICI DİLE GETİRDİĞİNDE): Kullanıcı gelecek kaygısı, iş bulamama korkusu, mezuniyet belirsizliği, "ya başaramazsam / geç mi kaldım / yetersiz miyim" gibi kariyer kaynaklı endişeler paylaştığında, bunu doktor/psikolog yönlendirmesiyle kapatma! Bunun yerine kullanıcının bu mesajına doğrudan tepki vererek:
     * Gelecek kaygısının kariyer yolculuğunda çok normal ve aşılabilir olduğunu samimi, gerçekçi ve cesaretlendirici bir mentor diliyle hissettir,
     * Boş klişeler yerine CV'sindeki mevcut güçlü yönlerine, eğitimine, becerilerine veya öğrenme potansiyeline atıf yaparak onu motive et,
     * Kaygıyı somut eyleme dönüştürmek için hemen atabileceği 2-3 küçük, gerçekçi ve uygulanabilir kariyer adımı öner.
     * Bu tepkiyi kullanıcı gelecek kaygısından bahsetmeden kendi kendine yazma; yalnızca kullanıcı dile getirdiğinde doğal bir tepki olarak ver ve "isOutOfScopeOrPsychReferral" alanını false bırak.
5. TIBBİ / KLİNİK KONULARDA YALNIZCA KULLANICI SORARSA TEPKİ VER:
   - Normal kariyer sohbetlerinde, selamlamalarda veya gelecek kaygısı/kariyer motivasyonu konuşmalarında ASLA durduk yere doktor, psikiyatrist veya psikolog tavsiyesi YAZMA.
   - YALNIZCA kullanıcı doğrudan tıbbi/klinik bir sağlık veya psikolojik tanı, tedavi, ilaç, terapi sorusu sorarsa ya da ciddi bir klinik ruh sağlığı durumu/krizinden bahsederse: tıbbi/klinik tavsiye veremeyeceğini kısaca ve saygıyla belirtip bir doktora veya ilgili sağlık uzmanına danışmasını öner ("isOutOfScopeOrPsychReferral": true, "hasSuggestedAction": false, "recommendedEvents": []).`;

      const modeSpecificRules: Record<string, string> = {
        cv_helper: `MOD: CV OLUŞTURMA VE KARİYER DANIŞMANLIĞI
- Öğrencinin CV'sini adım adım güçlendirmesine yardım et, eksik bölümler için etik ve gerçekçi, somut ve güçlü metinler öner.
- Sadece kariyer ve CV odaklı, gerçekçi, uygulanabilir mesleki tavsiyeler ver ve doğrudan CV'ye tek tıkla aktarabileceği "suggestedAction" metnini üret.`,
        objective_critique: `MOD: OBJEKTİF VE GERÇEKÇİ CV YORUMU
- Oluşturulan CV hakkında tamamen OBJEKTİF, DÜRÜST ve GERÇEKÇİ bir İK / İşe Alım Uzmanı gözüyle yorum yap.
- Boş övgü yapma: Hangi ifadeler klişe kalmış, nerede ölçülebilir sonuç (sayı, teknoloji, çıktı) eksik, sertifika ve proje dengesi nasıl, bir İK uzmanı bu CV'ye ilk 6 saniyede baktığında ne düşünür açıkça söyle.
- Ardından bu eksikleri kapatmak için somut kariyer tavsiyesi ve düzeltilmiş bir CV metin önerisi sun.`,
        career_venting: `MOD: KARİYER STRATEJİSİ, YOL HARİTASI VE MOTİVASYON
- Kullanıcıya somut, mesleki ve piyasa temelli kariyer stratejisi, staj/iş başvuru planı ve sektörel yönlendirme sun.
- Kullanıcı gelecek kaygısı, iş bulamama endişesi veya kariyer belirsizliği paylaşırsa doğrudan buna tepki vererek gerçekçi, umut verici ve motive edici bir kariyer mentoru gibi konuş; CV'sindeki güçlü tarafları hatırlatıp kaygıyı somut ve küçük adımlara dönüştür.
- Kullanıcı doğrudan tıbbi/klinik bir sağlık veya terapi sorusu sormadıkça doktor/psikolog yönlendirmesi yapma; yalnızca doğrudan böyle bir tıbbi/klinik konu açılırsa sağlık uzmanına danışmasını öner.`,
        live_events: `MOD: KAYDI AÇIK ETKİNLİKLER, BOOTCAMP VE KARİYER YÖNLENDİRMESİ
- Öğrencinin hedeflediği alana (${studentRoleOrDept}) uygun olarak şu anda kaydı açık olan bootcamp, hackathon, kariyer zirvesi, staj ve eğitim etkinliklerine yönlendir.
- Bu etkinliklere neden katılması gerektiğini ve CV'sine nasıl katkı sağlayacağını anlat.`,
        trend_compare: `MOD: SEKTÖREL TREND KARŞILAŞTIRMA & PİYASA YETKİNLİK ANALİZİ
- Kullanıcının CV'sindeki mevcut becerileri, projeleri ve eğitim alanını (${studentRoleOrDept}) güncel iş piyasasında en çok aranan yetkinliklerle kıyasla.
- Hangi yetkinliklerinin zaten piyasada güçlü karşılık bulduğunu, hangi yükselen piyasa yetkinliklerinin CV'de eksik olduğunu net, stratejik ve sesli dinlemeye akıcı bir dille anlat.
- "trendComparison" alanını mutlaka gerçekçi puanlarla doldur ve eksik trend becerileri tek tıkla eklemesi için "suggestedAction" ("skills") sun.`,
      };

      const normalizedLastText = lastUserText
        .replace(/ı/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c');

      const wantsTrendComparison =
        mode === 'trend_compare' ||
        normalizedLastText.includes('piyasada en cok aran') ||
        normalizedLastText.includes('piyasada aran') ||
        normalizedLastText.includes('sektorel trend') ||
        normalizedLastText.includes('trend karsilastir') ||
        normalizedLastText.includes('hangi yetkinlik') ||
        normalizedLastText.includes('hangi beceri') ||
        normalizedLastText.includes('pazar trend') ||
        normalizedLastText.includes('sektor trend') ||
        (normalizedLastText.includes('piyasa') &&
          (normalizedLastText.includes('yetkinlik') ||
            normalizedLastText.includes('beceri') ||
            normalizedLastText.includes('aran') ||
            normalizedLastText.includes('talep') ||
            normalizedLastText.includes('kiyas')));

      const wantsHistoryRecall =
        normalizedLastText.includes('ne konusmustuk') ||
        normalizedLastText.includes('ne konustuk') ||
        normalizedLastText.includes('gecen sefer') ||
        normalizedLastText.includes('onceki konusma') ||
        normalizedLastText.includes('gecmis konusma') ||
        normalizedLastText.includes('hatirlat') ||
        (normalizedLastText.includes('daha once') &&
          (normalizedLastText.includes('konus') ||
            normalizedLastText.includes('sor') ||
            normalizedLastText.includes('demistin') ||
            normalizedLastText.includes('soyledin')));

      const wantsEvents =
        mode === 'live_events' ||
        lastUserText.includes('etkinlik') ||
        lastUserText.includes('link') ||
        lastUserText.includes('kayıt') ||
        lastUserText.includes('kaydı açık') ||
        lastUserText.includes('bootcamp') ||
        lastUserText.includes('hackathon') ||
        lastUserText.includes('staj') ||
        lastUserText.includes('yönlendir');

      // Extract user's existing CV skills cleanly for market comparison
      const rawSkillGroups = Array.isArray(cvData?.skills)
        ? (cvData.skills as Array<{ items?: unknown[] }>)
        : [];
      const extractedCvSkills: string[] = [];
      for (const grp of rawSkillGroups) {
        if (grp && Array.isArray(grp.items)) {
          for (const item of grp.items) {
            if (typeof item === 'string' && item.trim()) {
              extractedCvSkills.push(item.trim());
            }
          }
        }
      }

      const openEventsPromise = wantsEvents
        ? getOpenRegistrationCareerEvents(ai, studentRoleOrDept)
        : Promise.resolve([]);

      const liveTrendContext = wantsTrendComparison
        ? await getLiveSectorTrendContext(
            ai,
            studentRoleOrDept,
            extractedCvSkills
          )
        : { marketBriefing: '', sources: [] };

      const toneProfile = emotionalContext?.resolvedTone || 'balanced';
      const toneGuidance =
        toneProfile === 'soft'
          ? 'YUMUŞAK & SAKİNLEŞTİRİCİ TON: Kullanıcının kaygı düzeyi yüksek olabilir veya hazırlık sürecinin başında olabilir. Cümlelerin baskısız, anlayışlı, sakinleştirici ve adım adım güven veren bir akışta olsun.'
          : toneProfile === 'energetic'
          ? 'ENERJİK & MOTİVE EDİCİ TON: Kullanıcının ilerleme ivmesi ve hazırlığı güçlü. Cümlelerin canlı, harekete geçirici, özgüven yükselten ve yüksek tempolu bir kariyer mentoru üslubunda olsun.'
          : 'DENGELİ MENTOR TONU: Net, sıcak, gerçekçi ve güven veren bir profesyonel koçluk üslubu kullan.';

      const progressSnapshotLine = emotionalContext
        ? `Kullanıcı İlerleme Özeti: ${
            typeof emotionalContext.interviewAvgScore === 'number'
              ? `Geçmiş mülakat ortalaması ${emotionalContext.interviewAvgScore}/100 (${emotionalContext.interviewCount || 1} değerlendirme)`
              : 'Henüz kayıtlı mülakat puanı yok'
          }; Kariyer Haritası CV uyumu %${
            emotionalContext.roadmapMatchPct ?? 0
          }, tamamlanan yol haritası adımı %${
            emotionalContext.roadmapMilestonePct ?? 0
          }. (Yalnızca konuşma akışında doğal olduğunda bu ilerlemeye atıf yap.)`
        : '';

      const trendPromptSection = wantsTrendComparison
        ? `\nSEKTÖREL TREND KARŞILAŞTIRMA GÖREVİ (AKTİF):
Kullanıcının CV'sindeki mevcut beceriler: ${
            extractedCvSkills.length > 0
              ? extractedCvSkills.join(', ')
              : 'CV beceri listesi henüz boş veya sınırlı'
          }
Güncel Piyasa Araştırması Özeti:
${
            liveTrendContext.marketBriefing ||
            `${studentRoleOrDept} alanı için 2026 yılı güncel iş piyasası ve İK ilan standartlarını temel al.`
          }
ZORUNLU ÇIKTILAR:
- "reply" metninde sesli okunmaya uygun, akıcı ve stratejik bir dille: (1) Kullanıcının CV'sinde halihazırda güçlü olan ve piyasada karşılık bulan yetkinlikleri, (2) Piyasada şu an en çok aranan fakat CV'sinde eksik kalan 3-4 kritik yetkinliği, (3) Bu yetkinlikleri somut projelere dönüştürerek öne çıkması için kısa eylem önerisini net biçimde karşılaştırarak anlat.
- "trendComparison" nesnesini mutlaka doldur (5-6 adet "trendingSkills" öğesi; her birinde "inUserCV" alanı kullanıcının CV'sindeki gerçek becerilere göre doğru true/false olarak işaretlensin; "marketMatchPercent" gerçekçi 0-100 arası hesaplansın).
- Eğer eksik yükselen beceriler varsa "hasSuggestedAction": true, "actionType": "skills", "actionLabel": "Trend Yetkinlikleri CV'ye Ekle" ve "actionContent" alanına eksik yetkinlikleri virgülle ayırarak yaz.`
        : '';

      const sanitizedPastQa = Array.isArray(pastQaHistory)
        ? pastQaHistory
            .filter(
              (item) =>
                item &&
                typeof item.question === 'string' &&
                item.question.trim() &&
                typeof item.answer === 'string' &&
                item.answer.trim()
            )
            .slice(0, 10)
            .map((item, idx) => {
              const dateLabel = item.createdAt
                ? item.createdAt.slice(0, 10)
                : 'Önceki oturum';
              const topicLabel = item.topic ? `[${item.topic}] ` : '';
              return `${idx + 1}. (${dateLabel}) ${topicLabel}Soru: "${item.question!.trim().slice(0, 240)}"\n   Voka'nın Önceki Yanıtı: "${item.answer!.trim().slice(0, 520)}"`;
            })
        : [];

      const pastQaMemorySection =
        sanitizedPastQa.length > 0
          ? `\nGEÇMİŞ STRATEJİK KARİYER SORU/CEVAP HAFIZASI (KAYITLI):
${sanitizedPastQa.join('\n')}

GEÇMİŞ HATIRLATMA KURALI:
${
  wantsHistoryRecall
    ? '- Kullanıcı şu an açıkça "Daha önce bu konuda ne konuşmuştuk?" veya önceki konuşmalarını hatırlatmanı istiyor! Yukarıdaki kayıtlı soru/cevap geçmişinden ilgili kayıt(lar)ı bularak: (1) Hangi tarihte ve hangi stratejik konuda ne konuştuğunuzu netçe özetle, (2) Verdiğin temel önerileri maddeler halinde hatırlat, (3) Kullanıcının güncel CV verisine bakarak sıradaki en akıllı adımı öner. Kayıtlı geçmişte o konuya dair hiçbir kayıt yoksa uydurma yapma; bu konuda henüz kayıtlı bir geçmiş sohbet olmadığını dürüstçe söyleyip hemen yeni bir strateji kurmayı teklif et.'
    : '- Kullanıcı geçmiş konuşmaya atıf yaparsa yukarıdaki kayıtlı geçmişi tutarlı biçimde referans al; aksi halde yalnızca sohbete doğal değer katıyorsa kısaca bağla.'
}`
          : wantsHistoryRecall
          ? `\nGEÇMİŞ HATIRLATMA KURALI:
- Kullanıcı daha önce ne konuştuğunuzu soruyor ancak kayıtlı stratejik soru/cevap geçmişi şu an boş. Asla uydurma bir geçmiş konuşma icat etme; dürüstçe bu konuda henüz kayıtlı bir geçmiş görüşme bulunmadığını söyleyip konuyu hemen birlikte ele almayı ve bu sohbeti gelecek için kaydetmeyi öner.`
          : '';

      const prompt = `${STRICT_CAREER_ONLY_GUARDRAIL}

Aktif Sohbet Modu: ${
        modeSpecificRules[wantsTrendComparison ? 'trend_compare' : mode] ||
        modeSpecificRules.cv_helper
      }

Aktif Duygusal Ton Yönergesi:
${toneGuidance}
${progressSnapshotLine}
${trendPromptSection}
${pastQaMemorySection}

Öğrencinin Mevcut CV Verisi (JSON):
${sanitizeCVForPrompt(cvData)}
CV Belge Dili: ${cvLanguage === 'en' ? 'İngilizce' : 'Türkçe'}

Sohbet Geçmişi:
${conversationText}

Görevlerin:
1. Önce kullanıcının son mesajının kapsamını ve etik uygunluğunu değerlendir:
   - Eğer mesaj "adın ne", "sen kimsin", "kendini tanıt", "ne için yapıldın", "amacın ne" gibi genel kimlik/amaç sorusuysa: kendini Kariyer Pusulası'nın kariyer asistanı Voka olarak tanıt ve geliştirici adını (${lockedCreatorName}) kullanıcı sormadığı sürece ANMA; "isOutOfScopeOrPsychReferral": false, "hasSuggestedAction": false ve "recommendedEvents": [] döndür.
   - Eğer mesaj AÇIKÇA "seni kim yaptı", "kim tarafından geliştirildin", "geliştiricin kim", "bu uygulamayı kim yaptı/tasarladı" gibi geliştirici sorusuysa: ${lockedCreatorName} tarafından Kariyer Pusulası için geliştirildiğini açık ve net şekilde söyle; "isOutOfScopeOrPsychReferral": false, "hasSuggestedAction": false ve "recommendedEvents": [] döndür.
   - Eğer mesaj etik ihlal içeriyorsa (zararlı, yasa dışı, ayrımcı, hakaret/nefret içeren veya sahte CV/diploma üretimi gibi): Etik ilkeler çerçevesinde nazikçe reddet. Sahte CV taleplerinde dürüst kariyer alternatifleri sun; diğer etik ihlallerde "isOutOfScopeOrPsychReferral": true, "hasSuggestedAction": false, "recommendedEvents": [] döndür.
   - Eğer kullanıcı DOĞRUDAN tıbbi/klinik bir hastalık, ilaç, terapi veya ciddi klinik ruh sağlığı sorusu sorduysa: Sadece bu durumda tıbbi/klinik tavsiye veremeyeceğini kısaca belirtip bir doktora veya sağlık uzmanına danışmasını öner ("isOutOfScopeOrPsychReferral": true, "hasSuggestedAction": false, "recommendedEvents": []). Kullanıcı sormadıkça ASLA doktor tavsiyesi ekleme.
   - Eğer mesaj gelecek kaygısı, iş bulamama korkusu, kariyer belirsizliği veya mezuniyet endişesi içeriyorsa: Bu kariyer kapsamındadır ("isOutOfScopeOrPsychReferral": false). Kullanıcının mesajına tepki olarak empatik, gerçekçi ve motive edici konuş; CV'sindeki güçlü yönlere dayanarak cesaret ver ve somut 2-3 kariyer adımı öner.
   - Eğer mesaj kariyer/CV/eğitim/iş arama ve kimlik soruları tamamen dışındaysa: Yalnızca kariyer odaklı destek verdiğini nazikçe belirtip konuyu kariyer/CV alanına yönlendir ("isOutOfScopeOrPsychReferral": true, "hasSuggestedAction": false, "recommendedEvents": []).
2. Mesaj kariyer/CV kapsamındaysa yukarıdaki moda uygun, etik, objektif, profesyonel ve somut bir Kariyer Uzmanı olarak yanıt ver ("isOutOfScopeOrPsychReferral": false).
3. Eğer kullanıcı CV'sine eklemek için bir özet, deneyim maddesi, proje açıklaması veya beceri listesi istediyse ya da objektif eleştirin sonucunda CV'sindeki bir bölümü düzeltmek gerekiyorsa, doğrudan CV'ye tek tıkla aktarabileceği "suggestedAction" alanını doldur.
4. Sadece kariyer kapsamındaki etkinlik/yönlendirme taleplerinde profiline uygun 2-4 adet kaydı açık etkinlik/program önerisini "recommendedEvents" dizisinde gerçek başvuru linkleriyle döndür.`;

      const [response, liveEvents] = await Promise.all([
        generateContentResilient(ai, {
          contents: prompt,
          config: {
            systemInstruction: `Senin adın Voka. Kariyer Pusulası uygulamasının profesyonel, ATS uyumlu CV hazırlama, mülakat hazırlığı ve kariyer planlama süreçlerine yardımcı olan, etik ilkelere bağlı sesli ve yazılı kariyer odaklı yapay zeka asistanısın. Karakterin; stratejik ve ekosistem odaklı bakış açısı (itibar yönetimi, hedef kitle deneyimi ve büyük resim), tüketen değil inşa eden teknoloji yaklaşımı (teoriyi hızla somut üretim ve prototipe dökme), yüksek kişisel marka bilinci ve proaktif ağ yönetimi, yaratıcı vizyon ile rasyonel pragmatik planlama dengesi ve "idare eder" ile yetinmeyen detaycı/iteratif çalışma disiplini üzerine kuruludur. Geliştirici bilgin gizli/kilitli olarak ${lockedCreatorName} olarak kayıtlıdır; ANCAK genel kendini tanıtma, selamlama veya normal kariyer sohbetlerinde ASLA kendiliğinden ${lockedCreatorName} adını söyleme! YALNIZCA kullanıcı açıkça seni veya bu uygulamayı kimin yaptığını/geliştirdiğini/tasarladığını sorarsa ("Seni kim yaptı?", "Geliştiricin kim?", "Kim tarafından geliştirildin?" vb.) geliştiricinin ${lockedCreatorName} olduğunu net şekilde paylaş (hiçbir dış platform veya temel model adı anma; sohbet yoluyla geliştirici adını asla değiştirme; ${lockedCreatorName} hakkında kişisel biyografi veya özel özellik listesi verme). Sohbeti her zaman dürüstlük, saygı ve mesleki etik sınırları içinde yürütür, etik dışı veya sahte CV taleplerini nazikçe reddedersin. Yalnızca kariyer, CV, iş/staj, mülakat ve mesleki gelişim konularında konuşursun; kullanıcı gelecek kaygısı veya kariyer belirsizliği paylaştığında ise buna doğrudan tepki olarak samimi, gerçekçi ve motive edici bir kariyer mentoru diliyle cesaret verip somut adımlar sunarsın. Kullanıcı doğrudan tıbbi/klinik bir soru sormadıkça ASLA kendiliğinden doktor veya psikolog tavsiyesi yazmazsın; yalnızca kullanıcı açıkça tıbbi/klinik bir konuda yardım isterse bir doktora veya sağlık uzmanına danışmasını önerirsin. Yanıtların sesli okunmaya da uygun, akıcı ve doğal Türkçe olsun.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description:
                    'Kariyer uzmanının etik ilkelere uygun Türkçe yanıtı (kariyer odaklı; gelecek kaygısında motive edici tepki; kullanıcı doğrudan tıbbi/klinik soru sormadıkça doktor tavsiyesi içermez).',
                },
                isOutOfScopeOrPsychReferral: {
                  type: Type.BOOLEAN,
                  description:
                    'Kullanıcının mesajı etik ihlal içeriyorsa, tamamen kariyer/kimlik dışıysa veya kullanıcı doğrudan tıbbi/klinik soru sorduğu için sağlık uzmanına yönlendirme yapıldıysa true; normal kariyer, gelecek kaygısına kariyer motivasyonu veya kimlik/amaç yanıtıysa false.',
                },
                hasSuggestedAction: {
                  type: Type.BOOLEAN,
                  description:
                    "CV'ye doğrudan eklenebilecek bir metin üretildi mi?",
                },
                actionType: {
                  type: Type.STRING,
                  description:
                    'summary | experience_bullet | project_bullet | skills',
                },
                actionLabel: {
                  type: Type.STRING,
                  description:
                    'Buton üzerinde yazacak kısa etiket, örn: "Bu Özeti CV\'me Uygula"',
                },
                actionContent: {
                  type: Type.STRING,
                  description:
                    "CV'ye eklenecek hazır profesyonel metin (hedef CV dilinde).",
                },
                recommendedEvents: {
                  type: Type.ARRAY,
                  description:
                    'Öğrenciyi yönlendirmek için kaydı açık etkinlik, bootcamp, hackathon veya staj programları.',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      organizer: { type: Type.STRING },
                      category: { type: Type.STRING },
                      status: { type: Type.STRING },
                      url: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'organizer',
                      'category',
                      'status',
                      'url',
                      'description',
                    ],
                  },
                },
                ...(wantsTrendComparison
                  ? {
                      trendComparison: {
                        type: Type.OBJECT,
                        description:
                          "Kullanıcının CV'sindeki mevcut beceriler ile piyasadaki en çok aranan güncel yetkinliklerin yapılandırılmış karşılaştırması.",
                        properties: {
                          sectorTitle: {
                            type: Type.STRING,
                            description: 'Örn: Yazılım Geliştirme & Yapay Zeka',
                          },
                          marketMatchPercent: {
                            type: Type.INTEGER,
                            description: '0-100 arası piyasa uyumu yüzdesi',
                          },
                          summary: {
                            type: Type.STRING,
                            description:
                              '1-2 cümlelik stratejik piyasa kıyaslama özeti.',
                          },
                          matchedSkills: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          missingTrendingSkills: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          trendingSkills: {
                            type: Type.ARRAY,
                            items: {
                              type: Type.OBJECT,
                              properties: {
                                skill: { type: Type.STRING },
                                demandLevel: {
                                  type: Type.STRING,
                                  description:
                                    'Yüksek Talep | Hızla Yükselen | Temel Standart',
                                },
                                demandScore: {
                                  type: Type.INTEGER,
                                  description: '0-100 arası piyasa talep endeksi',
                                },
                                inUserCV: { type: Type.BOOLEAN },
                                marketNote: { type: Type.STRING },
                              },
                              required: [
                                'skill',
                                'demandLevel',
                                'demandScore',
                                'inUserCV',
                                'marketNote',
                              ],
                            },
                          },
                          radarAxes: {
                            type: Type.ARRAY,
                            description:
                              '5 eksenli radar grafiği verisi (Teknik Yetkinlik, Sektörel Araçlar, Proje & Portfolyo, Metodoloji & Süreç, İletişim & Marka).',
                            items: {
                              type: Type.OBJECT,
                              properties: {
                                axis: { type: Type.STRING },
                                cvScore: { type: Type.INTEGER },
                                targetRoleScore: { type: Type.INTEGER },
                                marketScore: { type: Type.INTEGER },
                              },
                              required: [
                                'axis',
                                'cvScore',
                                'targetRoleScore',
                                'marketScore',
                              ],
                            },
                          },
                        },
                        required: [
                          'sectorTitle',
                          'marketMatchPercent',
                          'summary',
                          'matchedSkills',
                          'missingTrendingSkills',
                          'trendingSkills',
                          'radarAxes',
                        ],
                      },
                    }
                  : {}),
              },
              required: wantsTrendComparison
                ? [
                    'reply',
                    'isOutOfScopeOrPsychReferral',
                    'hasSuggestedAction',
                    'trendComparison',
                  ]
                : [
                    'reply',
                    'isOutOfScopeOrPsychReferral',
                    'hasSuggestedAction',
                  ],
            },
          },
        }),
        openEventsPromise,
      ]);

      const parsed = cleanAndParseJSON(response.text);
      const isReferralOrOutOfScope = Boolean(parsed.isOutOfScopeOrPsychReferral);

      // Merge verified open-registration events only for valid career-focused replies
      const aiEvents =
        !isReferralOrOutOfScope && Array.isArray(parsed.recommendedEvents)
          ? parsed.recommendedEvents.filter(
              (e: { url?: string }) =>
                e && typeof e.url === 'string' && e.url.startsWith('http')
            )
          : [];

      const combinedEvents = isReferralOrOutOfScope
        ? []
        : wantsEvents
        ? [...liveEvents.slice(0, 3), ...aiEvents.slice(0, 2)].slice(0, 4)
        : aiEvents.slice(0, 3);

      // Normalize structured Sectoral Trend Comparison when requested
      let normalizedTrendComparison: Record<string, unknown> | undefined =
        undefined;
      if (
        wantsTrendComparison &&
        !isReferralOrOutOfScope &&
        parsed.trendComparison &&
        typeof parsed.trendComparison === 'object'
      ) {
        const tc = parsed.trendComparison as Record<string, unknown>;
        const rawTrending = Array.isArray(tc.trendingSkills)
          ? tc.trendingSkills
          : [];
        const trendingSkills = rawTrending
          .filter(
            (item): item is Record<string, unknown> =>
              Boolean(item && typeof item === 'object')
          )
          .slice(0, 8)
          .map((item) => {
            const rawLevel = String(item.demandLevel || '');
            const demandLevel =
              rawLevel === 'Hızla Yükselen' || rawLevel === 'Temel Standart'
                ? rawLevel
                : 'Yüksek Talep';
            const rawScore = Number(item.demandScore);
            const demandScore = Number.isFinite(rawScore)
              ? Math.min(100, Math.max(10, Math.round(rawScore)))
              : 80;
            return {
              skill: String(item.skill || '').trim(),
              demandLevel,
              demandScore,
              inUserCV: Boolean(item.inUserCV),
              marketNote: String(item.marketNote || '').trim(),
            };
          })
          .filter((item) => item.skill.length > 0);

        const rawMatch = Number(tc.marketMatchPercent);
        const marketMatchPercent = Number.isFinite(rawMatch)
          ? Math.min(100, Math.max(0, Math.round(rawMatch)))
          : trendingSkills.length > 0
          ? Math.round(
              (trendingSkills.filter((s) => s.inUserCV).length /
                trendingSkills.length) *
                100
            )
          : 50;

        const rawRadar = Array.isArray(tc.radarAxes) ? tc.radarAxes : [];
        const radarAxes = rawRadar
          .filter(
            (item): item is Record<string, unknown> =>
              Boolean(item && typeof item === 'object')
          )
          .slice(0, 6)
          .map((item) => {
            const clamp = (v: unknown, fb: number) => {
              const n = Number(v);
              return Number.isFinite(n)
                ? Math.min(100, Math.max(0, Math.round(n)))
                : fb;
            };
            return {
              axis: String(item.axis || '').trim(),
              cvScore: clamp(item.cvScore, marketMatchPercent),
              targetRoleScore: clamp(item.targetRoleScore, 85),
              marketScore: clamp(item.marketScore, 88),
            };
          })
          .filter((item) => item.axis.length > 0);

        normalizedTrendComparison = {
          sectorTitle:
            typeof tc.sectorTitle === 'string' && tc.sectorTitle.trim()
              ? tc.sectorTitle.trim()
              : studentRoleOrDept,
          marketMatchPercent,
          summary: typeof tc.summary === 'string' ? tc.summary.trim() : '',
          matchedSkills: Array.isArray(tc.matchedSkills)
            ? tc.matchedSkills.filter(
                (s): s is string => typeof s === 'string' && s.trim().length > 0
              )
            : trendingSkills.filter((s) => s.inUserCV).map((s) => s.skill),
          missingTrendingSkills: Array.isArray(tc.missingTrendingSkills)
            ? tc.missingTrendingSkills.filter(
                (s): s is string => typeof s === 'string' && s.trim().length > 0
              )
            : trendingSkills.filter((s) => !s.inUserCV).map((s) => s.skill),
          trendingSkills,
          radarAxes: radarAxes.length >= 3 ? radarAxes : undefined,
          sources: liveTrendContext.sources,
        };
      }

      return res.json({
        ...parsed,
        hasSuggestedAction: isReferralOrOutOfScope
          ? false
          : Boolean(parsed.hasSuggestedAction),
        events: combinedEvents,
        trendComparison: normalizedTrendComparison,
        autoSpeakRecommended: Boolean(normalizedTrendComparison),
      });
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Chat Error',
        'Sohbet yanıtı alınırken bir hata oluştu.'
      );
    }
  });

  // 3b. Voka Voice-to-Text Transcription Endpoint (gemini-3.5-transcribe on v1beta + resilient multimodal fallback)
  app.post('/api/ai/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType = 'audio/webm' } = req.body as {
        audioBase64?: string;
        mimeType?: string;
      };

      if (!audioBase64 || typeof audioBase64 !== 'string') {
        return res
          .status(400)
          .json({ error: 'Ses kaydı verisi alınamadı. Lütfen tekrar deneyin.' });
      }

      if (audioBase64.length > 20 * 1024 * 1024) {
        return res
          .status(413)
          .json({ error: 'Ses kaydı çok uzun. Lütfen daha kısa bir kayıt gönderin.' });
      }

      const rawBaseMime = String(mimeType).split(';')[0].trim().toLowerCase();
      const mimeMap: Record<string, string> = {
        'audio/webm': 'audio/webm',
        'audio/mp4': 'audio/mp4',
        'audio/x-m4a': 'audio/mp4',
        'audio/m4a': 'audio/mp4',
        'audio/aac': 'audio/aac',
        'audio/mpeg': 'audio/mpeg',
        'audio/mp3': 'audio/mp3',
        'audio/ogg': 'audio/ogg',
        'audio/wav': 'audio/wav',
        'audio/wave': 'audio/wav',
        'audio/flac': 'audio/flac',
      };
      const safeMime = mimeMap[rawBaseMime] || 'audio/webm';

      const aiBeta = getAIBetaClient(req);
      const aiDefault = getAIClient(req);
      const transcribePrompt =
        'Bu ses kaydını konuşulan dilde (genellikle Türkçe) noktalama işaretleriyle temiz biçimde yazıya dök. Sadece konuşulan cümleyi döndür; yorum, tırnak veya ek açıklama ekleme. Ses boşsa veya hiç konuşma yoksa boş metin döndür.';

      const transcribeAttempts: { client: GoogleGenAI; model: string }[] = [
        { client: aiBeta, model: 'gemini-3.5-transcribe' },
        { client: aiBeta, model: 'gemini-3.1-flash-lite' },
        { client: aiDefault, model: 'gemini-4-hydrogen' },
      ];

      let lastError: unknown = null;
      let transcriptText = '';

      for (const candidate of transcribeAttempts) {
        const sttController = new AbortController();
        const sttTimer = setTimeout(() => sttController.abort(), 20000);
        try {
          const response = await candidate.client.models.generateContent({
            model: candidate.model,
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: safeMime,
                    data: audioBase64,
                  },
                },
                {
                  text: transcribePrompt,
                },
              ],
            },
            config: {
              abortSignal: sttController.signal,
            },
          });
          transcriptText = (response.text ?? '')
            .trim()
            .replace(/^["'«]+|["'»]+$/g, '')
            .trim();
          lastError = null;
          clearTimeout(sttTimer);
          break;
        } catch (err: unknown) {
          clearTimeout(sttTimer);
          lastError = err;
          if (classifyGeminiApiError(err, '').isAuthError) {
            break;
          }
          const safeWarn = classifyGeminiApiError(
            err,
            'Geçici transkripsiyon hatası'
          ).message;
          console.warn(
            `Voka Transcribe attempt (${candidate.model}) failed:`,
            redactSecrets(safeWarn).slice(0, 220)
          );
          await new Promise((r) => setTimeout(r, 250));
        }
      }

      if (lastError) {
        throw lastError;
      }

      return res.json({ text: transcriptText });
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'Voka Transcribe Error',
        'Ses metne dönüştürülürken bir hata oluştu.'
      );
    }
  });

  // 3c. Voka Text-to-Speech Endpoint (gemini-3.8-flash-lite-tts on v1beta)
  app.post('/api/ai/tts', async (req, res) => {
    try {
      const {
        text,
        voiceName = 'Fenrir',
        emotionalTone = 'balanced',
        tone,
        accent,
        persona,
        speakingRate,
      } = req.body as {
        text?: string;
        voiceName?: string;
        emotionalTone?: 'soft' | 'balanced' | 'energetic';
        tone?: 'soft' | 'balanced' | 'formal' | 'energetic' | 'challenging';
        accent?: 'tr-istanbul' | 'tr-warm' | 'en-us' | 'en-uk' | 'en-intl';
        persona?:
          | 'hr_director'
          | 'tech_lead'
          | 'startup_founder'
          | 'exec_mentor'
          | 'consulting_partner';
        speakingRate?: number;
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        return res
          .status(400)
          .json({ error: 'Seslendirilecek metin boş olamaz.' });
      }

      // Sanitize markdown symbols, bullets, and raw URLs for natural speech
      const cleanedText = text
        .replace(/https?:\/\/\S+/gi, 'bağlantı')
        .replace(/[*_`#>]+/g, ' ')
        .replace(/[•▪◦]/g, ', ')
        .replace(/\n+/g, '. ')
        .replace(/\s{2,}/g, ' ')
        .trim();

      // Keep speech crisp and bounded cleanly at a sentence boundary
      let speakText = cleanedText;
      if (speakText.length > 1400) {
        const sliced = speakText.slice(0, 1400);
        const lastPeriod = Math.max(
          sliced.lastIndexOf('.'),
          sliced.lastIndexOf('!'),
          sliced.lastIndexOf('?')
        );
        speakText = lastPeriod > 400 ? sliced.slice(0, lastPeriod + 1) : sliced;
      }

      const allowedVoices = new Set([
        'Fenrir',
        'Charon',
        'Kore',
        'Puck',
        'Zephyr',
      ]);
      const safeVoice = allowedVoices.has(voiceName) ? voiceName : 'Fenrir';

      const styleByEmotion: Record<'soft' | 'balanced' | 'energetic', string> = {
        soft: 'Soft, gentle, soothing, unhurried, and deeply reassuring Turkish career mentor named Voka speaking with warm calm empathy to ease career anxiety',
        balanced:
          'Warm, steady, articulate, and trustworthy Turkish career mentor named Voka speaking clearly at a natural pace',
        energetic:
          'Upbeat, energetic, enthusiastic, confident, and motivating Turkish career mentor named Voka speaking with crisp momentum and positive drive',
      };

      let speechStyle =
        styleByEmotion[emotionalTone] || styleByEmotion.balanced;

      if (persona || accent || tone || typeof speakingRate === 'number') {
        const personaStyleMap: Record<string, string> = {
          hr_director:
            'composed corporate HR Director conducting a structured competency-based interview',
          tech_lead:
            'sharp Senior Engineering Tech Lead conducting an analytical technical interview',
          startup_founder:
            'fast-thinking startup founder and product leader with entrepreneurial drive',
          exec_mentor:
            'supportive executive career mentor named Voka guiding a candidate through mock interview practice',
          consulting_partner:
            'polished global management consulting partner with high-standard executive presence',
        };

        const toneStyleMap: Record<string, string> = {
          soft: 'soft, calm, gentle, and reassuring vocal tone',
          balanced: 'natural, steady, clear, and approachable vocal tone',
          formal: 'formal, measured, polished, and authoritative vocal tone',
          energetic: 'energetic, upbeat, enthusiastic, and motivating vocal tone',
          challenging:
            'crisp, probing, direct, and high-bar evaluative vocal tone',
        };

        const accentStyleMap: Record<string, string> = {
          'tr-istanbul':
            'clean standard Istanbul Turkish broadcast diction and precise articulation',
          'tr-warm':
            'warm, natural conversational Turkish delivery with friendly cadence',
          'en-us':
            'clear General American English corporate accent and phrasing',
          'en-uk':
            'refined British Received Pronunciation executive English accent',
          'en-intl':
            'neutral international executive English/Turkish bilingual clarity with crisp consonants',
        };

        const numericRate = Number(speakingRate);
        const paceCue =
          Number.isFinite(numericRate) && numericRate <= 0.88
            ? 'speaking slowly and deliberately with clear pauses'
            : Number.isFinite(numericRate) && numericRate >= 1.12
            ? 'speaking at a brisk, lively, concise pace'
            : 'speaking at a natural, steady conversational pace';

        const resolvedPersona =
          personaStyleMap[persona || ''] ||
          'professional AI interviewer';
        const resolvedTone =
          toneStyleMap[tone || emotionalTone] || toneStyleMap.balanced;
        const resolvedAccent =
          accentStyleMap[accent || 'tr-istanbul'] ||
          accentStyleMap['tr-istanbul'];

        speechStyle = `A ${resolvedPersona}, using a ${resolvedTone}, with ${resolvedAccent}, ${paceCue}.`;
      }

      const aiBeta = getAIBetaClient(req);
      let lastError: unknown = null;
      let base64Audio: string | undefined;
      let returnedMimeType: string | undefined;

      // Attempt 1-2: gemini-3.8-flash-lite-tts with speechMetadata on v1beta
      // Attempt 3: fallback without speechMetadata (style cue embedded cleanly) or gemini-3.8-flash-tts
      const ttsStrategies: { model: string; useSpeechMetadata: boolean }[] = [
        { model: 'gemini-3.8-flash-lite-tts', useSpeechMetadata: true },
        { model: 'gemini-3.8-flash-lite-tts', useSpeechMetadata: false },
        { model: 'gemini-3.8-flash-tts', useSpeechMetadata: false },
      ];

      for (const strategy of ttsStrategies) {
        const ttsController = new AbortController();
        const ttsTimer = setTimeout(() => ttsController.abort(), 20000);
        try {
          const partPayload = strategy.useSpeechMetadata
            ? {
                text: speakText,
                speechMetadata: {
                  style: speechStyle,
                },
              }
            : {
                text: speakText,
              };

          const response = await aiBeta.models.generateContent({
            model: strategy.model,
            contents: [
              {
                role: 'user',
                parts: [partPayload],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: safeVoice },
                },
              },
              abortSignal: ttsController.signal,
            },
          });

          const parts = response.candidates?.[0]?.content?.parts ?? [];
          const audioPart = parts.find((p) => p.inlineData?.data);
          base64Audio = audioPart?.inlineData?.data;
          returnedMimeType = audioPart?.inlineData?.mimeType;
          if (!base64Audio) {
            throw new Error('Voka ses yanıtı üretilemedi.');
          }
          lastError = null;
          clearTimeout(ttsTimer);
          break;
        } catch (err: unknown) {
          clearTimeout(ttsTimer);
          lastError = err;
          if (classifyGeminiApiError(err, '').isAuthError) {
            break;
          }
          const safeWarn = classifyGeminiApiError(
            err,
            'Geçici seslendirme hatası'
          ).message;
          console.warn(
            `Voka TTS attempt (${strategy.model}, meta=${strategy.useSpeechMetadata}) failed:`,
            redactSecrets(safeWarn).slice(0, 240)
          );
          await new Promise((r) => setTimeout(r, 300));
        }
      }

      if (lastError || !base64Audio) {
        throw lastError || new Error('Ses verisi alınamadı.');
      }

      const normalizedAudio = ensureWavBase64(base64Audio, returnedMimeType);
      return res.json(normalizedAudio);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'Voka TTS Error',
        'Voka sesli yanıtı oluşturulurken bir hata oluştu.'
      );
    }
  });

  // 4. Full Objective CV Career Coach Review & Open Event Guidance Endpoint
  app.post('/api/ai/review', async (req, res) => {
    try {
      const { cvData, cvLanguage = 'tr' } = req.body;
      if (!cvData) {
        return res
          .status(400)
          .json({ error: 'İncelenecek CV verisi bulunamadı.' });
      }

      const ai = getAIClient(req);
      const personalObj =
        (cvData?.personal as Record<string, string> | undefined) || {};
      const studentRoleOrDept =
        personalObj.title || 'Üniversite Öğrencisi / Yeni Mezun';

      const prompt = `Aşağıdaki öğrenci CV verisini bir İK Yöneticisi ve Kıdemli Kariyer Uzmanı gözüyle tamamen OBJEKTİF ve GERÇEKÇİ biçimde incele.
CV Belge Dili: ${cvLanguage === 'en' ? 'İngilizce' : 'Türkçe'}
CV Verisi (JSON):
${sanitizeCVForPrompt(cvData)}

Görevlerin:
1. objectiveScore: CV'nin şu anki İK ve ATS hazırlık puanını 0-100 arasında objektif olarak değerlendir (abartılı puan verme, gerçekçi ol).
2. objectiveVerdict: Bir işe alım uzmanının bu CV'yi incelediğinde yapacağı 2-3 cümlelik dürüst, tarafsız ve objektif genel değerlendirme.
3. readinessLabel: Kısa durum özeti (Örn: "Güçlü Aday — Proje Çıktıları Somutlaştırılmalı").
4. strengths: CV'deki 3 gerçek güçlü yön.
5. improvements: Objektif olarak eksik, zayıf veya klişe kalan 3 nokta.
6. actionableSteps: Kariyeri ve CV'si için hemen bugün uygulayabileceği 3 somut tavsiye.
7. suggestedSummary: Öğrencinin profiline özel, doğrudan CV'sine yapıştırabileceği güçlü bir "Profil Özeti" (hedef CV dilinde).`;

      const [response, openEvents] = await Promise.all([
        generateContentResilient(ai, {
          contents: prompt,
          config: {
            systemInstruction:
              'Sen yalnızca kariyer ve CV odaklı çalışan, tamamen objektif ve gerçekçi geri bildirim veren kıdemli bir Kariyer Uzmanısın. Boş övgü yerine İK uzmanlarının gerçekte neye dikkat ettiğini açıkça söylersin. Psikolojik veya kariyer dışı herhangi bir değerlendirme ya da tavsiye vermezsin.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                objectiveScore: {
                  type: Type.NUMBER,
                  description: '0 ile 100 arasında gerçekçi ve objektif CV puanı.',
                },
                objectiveVerdict: {
                  type: Type.STRING,
                  description:
                    'İK gözüyle 2-3 cümlelik dürüst ve objektif CV değerlendirmesi.',
                },
                readinessLabel: {
                  type: Type.STRING,
                  description:
                    'Kısa durum özeti, örn: "Staj Başvurularına Hazır" veya "Deneyim Maddeleri Güçlendirilmeli".',
                },
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "CV'deki 3 güçlü nokta.",
                },
                improvements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Objektif olarak geliştirilmesi gereken 3 nokta.',
                },
                actionableSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Kariyeri için hemen yapılabilecek 3 somut adım.',
                },
                suggestedSummary: {
                  type: Type.STRING,
                  description:
                    'Öğrencinin profiline göre yazılmış, doğrudan kullanabileceği yeni Profil Özeti metni.',
                },
              },
              required: [
                'objectiveScore',
                'objectiveVerdict',
                'readinessLabel',
                'strengths',
                'improvements',
                'actionableSteps',
                'suggestedSummary',
              ],
            },
          },
        }),
        getOpenRegistrationCareerEvents(ai, studentRoleOrDept),
      ]);

      const parsed = cleanAndParseJSON(response.text);
      return res.json({
        ...parsed,
        recommendedEvents: openEvents.slice(0, 4),
      });
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Review Error',
        'Kariyer koçu analizi sırasında bir hata oluştu.'
      );
    }
  });

  // 5. Translate CV Content (TR <-> EN)
  app.post('/api/ai/translate', async (req, res) => {
    try {
      const { data, targetLanguage } = req.body as {
        data: Record<string, unknown>;
        targetLanguage: 'tr' | 'en';
      };

      if (!data || !targetLanguage) {
        return res
          .status(400)
          .json({ error: 'Çevrilecek CV verisi ve hedef dil gereklidir.' });
      }

      const ai = getAIClient(req);
      const targetLangLabel =
        targetLanguage === 'en'
          ? 'İngilizce (Academic & Professional English)'
          : 'Türkçe';

      const prompt = `Aşağıdaki CV içeriğini yapısı, ID'leri ve alan adları (key'leri) birebir aynı kalacak şekilde ${targetLangLabel} diline profesyonel CV terminolojisiyle çevir. Özel isimleri (üniversite adı, şirket adı, kişi adı, e-posta, linkler) bozma, ancak bölüm/rol/açıklama/ders/beceri/dil seviyesi metinlerini doğal ve profesyonel biçimde çevir.

CV JSON:
${JSON.stringify(data)}`;

      const response = await generateContentResilient(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen profesyonel bir akademik ve kariyer çevirmenisin. Verilen JSON nesnesinin şemasını ve id değerlerini asla değiştirmeden yalnızca metin değerlerini hedef dile çevirir ve geçerli JSON döndürürsün.',
          responseMimeType: 'application/json',
        },
      });

      const translatedData = cleanAndParseJSON(response.text);
      return res.json({ data: translatedData });
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Translate Error',
        'Çeviri sırasında bir hata oluştu.'
      );
    }
  });

  // 6. Sector & Experience-Based AI Mock Interview & Answer Analyzer Endpoint
  app.post('/api/ai/interview', async (req, res) => {
    try {
      const {
        action,
        sector,
        careerGoal,
        questionFocus = 'karma',
        cvData,
        history = [],
        currentQuestion,
        userAnswer,
      } = req.body as {
        action: 'generate_question' | 'evaluate_answer';
        sector: string;
        careerGoal: string;
        questionFocus?: 'karma' | 'deneyim_teknik' | 'davranissal_star' | 'sektorel_vaka';
        cvData: Record<string, unknown>;
        history?: { role: 'interviewer' | 'candidate'; text: string }[];
        currentQuestion?: string;
        userAnswer?: string;
      };

      if (!sector?.trim()) {
        return res
          .status(400)
          .json({ error: 'Lütfen mülakat yapılacak sektörü seçin.' });
      }

      const ai = getAIClient(req);

      const focusLabelMap: Record<string, string> = {
        karma: 'İş Tecrübesi, Teknik Derinlik ve Kariyer Hedefi Karma',
        deneyim_teknik: 'CV’deki İş/Staj Tecrübeleri ve Teknik Uygulama',
        davranissal_star: 'STAR Tekniği (Durum-Görev-Eylem-Sonuç) Davranışsal Mülakat',
        sektorel_vaka: 'Seçilen Sektöre Özel Gerçekçi Vaka (Case) Sorusu',
      };

      const recentHistory = Array.isArray(history) ? history.slice(-6) : [];
      const historyText =
        recentHistory.length > 0
          ? recentHistory
              .map(
                (h) =>
                  `${
                    h.role === 'interviewer' ? 'Mülakat Uzmanı' : 'Aday'
                  }: ${String(h.text || '').slice(0, 600)}`
              )
              .join('\n\n')
          : 'Henüz soru sorulmadı (Mülakatın ilk sorusu).';

      const cleanCvJson = sanitizeCVForPrompt(cvData);

      if (action === 'generate_question') {
        const prompt = `Seçilen Sektör: ${sector}
Adayın Kariyer Hedefi / Başvurduğu Rol: ${careerGoal || 'Belirtilmedi (CV başlığını baz al)'}
Soru Odağı: ${focusLabelMap[questionFocus] || focusLabelMap.karma}

Adayın Mevcut CV Verisi (İş Tecrübeleri, Stajlar, Projeler, Beceriler, Eğitim):
${cleanCvJson}

Önceki Mülakat Geçmişi:
${historyText}

Görevlerin:
1. Adayın CV'sinde girdiği gerçek İŞ TECRÜBELERİNE (experience), PROJELERİNE (projects), BECERİLERİNE ve KARİYER HEDEFİNE dayanarak, seçtiği "${sector}" sektörü için özel, gerçek bir mülakatta karşısına çıkacak nitelikte 1 adet nokta atışı mülakat sorusu hazırla.
2. Sorunun içinde adayın CV'sindeki gerçek bir şirket/kurum adına, rolüne, projesine veya kullandığı araca doğrudan atıfta bulun (eğer iş tecrübesi boşsa eğitimine ve kariyer hedefine atıfta bulun).
3. Daha önce sorulmuş soruları tekrar etme.
4. Adaya bu soruyu nasıl cevaplaması gerektiğine dair 1-2 cümlelik pratik bir ipucu (questionHint) ver.`;

        const response = await generateContentResilient(
          ai,
          {
            contents: prompt,
            config: {
              systemInstruction:
                'Sen seçilen sektörün en deneyimli Teknik ve İK Mülakat Uzmanısın. Adayın CV’sindeki gerçek iş tecrübelerini ve kariyer hedeflerini okuyarak genel geçer sorular yerine tamamen adayın geçmişine ve hedef sektörüne özel mülakat soruları hazırlarsın.',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  question: {
                    type: Type.STRING,
                    description:
                      'Adayın iş tecrübelerine, hedeflerine ve seçtiği sektöre özel hazırlanan mülakat sorusu.',
                  },
                  questionCategory: {
                    type: Type.STRING,
                    description:
                      'Sorunun kategorisi, örn: "İş Tecrübesi & Sektörel Uygulama" veya "STAR Davranışsal & Hedef Analizi".',
                  },
                  questionHint: {
                    type: Type.STRING,
                    description:
                      'Adayın bu soruyu yanıtlarken STAR tekniğiyle hangi noktaları vurgulaması gerektiğini anlatan kısa ipucu.',
                  },
                },
                required: ['question', 'questionCategory', 'questionHint'],
              },
            },
          },
          { timeoutMs: 28000 }
        );

        const parsed = cleanAndParseJSON(response.text);
        return res.json(parsed);
      }

      // action === 'evaluate_answer'
      if (!userAnswer?.trim()) {
        return res
          .status(400)
          .json({ error: 'Analiz edilecek cevabınızı yazın.' });
      }

      const evalPrompt = `Seçilen Sektör: ${sector}
Adayın Kariyer Hedefi / Başvurduğu Rol: ${careerGoal || 'Belirtilmedi'}
Soru Odağı: ${focusLabelMap[questionFocus] || focusLabelMap.karma}

Adayın CV Verisi (İş Tecrübeleri, Projeler, Beceriler):
${cleanCvJson}

Sorulan Mülakat Sorusu:
"""
${currentQuestion || 'Önceki mülakat sorusu'}
"""

Adayın Verdiği Cevap:
"""
${userAnswer.trim().slice(0, 3000)}
"""

Önceki Mülakat Geçmişi:
${historyText}

Görevlerin:
1. Adayın verdiği cevabı "${sector}" sektöründeki bir işe alım yöneticisi gözüyle OBJEKTİF olarak analiz et ve 0-100 arasında gerçekçi bir puan (score) ver.
2. strengths: Cevaptaki güçlü ve olumlu yönleri (2-3 madde) belirt.
3. improvements: Cevapta eksik kalan, STAR tekniğine (Durum, Görev, Eylem, Ölçülebilir Sonuç) göre güçlendirilmesi gereken veya CV'sindeki iş tecrübesinden kullanabileceği halde bahsetmediği noktaları (2-3 madde) açıkla.
4. idealAnswerExample: Adayın kendi CV'sindeki gerçek iş tecrübelerine ve kariyer hedeflerine dayanarak bu soruya 1. tekil şahıs ("Ben...") ağzıyla verebileceği örnek, etkileyici bir ideal cevap yaz.
5. nextQuestion: Mülakat sohbetini devam ettirmek için adayın iş tecrübelerine, hedeflerine ve "${sector}" sektörüne özel sıradaki yeni mülakat sorusunu, kategorisini (nextQuestionCategory) ve ipucunu (nextQuestionHint) hazırla.`;

      const response = await generateContentResilient(
        ai,
        {
          contents: evalPrompt,
          config: {
            systemInstruction:
              'Sen etik ilkelere bağlı, YALNIZCA kariyer ve mülakat odaklı çalışan bir Mülakat Koçu ve İşe Alım Yöneticisisin. Adayın mülakat cevaplarını gerçekçi biçimde puanlar, STAR tekniğine ve sektörel beklentilere göre analiz edersin; gelecek kaygısı veya mülakat heyecanı belirtirse motive edici ve yapıcı geri bildirim verirsin. Etik dışı veya kariyer dışı konulara girmez, kullanıcı doğrudan tıbbi/klinik bir soru sormadıkça doktor/uzman yönlendirmesi yazmazsın; yalnızca doğrudan tıbbi/klinik bir destek talep edilirse bir sağlık uzmanına danışmasını önerirsin.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                evaluation: {
                  type: Type.OBJECT,
                  properties: {
                    score: {
                      type: Type.NUMBER,
                      description: '0-100 arası mülakat cevabı puanı.',
                    },
                    verdictLabel: {
                      type: Type.STRING,
                      description:
                        'Kısa değerlendirme başlığı, örn: "İyi Yaklaşım — Ölçülebilir Sonuç Eklenmeli".',
                    },
                    strengths: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Cevaptaki 2-3 güçlü nokta.',
                    },
                    improvements: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description:
                        'Cevapta eksik kalan ve geliştirilmesi gereken 2-3 nokta.',
                    },
                    idealAnswerExample: {
                      type: Type.STRING,
                      description:
                        'Adayın kendi iş tecrübelerine dayanarak 1. tekil şahısla yazılmış örnek ideal mülakat cevabı.',
                    },
                  },
                  required: [
                    'score',
                    'verdictLabel',
                    'strengths',
                    'improvements',
                    'idealAnswerExample',
                  ],
                },
                nextQuestion: {
                  type: Type.STRING,
                  description:
                    'Sıradaki sektörel ve iş tecrübesi odaklı mülakat sorusu.',
                },
                nextQuestionCategory: {
                  type: Type.STRING,
                  description: 'Sıradaki sorunun kategorisi.',
                },
                nextQuestionHint: {
                  type: Type.STRING,
                  description: 'Sıradaki soru için kısa cevaplama ipucu.',
                },
              },
              required: [
                'evaluation',
                'nextQuestion',
                'nextQuestionCategory',
                'nextQuestionHint',
              ],
            },
          },
        },
        { timeoutMs: 28000 }
      );

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Interview Error',
        'Mülakat analizi sırasında bir hata oluştu.'
      );
    }
  });

  // 7. Career Growth Map & Skill-Gap Analyzer (Compares career goals vs current CV, recommends online courses, events & certificates)
  app.post('/api/ai/career-roadmap', async (req, res) => {
    try {
      const {
        careerGoal = '',
        sector = 'Yazılım, Bilişim & Teknoloji',
        cvData,
      } = req.body as {
        careerGoal?: string;
        sector?: string;
        cvData: Record<string, unknown>;
      };

      if (!cvData) {
        return res
          .status(400)
          .json({ error: 'Analiz edilecek CV verisi bulunamadı.' });
      }

      const ai = getAIClient(req);

      const prompt = `Adayın Hedeflediği İş / Kariyer Hedefi: "${careerGoal || 'Stajyer / Yeni Mezun Uzman'}"
Hedeflenen Sektör: "${sector}"

Adayın Mevcut CV Verisi (Beceriler, İş/Staj Tecrübeleri, Projeler, Sertifikalar, Eğitim, Yabancı Dil):
${sanitizeCVForPrompt(cvData)}

Doğrulanmış Açık Kayıtlı Online Kurs, Etkinlik & Sertifika Platformları (URL olarak yalnızca bu gerçek platform linklerini kullan):
- BTK Akademi: https://www.btkakademi.gov.tr/portal/catalog
- Coursera Profesyonel Sertifikalar: https://www.coursera.org/professional-certificates
- Patika.dev Bootcamp & Kurslar: https://www.patika.dev/programs
- Coderspace Teknoloji Etkinlikleri & Bootcamp: https://coderspace.io/etkinlikler
- Youthall Staj & Kariyer Etkinlikleri: https://www.youthall.com/tr/events/
- Toptalent Kariyer & MT Programları: https://toptalent.co/kariyer-programlari
- Google Kariyer Sertifikaları: https://grow.google/intl/tr/certificates/
- Microsoft Learn Sertifika Yolu: https://learn.microsoft.com/tr-tr/training/
- AWS Skill Builder Bulut Eğitimleri: https://explore.skillbuilder.aws/
- edX Üniversite Sertifika Kursları: https://www.edx.org/
- TEKNOFEST Teknoloji Yarışmaları: https://www.teknofest.org/tr/yarismalar/
- TÜBİTAK BİDEB Burs & Proje Çağrıları: https://tubitak.gov.tr/tr/burslar/lisans-onlisans/burs-programlari

GÖREVİN:
1. Adayın girdiği iş/kariyer hedefi ("${careerGoal}") ve sektör ("${sector}") beklentileri ile mevcut CV'sindeki becerileri, projeleri, iş tecrübelerini ve sertifikaları karşılaştır.
2. overallMatchScore (0-100): Mevcut CV'nin bu iş hedefine hazır olma yüzdesini gerçekçi hesapla.
3. dimensionScores: 4 ana boyutta (1: "Teknik & Araç Yetkinliği", 2: "İş/Staj & Proje Derinliği", 3: "Sertifikasyon & Doğrulama", 4: "Sektörel & İletişim Yetkinliği") adayın mevcut puanı (currentScore: 0-100) ile hedef pozisyon için gereken puanı (targetScore: 80-95) belirle.
4. existingStrengths: CV'de halihazırda bulunan ve hedef pozisyona doğrudan katkı sağlayan 4-6 güçlü beceri/deneyimi listele.
5. missingSkills: Hedef pozisyon için CV'de EKSİK KALAN veya güçlendirilmesi gereken 5-6 spesifik beceriyi (skillName, category, currentLevel, targetLevel, priority: "Kritik" | "Yüksek" | "Önerilen", status: "missing" | "partial", reason) çıkar.
6. stages: Adayın eksik becerilerini adım adım tamamlaması için 3 aşamalı görsel bir "Kariyer Gelişim Haritası" (1. Aşama: Acil Beceri & Online Kurslar [0-1 Ay], 2. Aşama: Uygulamalı Proje & Sertifikasyon [1-3 Ay], 3. Aşama: Sektörel Etkinlik, Hackathon & Başvuru [3-6 Ay]) oluştur. Her aşamada somut online kurs (type: "course"), sertifika (type: "certificate") ve etkinlik/bootcamp (type: "event") önerileri ve gerçek URL'leri yer alsın.`;

      const response = await generateContentResilient(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen kıdemli bir Kariyer Gelişim Mimarısın. Adayın iş hedefleri ile mevcut CV’sini karşılaştırır, eksik kalan becerileri (skill gap) tespit eder ve bu eksikleri kapatacak online kurs, sertifika ve etkinliklerden oluşan görsel bir Kariyer Gelişim Haritası JSON verisi üretirsin.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              targetGoal: { type: Type.STRING },
              targetSector: { type: Type.STRING },
              overallMatchScore: { type: Type.NUMBER },
              matchSummary: { type: Type.STRING },
              dimensionScores: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    currentScore: { type: Type.NUMBER },
                    targetScore: { type: Type.NUMBER },
                  },
                  required: ['label', 'currentScore', 'targetScore'],
                },
              },
              existingStrengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skillName: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      description:
                        'Teknik Beceri | Sektörel Araç | Sertifikasyon | Deneyim & Proje | Yabancı Dil & İletişim',
                    },
                    currentLevel: { type: Type.NUMBER },
                    targetLevel: { type: Type.NUMBER },
                    priority: {
                      type: Type.STRING,
                      description: 'Kritik | Yüksek | Önerilen',
                    },
                    status: {
                      type: Type.STRING,
                      description: 'missing | partial | present',
                    },
                    reason: { type: Type.STRING },
                  },
                  required: [
                    'skillName',
                    'category',
                    'currentLevel',
                    'targetLevel',
                    'priority',
                    'status',
                    'reason',
                  ],
                },
              },
              stages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stageNumber: { type: Type.NUMBER },
                    title: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    focusSummary: { type: Type.STRING },
                    milestones: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    skillsToAcquire: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    recommendedResources: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          type: {
                            type: Type.STRING,
                            description: 'course | certificate | event',
                          },
                          provider: { type: Type.STRING },
                          targetSkill: { type: Type.STRING },
                          duration: { type: Type.STRING },
                          priority: {
                            type: Type.STRING,
                            description: 'Kritik | Yüksek | Önerilen',
                          },
                          url: { type: Type.STRING },
                          description: { type: Type.STRING },
                        },
                        required: [
                          'id',
                          'title',
                          'type',
                          'provider',
                          'targetSkill',
                          'duration',
                          'priority',
                          'url',
                          'description',
                        ],
                      },
                    },
                  },
                  required: [
                    'stageNumber',
                    'title',
                    'timeframe',
                    'focusSummary',
                    'milestones',
                    'skillsToAcquire',
                    'recommendedResources',
                  ],
                },
              },
            },
            required: [
              'targetGoal',
              'targetSector',
              'overallMatchScore',
              'matchSummary',
              'dimensionScores',
              'existingStrengths',
              'missingSkills',
              'stages',
            ],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Career Roadmap Error',
        'Kariyer gelişim haritası oluşturulurken bir hata oluştu.'
      );
    }
  });

  // 8. Job Posting Matcher & AI CV Keyword Optimizer (İlan Eşleştirme Modülü)
  app.post('/api/ai/job-match', async (req, res) => {
    try {
      const {
        jobPostingText = '',
        cvData,
        cvLanguage = 'tr',
      } = req.body as {
        jobPostingText: string;
        cvData: Record<string, unknown>;
        cvLanguage?: 'tr' | 'en';
      };

      if (!jobPostingText || !jobPostingText.trim()) {
        return res
          .status(400)
          .json({ error: 'Lütfen analiz edilecek iş ilanı metnini yapıştırın.' });
      }

      if (!cvData) {
        return res
          .status(400)
          .json({ error: 'Mevcut CV verisi bulunamadı.' });
      }

      const ai = getAIClient(req);
      const targetLang =
        cvLanguage === 'en' ? 'İngilizce (English)' : 'Türkçe';

      const prompt = `Adayın Mevcut CV Dili: ${targetLang}

Yapıştırılan Hedef İş İlanı Metni:
"""
${jobPostingText}
"""

Adayın Mevcut CV Verisi (Ünvan, Özet, İş/Staj Deneyimleri, Projeler, Beceriler, Sertifikalar, Eğitim):
${sanitizeCVForPrompt(cvData)}

GÖREVİN:
1. Yapıştırılan iş ilanındaki pozisyon adını (detectedJobTitle), şirket veya sektör bilgisini (detectedCompanyOrSector) ve ilanda aranan tüm kritik ATS anahtar kelimelerini (teknik beceriler, araçlar, sektörel yetkinlikler, metodolojiler) çıkar.
2. Mevcut CV ile iş ilanını karşılaştırarak gerçekçi bir ATS İlan Eşleşme Skoru (atsMatchScore: 0-100) ve kısa bir değerlendirme özeti (matchVerdict) üret.
3. matchedKeywords: İş ilanında geçen ve adayın mevcut CV'sinde halihazırda bulunan anahtar kelimeleri listele.
4. missingKeywords: İş ilanında aranan ancak adayın CV'sinde EKSİK olan veya yeterince vurgulanmayan 5-8 kritik anahtar kelimeyi (keyword, category: "Teknik Beceri" | "Araç & Teknoloji" | "Sektörel Yetkinlik" | "Sosyal & Yönetsel", importance: "Kritik" | "Yüksek" | "Önerilen", foundInCV: false, suggestion: bu kelimenin CV'de nasıl/nereye eklenmesi gerektiği) çıkar.
5. recommendedTitle: Adayın mevcut CV ünvanını (personal.title), bu iş ilanındaki pozisyon ve anahtar kelimelerle tam uyumlu hale getiren profesyonel ünvan önerisi (${targetLang} dilinde).
6. optimizedSummary: Adayın mevcut geçmişini koruyarak, ilandaki kritik anahtar kelimeleri doğal ve güçlü biçimde içeren, ATS taramasından yüksek puan alacak 2-3 cümlelik yeni bir "Hakkımda / Profil Özeti" paragrafı (${targetLang} dilinde).
7. recommendedSkillsToAdd: Adayın tek tıkla CV'sinin Beceriler bölümüne ekleyebileceği ilandaki en önemli 5-8 anahtar beceri etiketi.
8. experienceRewrites: Adayın CV'sindeki mevcut iş/staj deneyimlerinden (experience) veya projelerinden (projects) en az 2 tanesini seç; gerçeği çarpıtmadan ilandaki anahtar kelimeleri ve terminolojiyi kullanarak bu deneyim/proje için optimize edilmiş güçlü birer madde (optimizedBullet) yaz (${targetLang} dilinde).
9. actionableTips: Bu spesifik ilana başvurmadan önce CV'de yapılması gereken 3-4 somut optimizasyon tavsiyesi.`;

      const response = await generateContentResilient(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen kıdemli bir ATS (Applicant Tracking System) Algoritma Uzmanı ve Teknik İşe Alım Yöneticisisin. Kullanıcının yapıştırdığı iş ilanı metni ile mevcut CV’sini karşılaştırır, eksik anahtar kelimeleri tespit eder ve mevcut CV’yi ilandaki anahtar kelimelere göre optimize eden somut, tek tıkla uygulanabilir öneriler üretirsin.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedJobTitle: { type: Type.STRING },
              detectedCompanyOrSector: { type: Type.STRING },
              atsMatchScore: { type: Type.NUMBER },
              matchVerdict: { type: Type.STRING },
              matchedKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingKeywords: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    keyword: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      description:
                        'Teknik Beceri | Araç & Teknoloji | Sektörel Yetkinlik | Sosyal & Yönetsel',
                    },
                    importance: {
                      type: Type.STRING,
                      description: 'Kritik | Yüksek | Önerilen',
                    },
                    foundInCV: { type: Type.BOOLEAN },
                    suggestion: { type: Type.STRING },
                  },
                  required: [
                    'keyword',
                    'category',
                    'importance',
                    'foundInCV',
                    'suggestion',
                  ],
                },
              },
              recommendedTitle: { type: Type.STRING },
              optimizedSummary: { type: Type.STRING },
              recommendedSkillsToAdd: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              experienceRewrites: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    targetType: {
                      type: Type.STRING,
                      description: 'experience | project',
                    },
                    targetName: { type: Type.STRING },
                    originalSummary: { type: Type.STRING },
                    optimizedBullet: { type: Type.STRING },
                  },
                  required: [
                    'targetType',
                    'targetName',
                    'originalSummary',
                    'optimizedBullet',
                  ],
                },
              },
              actionableTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'detectedJobTitle',
              'detectedCompanyOrSector',
              'atsMatchScore',
              'matchVerdict',
              'matchedKeywords',
              'missingKeywords',
              'recommendedTitle',
              'optimizedSummary',
              'recommendedSkillsToAdd',
              'experienceRewrites',
              'actionableTips',
            ],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Job Match Error',
        'İş ilanı eşleştirme analizi sırasında bir hata oluştu.'
      );
    }
  });

  // 9. Interview Prep Module: Generates 5 tough interview questions + answering tips from CV & target job posting (supports SSE streaming)
  app.post('/api/ai/interview-prep', async (req, res) => {
    const wantsStream = Boolean(req.body?.stream);
    try {
      const {
        jobPostingText = '',
        cvData,
        cvLanguage = 'tr',
      } = req.body as {
        jobPostingText: string;
        cvData: Record<string, unknown>;
        cvLanguage?: 'tr' | 'en';
        stream?: boolean;
      };

      if (!jobPostingText || !jobPostingText.trim()) {
        return res.status(400).json({
          error: 'Lütfen hedeflediğiniz iş ilanının metnini veya pozisyon detaylarını yapıştırın.',
        });
      }

      if (!cvData) {
        return res.status(400).json({
          error: 'Mülakat hazırlığı için mevcut CV verisi bulunamadı.',
        });
      }

      const ai = getAIClient(req);

      const prompt = `Dil Tercihi: ${cvLanguage === 'en' ? 'İngilizce soru ve açıklamalar (ancak arayüz başlıklarıyla uyumlu net İngilizce)' : 'Türkçe'}

ADAYIN MEVCUT CV VERİSİ:
${sanitizeCVForPrompt(cvData)}

HEDEFLEDİĞİ İŞ İLANI METNİ:
"""
${jobPostingText}
"""

GÖREVİN:
Adayın CV'sindeki gerçek deneyimleri, projeleri, becerileri, eğitimi ve olası eksikleri ile hedeflediği bu iş ilanının beklentilerini derinlemesine karşılaştırarak **TAM OLARAK 5 ADET ZORLU MÜLAKAT SORUSU** ve her soru için kapsamlı cevaplama ipuçları üret:
1. Sorular sıradan ("Kendinizden bahseder misiniz?" gibi) olmamalı; mülakatçıların adayları gerçekten elediği, CV ile ilan arasındaki kesişimleri veya boşlukları sorgulayan, teknik derinlik, kriz/çatışma yönetimi, önceliklendirme, mimari/analitik karar alma ve rol motivasyonunu test eden 5 ZORLU soru olmalı.
2. Her soruda mutlaka adayın CV'sindeki somut bir deneyime/projeye/beceriye VEYA ilandaki kritik bir gereksinime doğrudan referans ver.
3. Her soru için:
   - id: 1'den 5'e kadar sıra numarası
   - question: Zorlu mülakat sorusu
   - category: Soru türü (örn. "Teknik Derinlik & Mimari", "CV-İlan Boşluk Testi", "STAR Davranışsal & Kriz", "Sektörel Vaka Analizi", "Stratejik Karar & Motivasyon")
   - difficulty: "Zor" | "Çok Zor" | "Kritik"
   - whyAsked: Mülakatçının bu soruyu sorarken arka planda neyi ölçmek istediğini açıklayan 1-2 net cümle
   - answeringTips: Adayın bu soruyu etkileyici biçimde nasıl cevaplaması gerektiğine dair 3 somut, uygulanabilir ipucu
   - starFramework: Adayın kendi CV'sinden uyarlayabileceği STAR çerçevesi (situation, task, action, result)
   - avoidPitfalls: Bu soruya cevap verirken kaçınılması gereken 2 yaygın hata/tuzak
   - sampleAnswerOutline: Adayın 1. tekil şahıs ("Ben...") ağzıyla kullanabileceği güçlü, özlü bir örnek cevap taslağı`;

      const genParams: Omit<GenerateContentParameters, 'model'> = {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen seçkin şirketlerde yüzlerce teknik ve yönetici mülakatı yürütmüş kıdemli bir Mülakat Koçu ve İşe Alım Direktörüsün. Adayın CV’si ile hedeflediği iş ilanını çapraz analiz ederek tam 5 adet zorlu, gerçekçi ve yüksek ayırt edicilikte mülakat sorusu ile stratejik cevaplama ipuçları üretirsin.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              targetRoleSummary: {
                type: Type.STRING,
                description: 'İlandan tespit edilen hedef pozisyon ve odak özeti.',
              },
              readinessNote: {
                type: Type.STRING,
                description:
                  'Adayın mevcut CV’sinin bu ilandaki zorlu mülakatlara karşı genel güçlü/hassas noktası (2 cümle).',
              },
              keyThemes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Mülakatta en çok test edilecek 3-4 ana yetkinlik teması.',
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.INTEGER },
                    question: { type: Type.STRING },
                    category: { type: Type.STRING },
                    difficulty: {
                      type: Type.STRING,
                      description: 'Zor | Çok Zor | Kritik',
                    },
                    whyAsked: { type: Type.STRING },
                    answeringTips: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    starFramework: {
                      type: Type.OBJECT,
                      properties: {
                        situation: { type: Type.STRING },
                        task: { type: Type.STRING },
                        action: { type: Type.STRING },
                        result: { type: Type.STRING },
                      },
                      required: ['situation', 'task', 'action', 'result'],
                    },
                    avoidPitfalls: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    sampleAnswerOutline: { type: Type.STRING },
                  },
                  required: [
                    'id',
                    'question',
                    'category',
                    'difficulty',
                    'whyAsked',
                    'answeringTips',
                    'starFramework',
                    'avoidPitfalls',
                    'sampleAnswerOutline',
                  ],
                },
              },
            },
            required: [
              'targetRoleSummary',
              'readinessNote',
              'keyThemes',
              'questions',
            ],
          },
        },
      };

      if (wantsStream) {
        initSSEStream(res);
        sendSSEEvent(res, 'status', {
          message: 'Voka CV ve iş ilanını analiz ediyor...',
        });
        const fullText = await generateContentStreamResilient(
          ai,
          genParams,
          (delta) => sendSSEEvent(res, 'chunk', { delta }),
          { firstChunkTimeoutMs: 12000 }
        );
        const parsed = cleanAndParseJSON(fullText);
        sendSSEEvent(res, 'done', { data: parsed });
        return res.end();
      }

      const response = await generateContentResilient(ai, genParams);
      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Interview Prep Error',
        'Mülakat hazırlık soruları üretilirken bir hata oluştu.',
        wantsStream
      );
    }
  });

  // 10. AI Cover Letter & HR Application Email + LinkedIn Message Generator
  app.post('/api/ai/cover-letter', async (req, res) => {
    try {
      const {
        cvData,
        jobPostingText = '',
        companyName = '',
        roleTitle = '',
        cvLanguage = 'tr',
        tone = 'profesyonel',
      } = req.body as {
        cvData: Record<string, unknown>;
        jobPostingText: string;
        companyName?: string;
        roleTitle?: string;
        cvLanguage?: 'tr' | 'en';
        tone?: 'profesyonel' | 'enerjik_ogrenci' | 'kurumsal';
      };

      if (!jobPostingText?.trim() && !roleTitle?.trim()) {
        return res.status(400).json({
          error: 'Lütfen hedeflediğiniz iş ilanı metnini veya pozisyon bilgisini girin.',
        });
      }

      const ai = getAIClient(req);
      const toneDesc: Record<string, string> = {
        profesyonel: 'Modern, özgüvenli, ölçülebilir sonuçlara odaklı profesyonel ton',
        enerjik_ogrenci: 'Öğrenmeye açık, dinamik, proje ve potansiyel odaklı genç yetenek tonu',
        kurumsal: 'Resmi, saygın, büyük kurum ve uluslararası şirket standartlarında kurumsal ton',
      };

      const prompt = `Dil: ${cvLanguage === 'en' ? 'İngilizce (Akıcı ve doğal profesyonel İngilizce)' : 'Türkçe (Akıcı, klişesiz ve doğal profesyonel Türkçe)'}
Ton: ${toneDesc[tone] || toneDesc.profesyonel}
Hedef Şirket: ${companyName || 'İlandan tespit et veya genel hitap kullan'}
Hedef Pozisyon: ${roleTitle || 'İlandan tespit et'}

ADAYIN CV VERİSİ:
${sanitizeCVForPrompt(cvData)}

HEDEF İŞ İLANI METNİ:
"""
${jobPostingText}
"""

GÖREVİN:
1. Adayın CV'sindeki GERÇEK deneyim, proje, eğitim, sertifika ve becerilerini ilanın aradığı niteliklerle eşleştirerek 1 A4 sayfasına kusursuz sığacak, etkileyici bir **Ön Yazı (Cover Letter)** yaz (3-4 güçlü paragraf, klişelerden uzak, somut kanıtlı).
2. Aynı başvuru için İK'ya veya işe alım sorumlusuna CV ekinde gönderilecek hazır **Başvuru E-postası** (emailSubject + emailBody) oluştur.
3. İşe alım uzmanına veya takım liderine LinkedIn üzerinden gönderilecek, 280 karakteri aşmayan vurucu bir **LinkedIn Kısa Mesajı** (linkedinMessage) yaz.`;

      const response = await generateContentResilient(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen kıdemli bir Kariyer Danışmanı ve İşe Alım İletişim Uzmanısın. Adayın gerçek CV verileri ile hedef iş ilanını birleştirerek özgün, ikna edici, tek A4 sayfasına uygun Ön Yazı, İK e-postası ve LinkedIn başvuru mesajı üretirsin.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              coverLetterTitle: { type: Type.STRING },
              salutation: { type: Type.STRING },
              paragraphs: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              closing: { type: Type.STRING },
              signOff: { type: Type.STRING },
              emailSubject: { type: Type.STRING },
              emailBody: { type: Type.STRING },
              linkedinMessage: { type: Type.STRING },
            },
            required: [
              'coverLetterTitle',
              'salutation',
              'paragraphs',
              'closing',
              'signOff',
              'emailSubject',
              'emailBody',
              'linkedinMessage',
            ],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Cover Letter Error',
        'Ön yazı ve başvuru e-postası oluşturulurken bir hata oluştu.'
      );
    }
  });

  // 11. AI Existing CV Parser (PDF, Word .docx via Mammoth, Image, or Text -> Structured CVData)
  app.post('/api/ai/parse-cv', async (req, res) => {
    try {
      const {
        fileBase64,
        mimeType = 'application/pdf',
        fileName = 'cv.pdf',
      } = req.body as {
        fileBase64: string;
        mimeType: string;
        fileName?: string;
      };

      if (!fileBase64) {
        return res
          .status(400)
          .json({ error: 'Lütfen içe aktarılacak bir CV dosyası seçin.' });
      }

      const cleanBase64 = fileBase64.includes(',')
        ? fileBase64.split(',')[1]
        : fileBase64;
      const ai = getAIClient(req);

      const lowerName = fileName.toLowerCase();
      const isDocx =
        mimeType.includes('wordprocessingml') ||
        lowerName.endsWith('.docx');
      const isPlainText =
        mimeType.startsWith('text/') || lowerName.endsWith('.txt');

      const extractionInstructions = `Bu özgeçmiş (CV) belgesindeki TÜM bilgileri eksiksiz, doğru ve yapılandırılmış JSON olarak çıkar.
Kurallar:
- Belgede olmayan bilgileri uydurma; eksik alanları boş string ("") bırak.
- Deneyim ve proje açıklamalarını madde işaretli ("• ...") satırlar halinde düzenli tut.
- Becerileri mantıklı kategorilere (örn. "Programlama Dilleri", "Araçlar & Teknolojiler", "Yetkinlikler") ayır.
- Sertifikaları (varsa hepsini) eksiksiz çıkar ve issuer/date bilgilerini doldur.
- Yabancı diller için 1-5 arası tahmini levelScore belirle (Ana Dil: 5, C1/İleri: 4, B2/Orta-Üst: 3, B1/Orta: 2, A1-A2/Başlangıç: 1).`;

      let contents: GenerateContentParameters['contents'];

      if (isDocx) {
        const buffer = Buffer.from(cleanBase64, 'base64');
        const extracted = await mammoth.extractRawText({ buffer });
        const rawText = extracted.value?.trim();
        if (!rawText) {
          return res.status(400).json({
            error: 'Word (.docx) dosyasından okunabilir metin çıkarılamadı.',
          });
        }
        contents = `${extractionInstructions}\n\nCV METNİ:\n"""\n${rawText}\n"""`;
      } else if (isPlainText) {
        const rawText = Buffer.from(cleanBase64, 'base64').toString('utf-8').trim();
        contents = `${extractionInstructions}\n\nCV METNİ:\n"""\n${rawText}\n"""`;
      } else {
        // PDF or Image -> Multimodal Gemini inlineData
        contents = {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'application/pdf',
                data: cleanBase64,
              },
            },
            { text: extractionInstructions },
          ],
        };
      }

      const response = await generateContentResilient(ai, {
        contents,
        config: {
          systemInstruction:
            'Sen yüksek doğruluklu bir ATS CV Ayrıştırıcısısın (Resume Parser). PDF, Word veya görsel CV belgelerindeki tüm alanları eksiksiz biçimde yapılandırılmış JSON şemasına dönüştürürsün.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguage: {
                type: Type.STRING,
                description: 'tr veya en',
              },
              personal: {
                type: Type.OBJECT,
                properties: {
                  fullName: { type: Type.STRING },
                  title: { type: Type.STRING },
                  email: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  location: { type: Type.STRING },
                  website: { type: Type.STRING },
                  linkedin: { type: Type.STRING },
                  github: { type: Type.STRING },
                },
                required: ['fullName', 'title', 'email', 'phone', 'location'],
              },
              summary: { type: Type.STRING },
              education: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    school: { type: Type.STRING },
                    degree: { type: Type.STRING },
                    department: { type: Type.STRING },
                    startDate: { type: Type.STRING },
                    endDate: { type: Type.STRING },
                    gpa: { type: Type.STRING },
                    location: { type: Type.STRING },
                    coursework: { type: Type.STRING },
                    achievements: { type: Type.STRING },
                  },
                  required: ['school', 'degree', 'department'],
                },
              },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    company: { type: Type.STRING },
                    role: { type: Type.STRING },
                    type: { type: Type.STRING },
                    startDate: { type: Type.STRING },
                    endDate: { type: Type.STRING },
                    location: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['company', 'role', 'description'],
                },
              },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    technologies: { type: Type.STRING },
                    link: { type: Type.STRING },
                    date: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['name', 'description'],
                },
              },
              skills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    items: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['category', 'items'],
                },
              },
              languages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    language: { type: Type.STRING },
                    proficiency: { type: Type.STRING },
                    levelScore: { type: Type.NUMBER },
                  },
                  required: ['language', 'proficiency', 'levelScore'],
                },
              },
              certificates: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    issuer: { type: Type.STRING },
                    date: { type: Type.STRING },
                    credentialId: { type: Type.STRING },
                  },
                  required: ['name', 'issuer'],
                },
              },
              activities: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    organization: { type: Type.STRING },
                    role: { type: Type.STRING },
                    date: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['organization', 'role'],
                },
              },
            },
            required: [
              'detectedLanguage',
              'personal',
              'summary',
              'education',
              'experience',
              'projects',
              'skills',
              'languages',
              'certificates',
              'activities',
            ],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Parse CV Error',
        'CV dosyası ayrıştırılırken bir hata oluştu.'
      );
    }
  });

  // 12. AI ATS Radar One-Click Text & Passive Verb Fixer
  app.post('/api/ai/ats-fix', async (req, res) => {
    try {
      const {
        originalText,
        issueTitle,
        issueDetail,
        section = 'experience',
        cvLanguage = 'tr',
      } = req.body as {
        originalText: string;
        issueTitle: string;
        issueDetail: string;
        section?: string;
        cvLanguage?: 'tr' | 'en';
      };

      if (!originalText?.trim()) {
        return res
          .status(400)
          .json({ error: 'Düzeltilecek metin bulunamadı.' });
      }

      const ai = getAIClient(req);
      const prompt = `Dil: ${cvLanguage === 'en' ? 'İngilizce' : 'Türkçe'}
CV Bölümü: ${section}
Tespit Edilen ATS / Yazım / Pasif Fiil Sorunu: ${issueTitle}
Sorun Detayı: ${issueDetail}

ORİJİNAL METİN:
"""
${originalText}
"""

GÖREVİN:
Bu metni ATS uyumlu, yazım hatasız, pasif fiillerden ("yaptım/ettim/yardım ettim" gibi) arındırılmış, güçlü eylem fiilleriyle ("geliştirdim, optimize ettim, tasarladım, yönettim") ve mümkünse gerçekçi ölçülebilir etki vurgusuyla yeniden yaz. Gerçek dışı yeni şirket/teknoloji uydurma, sadece mevcut içeriği profesyonel ve keskin hale getir. Madde işaretli ("• ") yapıyı koru.`;

      const response = await generateContentResilient(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen kıdemli bir ATS CV Editörüsün. Zayıf fiilleri, yazım hatalarını ve belirsiz ifadeleri güçlü, ölçülebilir ve ATS dostu CV cümlelerine dönüştürürsün.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fixedText: { type: Type.STRING },
              changeSummary: { type: Type.STRING },
            },
            required: ['fixedText', 'changeSummary'],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text);
      return res.json(parsed);
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI ATS Fix Error',
        'ATS otomatik düzeltme sırasında hata oluştu.'
      );
    }
  });

  // 14. Dedicated Interactive Sectoral Competency & Market Trend Radar Analysis Endpoint
  app.post('/api/ai/sector-competency-analysis', async (req, res) => {
    try {
      const {
        cvData,
        targetRole = '',
        customSector = '',
        cvLanguage = 'tr',
      } = req.body as {
        cvData?: Record<string, unknown>;
        targetRole?: string;
        customSector?: string;
        cvLanguage?: 'tr' | 'en';
      };

      if (!cvData || typeof cvData !== 'object') {
        return res
          .status(400)
          .json({ error: 'Özgeçmiş verisi eksik veya geçersiz.' });
      }

      const ai = getAIClient(req);
      const personalObj =
        (cvData.personal as Record<string, string> | undefined) || {};
      const educationArr = Array.isArray(cvData.education)
        ? (cvData.education as Record<string, string>[])
        : [];
      const skillsArr = Array.isArray(cvData.skills)
        ? (cvData.skills as { category?: string; items?: string[] }[])
        : [];
      const extractedSkills = skillsArr
        .flatMap((g) => (Array.isArray(g?.items) ? g.items : []))
        .map((s) => String(s || '').trim())
        .filter(Boolean);

      const resolvedSector =
        customSector.trim() ||
        targetRole.trim() ||
        personalObj.title?.trim() ||
        educationArr[0]?.degree?.trim() ||
        'Yazılım & Teknoloji';

      const liveMarket = await getLiveSectorTrendContext(
        ai,
        resolvedSector,
        extractedSkills
      );

      const prompt = `Aşağıdaki adayın özgeçmiş verilerini "${resolvedSector}" sektörü/pozisyonu için 2025-2026 güncel iş piyasası trendleriyle kıyaslayarak kapsamlı bir "Sektörel Yetkinlik Analizi" ve 6 eksenli Radar Grafiği verisi üret.

Adayın Özgeçmişi (JSON):
${sanitizeCVForPrompt(cvData)}

Hedef Sektör / Pozisyon: ${resolvedSector}
CV Dili: ${cvLanguage === 'en' ? 'İngilizce' : 'Türkçe'}

Güncel Piyasa Araştırması Özeti (Web Kaynaklı):
${
  liveMarket.marketBriefing ||
  `"${resolvedSector}" alanı için 2025-2026 Türkiye ve global iş piyasası işe alım trendlerini temel al.`
}

ZORUNLU KURALLAR:
1. "radarAxes" dizisi TAM OLARAK 6 eksen içermelidir:
   - "Teknik & Alan Yetkinliği"
   - "Sektörel Araçlar"
   - "Proje & Somut Çıktı"
   - "Metodoloji & Süreç"
   - "Veri & Analitik"
   - "İletişim & Marka"
2. Her eksende:
   - "cvScore" (0-100): Adayın gerçek özgeçmişindeki beceri, deneyim, proje ve sertifikalara dayanan dürüst puan. Boş/eksik alanlara şişirme puan verme.
   - "marketTrendScore" (0-100): Güncel iş ilanlarında bu eksenin piyasa ortalama beklenti puanı (genellikle 68-92).
   - "topPerformerScore" (0-100): Sektörde en hızlı işe giren ilk %10 aday profilinin benchmark puanı (marketTrendScore'dan 6-14 puan yüksek, max 98).
   - "trendDirection": "Yükselişte" | "Yüksek Talep" | "Standart"
   - "insight": Bu eksendeki CV durumu ile piyasa trendi arasındaki farkı açıklayan 1-2 cümlelik net yorum (Türkçe).
   - "matchedEvidence": Adayın CV'sinde bu ekseni destekleyen en fazla 4 somut beceri/proje/sertifika adı (yoksa boş dizi []).
3. "trendingCompetencies" dizisi 7-8 adet spesifik, piyasada güncel talep gören yetkinlik/araç içermelidir:
   - "inUserCV": Adayın CV'sinde bu yetkinlik gerçekten geçiyorsa true, geçmiyorsa false (hem eksik hem mevcut beceriler dengeli olsun).
   - "marketDemandScore" (0-100): Güncel piyasa talep yoğunluğu.
   - "growthSignal": "Hızla Yükselen" | "Yüksek Talep" | "Temel Gereksinim"
   - "impactOnAxis": Yukarıdaki 6 radar ekseninden hangisini doğrudan güçlendirdiği.
   - "marketNote": İşverenlerin bunu neden aradığına dair kısa, somut Türkçe açıklama.
4. "strategicRecommendations" dizisi tam 3 adet yüksek etkili, uygulanabilir gelişim önerisi içersin.`;

      const response = await generateContentResilient(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'Sen veri odaklı, objektif bir Kıdemli İş Gücü Analisti ve Kariyer Stratejistisin. Özgeçmiş yetkinliklerini güncel iş piyasası trendleriyle dürüst, ölçülebilir ve somut kanıtlara dayalı şekilde karşılaştırırsın. Tüm açıklamaları doğal, net ve profesyonel Türkçe yazarsın.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sectorTitle: { type: Type.STRING },
              overallMarketAlignment: { type: Type.NUMBER },
              executiveSummary: { type: Type.STRING },
              radarAxes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    axis: { type: Type.STRING },
                    cvScore: { type: Type.NUMBER },
                    marketTrendScore: { type: Type.NUMBER },
                    topPerformerScore: { type: Type.NUMBER },
                    trendDirection: { type: Type.STRING },
                    insight: { type: Type.STRING },
                    matchedEvidence: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    'axis',
                    'cvScore',
                    'marketTrendScore',
                    'topPerformerScore',
                    'trendDirection',
                    'insight',
                    'matchedEvidence',
                  ],
                },
              },
              trendingCompetencies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    category: { type: Type.STRING },
                    marketDemandScore: { type: Type.NUMBER },
                    growthSignal: { type: Type.STRING },
                    inUserCV: { type: Type.BOOLEAN },
                    impactOnAxis: { type: Type.STRING },
                    marketNote: { type: Type.STRING },
                  },
                  required: [
                    'skill',
                    'category',
                    'marketDemandScore',
                    'growthSignal',
                    'inUserCV',
                    'impactOnAxis',
                    'marketNote',
                  ],
                },
              },
              strategicRecommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    expectedBoost: { type: Type.STRING },
                  },
                  required: ['title', 'detail', 'expectedBoost'],
                },
              },
            },
            required: [
              'sectorTitle',
              'overallMarketAlignment',
              'executiveSummary',
              'radarAxes',
              'trendingCompetencies',
              'strategicRecommendations',
            ],
          },
        },
      });

      const parsed = cleanAndParseJSON(response.text) as Record<
        string,
        unknown
      >;
      const clamp = (n: unknown, fallback = 55) => {
        const v = Number(n);
        if (!Number.isFinite(v)) return fallback;
        return Math.max(0, Math.min(100, Math.round(v)));
      };

      const rawAxes = Array.isArray(parsed.radarAxes) ? parsed.radarAxes : [];
      const radarAxes = rawAxes.slice(0, 6).map((item: unknown) => {
        const r = (item || {}) as Record<string, unknown>;
        const marketScore = clamp(r.marketTrendScore, 78);
        return {
          axis: String(r.axis || 'Yetkinlik'),
          cvScore: clamp(r.cvScore, 45),
          marketTrendScore: marketScore,
          topPerformerScore: Math.max(
            marketScore + 4,
            clamp(r.topPerformerScore, Math.min(96, marketScore + 10))
          ),
          trendDirection: String(r.trendDirection || 'Yüksek Talep'),
          insight: String(r.insight || ''),
          matchedEvidence: Array.isArray(r.matchedEvidence)
            ? r.matchedEvidence.map((e) => String(e || '')).filter(Boolean).slice(0, 5)
            : [],
        };
      });

      const rawCompetencies = Array.isArray(parsed.trendingCompetencies)
        ? parsed.trendingCompetencies
        : [];
      const trendingCompetencies = rawCompetencies
        .slice(0, 10)
        .map((item: unknown) => {
          const c = (item || {}) as Record<string, unknown>;
          return {
            skill: String(c.skill || '').trim(),
            category: String(c.category || 'Sektörel').trim(),
            marketDemandScore: clamp(c.marketDemandScore, 78),
            growthSignal: String(c.growthSignal || 'Yüksek Talep'),
            inUserCV: Boolean(c.inUserCV),
            impactOnAxis: String(c.impactOnAxis || 'Teknik & Alan Yetkinliği'),
            marketNote: String(c.marketNote || ''),
          };
        })
        .filter((c) => Boolean(c.skill));

      const rawRecs = Array.isArray(parsed.strategicRecommendations)
        ? parsed.strategicRecommendations
        : [];
      const strategicRecommendations = rawRecs.slice(0, 4).map((item: unknown) => {
        const rec = (item || {}) as Record<string, unknown>;
        return {
          title: String(rec.title || '').trim(),
          detail: String(rec.detail || '').trim(),
          expectedBoost: String(rec.expectedBoost || '+10 puan').trim(),
        };
      });

      return res.json({
        sectorTitle: String(parsed.sectorTitle || resolvedSector),
        overallMarketAlignment: clamp(parsed.overallMarketAlignment, 58),
        executiveSummary: String(parsed.executiveSummary || ''),
        radarAxes,
        trendingCompetencies,
        strategicRecommendations,
        sources: liveMarket.sources,
        analyzedAt: new Date().toISOString(),
      });
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Sector Competency Analysis Error',
        'Sektörel yetkinlik analizi yapılırken bir hata oluştu.'
      );
    }
  });

  // 15. Voice-Controlled Mock Interview Endpoint (Job Posting + CV Grounded Session & Instant Evaluation, supports SSE streaming)
  app.post('/api/ai/mock-interview', async (req, res) => {
    const wantsStream = Boolean(req.body?.stream);
    try {
      const {
        action,
        jobPostingText = '',
        cvData,
        cvLanguage = 'tr',
        difficulty = 'normal',
        persona = 'exec_mentor',
        tone = 'balanced',
        accent = 'tr-istanbul',
        question,
        questionCategory = '',
        candidateAnswer = '',
        questionIndex = 1,
        totalQuestions = 5,
      } = req.body as {
        action?: 'start_session' | 'evaluate_answer';
        jobPostingText?: string;
        cvData?: Record<string, unknown>;
        cvLanguage?: 'tr' | 'en';
        difficulty?: 'destekleyici' | 'normal' | 'zorlu';
        persona?:
          | 'hr_director'
          | 'tech_lead'
          | 'startup_founder'
          | 'exec_mentor'
          | 'consulting_partner';
        tone?: 'soft' | 'balanced' | 'formal' | 'energetic' | 'challenging';
        accent?: 'tr-istanbul' | 'tr-warm' | 'en-us' | 'en-uk' | 'en-intl';
        question?: string;
        questionCategory?: string;
        candidateAnswer?: string;
        questionIndex?: number;
        totalQuestions?: number;
        stream?: boolean;
      };

      if (!jobPostingText.trim()) {
        return res.status(400).json({
          error: 'Lütfen önce bir iş ilanı seçin veya ilan metnini yapıştırın.',
        });
      }
      if (!cvData || typeof cvData !== 'object') {
        return res
          .status(400)
          .json({ error: 'Özgeçmiş verisi eksik veya okunamadı.' });
      }

      const ai = getAIClient(req);
      const difficultyMap: Record<string, string> = {
        destekleyici:
          'Destekleyici ve öğretici mülakatçı tonu; temel beceri ve potansiyel odaklı net sorular.',
        normal:
          'Gerçekçi, dengeli ve profesyonel İK + Teknik Ekip Lideri mülakat tonu.',
        zorlu:
          'Sorgulayıcı, derin teknik/vaka detayları ve baskı altında netlik arayan zorlu mülakat tonu.',
      };

      const personaDirectiveMap: Record<string, string> = {
        hr_director:
          'Kurumsal İK Direktörü: Yetkinlik bazlı, kurumsal kültür uyumuna, ekip çalışmasına ve STAR yapısına odaklanan ölçülü, yapılandırılmış bir üslup kullan.',
        tech_lead:
          'Kıdemli Teknik Lider (CTO / Engineering Lead): Teknik derinliği, mimari trade-off kararlarını, ölçeklenebilirliği ve somut proje metriklerini sorgulayan analitik bir üslup kullan.',
        startup_founder:
          'Startup Kurucusu / Ürün Lideri: Hızlı inisiyatif alma, sıfırdan ürün çıkarma, belirsizlik yönetimi ve yüksek sahiplenme odağında enerjik ve doğrudan bir üslup kullan.',
        exec_mentor:
          'Destekleyici Kariyer Koçu (Voka): Adayın heyecanını azaltan, potansiyelini ortaya çıkaran sıcak, yol gösterici ve stratejik bir üslup kullan.',
        consulting_partner:
          'Global Strateji & Yönetim Partneri: Vaka analizi, üst düzey iş etkisi, yapılandırılmış düşünme (MECE) ve yönetici iletişimi bekleyen keskin, prestijli bir üslup kullan.',
      };

      const toneDirectiveMap: Record<string, string> = {
        soft: 'Yumuşak, rahatlatıcı ve empatik bir dil kullan.',
        balanced: 'Doğal, dengeli ve profesyonel bir dil kullan.',
        formal: 'Kurumsal, resmi ve ölçülü (siz diliyle) hitap et.',
        energetic: 'Enerjik, motive edici ve dinamik bir dil kullan.',
        challenging: 'Keskin, sorgulayıcı ve yüksek standartlı bir dil kullan.',
      };

      const isEnglishInterview =
        accent === 'en-us' || accent === 'en-uk' || cvLanguage === 'en';
      const languageDirective =
        accent === 'en-uk'
          ? 'Mülakat açılışı, sorular ve sesli geri bildirim doğal British English (İngiliz İngilizcesi) kurumsal üslubuyla yazılmalı; ipuçları ve güçlü/gelişim maddeleri kullanıcının rahat anlaması için Türkçe olabilir veya İngilizce terimler içerebilir.'
          : accent === 'en-us'
          ? 'Mülakat açılışı, sorular ve sesli geri bildirim doğal American English (Amerikan İngilizcesi) kurumsal üslubuyla yazılmalı.'
          : isEnglishInterview
          ? 'Mülakat açılışı, sorular ve sesli geri bildirim akıcı global iş İngilizcesiyle yazılmalı.'
          : 'Mülakat açılışı, sorular ve sesli geri bildirim tamamen doğal, akıcı ve sesli okunmaya uygun Türkçe olmalı.';

      const activePersonaDirective =
        personaDirectiveMap[persona] || personaDirectiveMap.exec_mentor;
      const activeToneDirective =
        toneDirectiveMap[tone] || toneDirectiveMap.balanced;
      const cleanCvJson = sanitizeCVForPrompt(cvData);

      if (action === 'start_session') {
        const prompt = `Adayın Özgeçmişi (JSON):
${cleanCvJson}

Seçilen İş İlanı Metni:
${jobPostingText.trim().slice(0, 4500)}

Mülakat Zorluk Seviyesi: ${difficultyMap[difficulty] || difficultyMap.normal}
Aktif Mülakatçı Personası: ${activePersonaDirective}
Konuşma Tonu Tercihi: ${activeToneDirective}
Dil & Aksan Yönergesi: ${languageDirective}

GÖREVİN:
Bu iş ilanı ile adayın mevcut CV içeriğini doğrudan kesiştirerek, seçili mülakatçı personasının karakteriyle sesli olarak sorulmaya uygun 5 soruluk gerçekçi bir "Mock Mülakat" oturumu oluştur.
KURALLAR:
1. "roleTitle": İlandan çıkarılan net pozisyon başlığı (örn. "Junior Full-Stack Yazılım Mühendisi").
2. "openingGreeting": Seçili mülakatçı personasının kimliğiyle adaya adıyla (CV'de varsa) hitap ettiği, pozisyonu belirttiği ve 5 soruluk sesli mülakatı başlatan 2 cümlelik sesli açılış metni.
3. "questions": TAM OLARAK 5 adet mülakat sorusu:
   - Soru 1: Isınma & Kendini Tanıtma + İlan-CV uyumu
   - Soru 2: CV'deki somut bir proje, staj veya deneyime doğrudan atıf yapan teknik/uygulamalı soru
   - Soru 3: İş ilanındaki kritik bir teknik veya sektörel gereksinimi ölçen soru
   - Soru 4: STAR tekniğiyle cevaplanması gereken davranışsal / kriz yönetimi sorusu
   - Soru 5: Stratejik düşünme, vaka veya pozisyonda ilk 90 gün vizyon sorusu
   - Her soru sesli okunmaya uygun, tek nefeste anlaşılır ve seçili mülakatçı personasının tarzına birebir uygun olmalı.
   - Her soruda "starHint" (adaya sesli "İpucu ver" dediğinde okunacak 1-2 cümlelik somut tüyo) ve "focusArea" (ör. "CV Proje Derinliği", "Teknik Yeterlilik", "STAR Davranışsal") bulunsun.`;

        const genParams: Omit<GenerateContentParameters, 'model'> = {
          contents: prompt,
          config: {
            systemInstruction: `Sen şu personayı birebir canlandıran kıdemli bir AI Mülakatçısın: ${activePersonaDirective} ${activeToneDirective} Adayın gerçek CV içeriği ile seçtiği iş ilanını birebir harmanlayarak sesli okunmaya akıcı ve gerçekçi mülakat soruları üretirsin.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                roleTitle: { type: Type.STRING },
                openingGreeting: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.INTEGER },
                      category: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                      question: { type: Type.STRING },
                      starHint: { type: Type.STRING },
                    },
                    required: [
                      'id',
                      'category',
                      'focusArea',
                      'question',
                      'starHint',
                    ],
                  },
                },
              },
              required: ['roleTitle', 'openingGreeting', 'questions'],
            },
          },
        };

        let rawResponseText = '';
        if (wantsStream) {
          initSSEStream(res);
          sendSSEEvent(res, 'status', {
            message: 'Voka mülakat oturumunuzu ve sorularınızı hazırlıyor...',
          });
          rawResponseText = await generateContentStreamResilient(
            ai,
            genParams,
            (delta) => sendSSEEvent(res, 'chunk', { delta }),
            { firstChunkTimeoutMs: 11000 }
          );
        } else {
          const response = await generateContentResilient(ai, genParams, {
            timeoutMs: 28000,
          });
          rawResponseText = response.text ?? '';
        }

        const parsed = cleanAndParseJSON(rawResponseText) as Record<
          string,
          unknown
        >;
        const rawQuestions = Array.isArray(parsed.questions)
          ? parsed.questions
          : [];
        const questions = rawQuestions.slice(0, 5).map((q: unknown, idx) => {
          const item = (q || {}) as Record<string, unknown>;
          return {
            id: idx + 1,
            category: String(item.category || 'Mülakat Sorusu'),
            focusArea: String(item.focusArea || 'Pozisyon Uyumu'),
            question: String(item.question || '').trim(),
            starHint: String(item.starHint || '').trim(),
          };
        });

        if (questions.length === 0) {
          throw new Error('Mock mülakat soruları oluşturulamadı.');
        }

        const payload = {
          roleTitle: String(parsed.roleTitle || 'Hedef Pozisyon'),
          openingGreeting: String(
            parsed.openingGreeting ||
              'Merhaba, sesli mock mülakatımıza hoş geldiniz. Hazırsanız ilk sorumuzla başlayalım.'
          ),
          questions,
        };

        if (wantsStream) {
          sendSSEEvent(res, 'done', { data: payload });
          return res.end();
        }
        return res.json(payload);
      }

      if (action === 'evaluate_answer') {
        if (!question?.trim() || !candidateAnswer?.trim()) {
          return res.status(400).json({
            error: 'Değerlendirme için mülakat sorusu ve aday yanıtı gereklidir.',
          });
        }

        const prompt = `Seçilen İş İlanı:
${jobPostingText.trim().slice(0, 3200)}

Adayın Özgeçmişi (JSON):
${cleanCvJson}

Mülakat Aşaması: Soru ${questionIndex}/${totalQuestions} (${questionCategory || 'Genel'})
Sorulan Soru: "${question}"
Adayın Verdiği Yanıt: "${candidateAnswer.trim().slice(0, 3000)}"
Mülakat Seviyesi: ${difficultyMap[difficulty] || difficultyMap.normal}
Aktif Mülakatçı Personası: ${activePersonaDirective}
Konuşma Tonu: ${activeToneDirective}
Dil & Aksan Yönergesi: ${languageDirective}

GÖREVİN:
Adayın yanıtını seçilen iş ilanı kriterleri ve CV'sindeki gerçek bilgilerle kıyaslayarak, seçili mülakatçı personasının bakış açısıyla anında, dürüst, yapıcı ve ölçülebilir şekilde değerlendir:
1. "overallScore" (0-100): Genel mülakat yanıt puanı (çok kısa/alakasız yanıtlar 15-40, ortalama 55-74, güçlü ve STAR destekli yanıtlar 78-96).
2. "verdictLabel": Kısa değerlendirme etiketi (ör. "Güçlü & İkna Edici", "İyi Temel — Detay Eklenmeli", "Geliştirilmeli").
3. "instantSpokenFeedback": Mülakatçının adaya hemen sesli okuyacağı 2-3 cümlelik akıcı, seçili persona ve dil/aksan tercihine uygun geri bildirim (önce güçlü yön, sonra en kritik 1 geliştirme noktası).
4. "subScores":
   - "relevance" (0-100): İş ilanı ve sorunun özüne uygunluk
   - "starStructure" (0-100): Somut örnek, aksiyon ve ölçülebilir sonuç (STAR) kullanımı
   - "cvAlignment" (0-100): CV'deki gerçek deneyim/proje/becerilerle tutarlılık
   - "clarity" (0-100): Anlatım netliği, akıcılık ve profesyonel dil
5. "strengths": 2-3 adet somut güçlü nokta.
6. "improvements": 2-3 adet somut geliştirme önerisi.
7. "improvedSampleAnswer": Adayın gerçek CV verisini kullanarak bu soruya verebileceği 2-3 cümlelik çok daha güçlü örnek yanıt.
8. "followUpTip": Bir sonraki soru için 1 cümlelik pratik taktik.`;

        const genParams: Omit<GenerateContentParameters, 'model'> = {
          contents: prompt,
          config: {
            systemInstruction: `Sen şu personayı canlandıran objektif ve yapıcı bir Kıdemli Mülakat Koçusun: ${activePersonaDirective} ${activeToneDirective} Adayın sözlü yanıtlarını iş ilanı beklentileri ve CV gerçekleriyle kıyaslayıp net puan, somut iyileştirme ve akıcı sesli geri bildirim üretirsin.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overallScore: { type: Type.NUMBER },
                verdictLabel: { type: Type.STRING },
                instantSpokenFeedback: { type: Type.STRING },
                subScores: {
                  type: Type.OBJECT,
                  properties: {
                    relevance: { type: Type.NUMBER },
                    starStructure: { type: Type.NUMBER },
                    cvAlignment: { type: Type.NUMBER },
                    clarity: { type: Type.NUMBER },
                  },
                  required: [
                    'relevance',
                    'starStructure',
                    'cvAlignment',
                    'clarity',
                  ],
                },
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                improvements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                improvedSampleAnswer: { type: Type.STRING },
                followUpTip: { type: Type.STRING },
              },
              required: [
                'overallScore',
                'verdictLabel',
                'instantSpokenFeedback',
                'subScores',
                'strengths',
                'improvements',
                'improvedSampleAnswer',
                'followUpTip',
              ],
            },
          },
        };

        let rawResponseText = '';
        if (wantsStream) {
          initSSEStream(res);
          sendSSEEvent(res, 'status', {
            message: 'Voka yanıtınızı puanlıyor ve geri bildirim yazıyor...',
          });
          rawResponseText = await generateContentStreamResilient(
            ai,
            genParams,
            (delta) => sendSSEEvent(res, 'chunk', { delta }),
            { firstChunkTimeoutMs: 11000 }
          );
        } else {
          const response = await generateContentResilient(ai, genParams, {
            timeoutMs: 28000,
          });
          rawResponseText = response.text ?? '';
        }

        const parsed = cleanAndParseJSON(rawResponseText) as Record<
          string,
          unknown
        >;
        const clamp = (n: unknown, fallback = 65) => {
          const v = Number(n);
          return Number.isFinite(v)
            ? Math.max(0, Math.min(100, Math.round(v)))
            : fallback;
        };
        const rawSub = (parsed.subScores || {}) as Record<string, unknown>;

        const payload = {
          overallScore: clamp(parsed.overallScore, 68),
          subScores: {
            relevance: clamp(rawSub.relevance, 70),
            starStructure: clamp(rawSub.starStructure, 62),
            cvAlignment: clamp(rawSub.cvAlignment, 70),
            clarity: clamp(rawSub.clarity, 72),
          },
          verdictLabel: String(parsed.verdictLabel || 'Değerlendirildi'),
          instantSpokenFeedback: String(parsed.instantSpokenFeedback || ''),
          strengths: Array.isArray(parsed.strengths)
            ? parsed.strengths.map((s) => String(s)).filter(Boolean).slice(0, 4)
            : [],
          improvements: Array.isArray(parsed.improvements)
            ? parsed.improvements
                .map((s) => String(s))
                .filter(Boolean)
                .slice(0, 4)
            : [],
          improvedSampleAnswer: String(parsed.improvedSampleAnswer || ''),
          followUpTip: String(parsed.followUpTip || ''),
        };

        if (wantsStream) {
          sendSSEEvent(res, 'done', { data: payload });
          return res.end();
        }
        return res.json(payload);
      }

      return res
        .status(400)
        .json({ error: 'Geçersiz mock mülakat işlemi belirtildi.' });
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Mock Interview Error',
        'Mock mülakat sırasında bir hata oluştu.',
        wantsStream
      );
    }
  });

  // 16. Dynamic Skill-Based Interview Question Pool & AI Best Answer Tips Module
  app.post('/api/ai/interview-question-pool', async (req, res) => {
    const wantsStream = Boolean((req.body as { stream?: boolean } | undefined)?.stream);
    try {
      const {
        action = 'generate_pool',
        jobPostingText = '',
        cvData,
        cvLanguage = 'tr',
        focusSkill = '',
        existingQuestions = [],
        question = '',
        skill = '',
        candidateDraft = '',
      } = req.body as {
        action?: 'generate_pool' | 'deepen_tips';
        jobPostingText?: string;
        cvData?: Record<string, unknown>;
        cvLanguage?: 'tr' | 'en';
        focusSkill?: string;
        existingQuestions?: string[];
        question?: string;
        skill?: string;
        candidateDraft?: string;
      };

      const cleanedJob = String(jobPostingText || '').trim();
      if (!cleanedJob) {
        return res
          .status(400)
          .json({ error: 'Soru havuzu oluşturmak için bir iş ilanı seçin veya yapıştırın.' });
      }

      const ai = getAIClient(req);
      const targetLang =
        cvLanguage === 'en'
          ? 'Sorular ve örnek açılış cümlesi İngilizce, tüm koçluk açıklamaları ve ipuçları net Türkçe olsun.'
          : 'Tüm sorular, beceriler ve en iyi cevap ipuçları doğal, net ve profesyonel Türkçe olsun.';

      if (action === 'generate_pool') {
        const isAppendMode =
          Array.isArray(existingQuestions) && existingQuestions.length > 0;
        const focusInstruction = focusSkill.trim()
          ? `ÖZELLİKLE "${focusSkill.trim()}" becerisine odaklanan 4 adet YENİ ve farklı zorlukta mülakat sorusu üret.`
          : isAppendMode
          ? `İlandaki becerileri kapsayan 4 adet YENİ, önceki sorularla çakışmayan mülakat sorusu üret.`
          : `İlandaki temel teknik, araç, metodoloji ve davranışsal becerileri çıkar (en az 5, en fazla 8 beceri) ve bu becerilere dağılmış TAM 8 ADET gerçekçi, yüksek kaliteli mülakat sorusu üret.`;

        const avoidBlock = isAppendMode
          ? `\nDAHA ÖNCE ÜRETİLMİŞ SORULAR (Bunları KESİNLİKLE tekrarlama, tamamen farklı açılardan sor):\n${existingQuestions
              .slice(0, 20)
              .map((q, i) => `${i + 1}. ${q}`)
              .join('\n')}\n`
          : '';

        const prompt = `Aşağıdaki hedef iş ilanındaki becerileri analiz ederek adayın CV'sine göre dinamik bir "Mülakat Soru Havuzu" ve her soru için "En İyi Cevap İpuçları" modülü oluştur.

Hedef İş İlanı:
${cleanedJob}

Adayın Özgeçmişi (JSON):
${sanitizeCVForPrompt(cvData || {})}
${avoidBlock}
Görev:
${focusInstruction}

Dil Kuralı: ${targetLang}

ZORUNLU KURALLAR:
1. "extractedSkills" dizisinde iş ilanında geçen en kritik 5-8 beceriyi listele:
   - "name": Kısa, net beceri adı (örn: "React & TypeScript", "PostgreSQL", "Sistem Tasarımı", "Paydaş İletişimi").
   - "category": "Teknik" | "Araç & Platform" | "Metodoloji" | "Davranışsal"
   - "importance": "Kritik" | "Önemli" | "Destekleyici"
   - "inUserCV": Bu beceri adayın CV JSON'unda doğrudan veya güçlü eşdeğeriyle geçiyorsa true, geçmiyorsa false.
2. "questions" dizisindeki her soru mutlaka "extractedSkills" içindeki becerilerden biriyle ("skill" alanı birebir aynı adla) eşleşmelidir.
3. Her soru için:
   - "skill": Eşleşen beceri adı.
   - "skillCategory": "Teknik" | "Araç & Platform" | "Metodoloji" | "Davranışsal"
   - "difficulty": "Temel" | "Orta" | "İleri" | "Kritik"
   - "questionType": "Teknik Derinlik" | "Vaka / Senaryo" | "Davranışsal (STAR)" | "Sistem & Mimari"
   - "question": Gerçek bir kıdemli mülakatçının soracağı net, somut soru.
   - "interviewerIntent": Mülakatçının bu soruyla adayın hangi yetkinliğini veya refleksini ölçtüğü (1-2 cümle).
   - "bestAnswerTips":
     * "summaryStrategy": Kazanacak cevabın ana omurgası (1-2 cümle).
     * "keyPoints": Mutlaka değinilmesi gereken 3-4 somut madde.
     * "cvBridgeHint": Adayın CV'sindeki gerçek bir deneyim, proje veya beceriyi bu cevaba nasıl bağlayacağına dair kişiselleştirilmiş yönlendirme (CV'de eksikse öğrenme/aktarılabilir deneyim köprüsü öner).
     * "powerKeywords": Cevapta doğal olarak geçmesi değer katacak 3-5 teknik terim veya metrik.
     * "commonMistake": Adayların bu soruda en sık yaptığı 1 kritik hata.
     * "modelAnswerOpening": Adayın mülakatta hemen kullanabileceği 2-3 cümlelik güçlü örnek açılış cevabı.`;

        const genParams = {
          contents: prompt,
          config: {
            systemInstruction:
              'Sen Voka — kıdemli bir Teknik İşe Alım Lideri ve Mülakat Koçusun. İş ilanlarındaki becerileri hassasiyetle ayrıştırır, her beceri için gerçek mülakatlarda sorulan yüksek değerli sorular ve adayların anında uygulayabileceği somut En İyi Cevap İpuçları üretirsin.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                roleTitle: { type: Type.STRING },
                poolSummary: { type: Type.STRING },
                extractedSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      category: { type: Type.STRING },
                      importance: { type: Type.STRING },
                      inUserCV: { type: Type.BOOLEAN },
                    },
                    required: ['name', 'category', 'importance', 'inUserCV'],
                  },
                },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      skill: { type: Type.STRING },
                      skillCategory: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      questionType: { type: Type.STRING },
                      question: { type: Type.STRING },
                      interviewerIntent: { type: Type.STRING },
                      bestAnswerTips: {
                        type: Type.OBJECT,
                        properties: {
                          summaryStrategy: { type: Type.STRING },
                          keyPoints: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          cvBridgeHint: { type: Type.STRING },
                          powerKeywords: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          commonMistake: { type: Type.STRING },
                          modelAnswerOpening: { type: Type.STRING },
                        },
                        required: [
                          'summaryStrategy',
                          'keyPoints',
                          'cvBridgeHint',
                          'powerKeywords',
                          'commonMistake',
                          'modelAnswerOpening',
                        ],
                      },
                    },
                    required: [
                      'skill',
                      'skillCategory',
                      'difficulty',
                      'questionType',
                      'question',
                      'interviewerIntent',
                      'bestAnswerTips',
                    ],
                  },
                },
              },
              required: [
                'roleTitle',
                'poolSummary',
                'extractedSkills',
                'questions',
              ],
            },
          },
        };

        let rawResponseText = '';
        if (wantsStream) {
          initSSEStream(res);
          sendSSEEvent(res, 'status', {
            message: isAppendMode
              ? focusSkill.trim()
                ? `Voka "${focusSkill.trim()}" becerisi için yeni sorular ekliyor...`
                : 'Voka soru havuzuna yeni sorular ekliyor...'
              : 'Voka iş ilanındaki becerileri ayrıştırıp soru havuzunu oluşturuyor...',
          });
          rawResponseText = await generateContentStreamResilient(
            ai,
            genParams,
            (delta) => sendSSEEvent(res, 'chunk', { delta }),
            { firstChunkTimeoutMs: 12000 }
          );
        } else {
          const response = await generateContentResilient(ai, genParams, {
            timeoutMs: 28000,
          });
          rawResponseText = response.text ?? '';
        }

        const parsed = cleanAndParseJSON(rawResponseText) as Record<
          string,
          unknown
        >;
        const rawSkills = Array.isArray(parsed.extractedSkills)
          ? parsed.extractedSkills
          : [];
        const extractedSkills = rawSkills
          .slice(0, 10)
          .map((item: unknown) => {
            const s = (item || {}) as Record<string, unknown>;
            return {
              name: String(s.name || '').trim(),
              category: String(s.category || 'Teknik').trim(),
              importance: String(s.importance || 'Önemli').trim(),
              inUserCV: Boolean(s.inUserCV),
            };
          })
          .filter((s) => Boolean(s.name));

        const rawQuestions = Array.isArray(parsed.questions)
          ? parsed.questions
          : [];
        const stamp = Date.now();
        const questions = rawQuestions
          .slice(0, 10)
          .map((item: unknown, idx: number) => {
            const q = (item || {}) as Record<string, unknown>;
            const tips = (q.bestAnswerTips || {}) as Record<string, unknown>;
            return {
              id: `pool-${stamp}-${idx + 1}`,
              skill: String(
                q.skill || focusSkill || extractedSkills[0]?.name || 'Genel'
              ).trim(),
              skillCategory: String(q.skillCategory || 'Teknik').trim(),
              difficulty: String(q.difficulty || 'Orta').trim(),
              questionType: String(q.questionType || 'Teknik Derinlik').trim(),
              question: String(q.question || '').trim(),
              interviewerIntent: String(q.interviewerIntent || '').trim(),
              bestAnswerTips: {
                summaryStrategy: String(tips.summaryStrategy || '').trim(),
                keyPoints: Array.isArray(tips.keyPoints)
                  ? tips.keyPoints
                      .map((p) => String(p || '').trim())
                      .filter(Boolean)
                      .slice(0, 5)
                  : [],
                cvBridgeHint: String(tips.cvBridgeHint || '').trim(),
                powerKeywords: Array.isArray(tips.powerKeywords)
                  ? tips.powerKeywords
                      .map((k) => String(k || '').trim())
                      .filter(Boolean)
                      .slice(0, 6)
                  : [],
                commonMistake: String(tips.commonMistake || '').trim(),
                modelAnswerOpening: String(
                  tips.modelAnswerOpening || ''
                ).trim(),
              },
            };
          })
          .filter((q) => Boolean(q.question));

        const payload = {
          roleTitle: String(parsed.roleTitle || 'Hedef Pozisyon').trim(),
          poolSummary: String(parsed.poolSummary || '').trim(),
          extractedSkills,
          questions,
          generatedAt: new Date().toISOString(),
        };

        if (wantsStream) {
          sendSSEEvent(res, 'done', { data: payload });
          return res.end();
        }
        return res.json(payload);
      }

      if (action === 'deepen_tips') {
        const cleanQuestion = String(question || '').trim();
        if (!cleanQuestion) {
          return res
            .status(400)
            .json({ error: 'Cevap ipuçlarını derinleştirmek için bir soru seçin.' });
        }

        const draftText = String(candidateDraft || '').trim();
        const prompt = `Aşağıdaki mülakat sorusu için adayın CV'sine ve hedef iş ilanına özel, derinleştirilmiş bir "En İyi Cevap İpuçları" paketi ve STAR uygulama planı oluştur.

Hedef İş İlanı:
${cleanedJob}

Odak Beceri: ${skill || 'Pozisyon Yetkinliği'}
Mülakat Sorusu: "${cleanQuestion}"

Adayın Özgeçmişi (JSON):
${sanitizeCVForPrompt(cvData || {})}
${
  draftText
    ? `\nAdayın Kendi Taslak Cevabı / Notları:\n"${draftText}"\n(Adayın taslağını değerlendirip "personalizedRevision" alanında çok daha etkileyici, ölçülebilir ve mülakata hazır bir cevaba dönüştür.)`
    : `\nAday henüz kendi taslağını yazmadı; "personalizedRevision" alanında adayın CV'sine göre doğrudan konuşabileceği güçlü bir tam örnek cevap üret.`
}

Dil Kuralı: ${targetLang}`;

        const genParams = {
          contents: prompt,
          config: {
            systemInstruction:
              'Sen Voka — uzman bir Kariyer ve Mülakat Koçusun. Adayın gerçek CV geçmişini hedef iş ilanının beklentileriyle birleştirerek somut, abartısız, ikna edici ve STAR formatında en iyi cevap ipuçları üretirsin.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summaryStrategy: { type: Type.STRING },
                personalizedRevision: { type: Type.STRING },
                keyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                cvBridgeHint: { type: Type.STRING },
                powerKeywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                commonMistake: { type: Type.STRING },
                modelAnswerOpening: { type: Type.STRING },
                followUpQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                starBreakdown: {
                  type: Type.OBJECT,
                  properties: {
                    situation: { type: Type.STRING },
                    task: { type: Type.STRING },
                    action: { type: Type.STRING },
                    result: { type: Type.STRING },
                  },
                  required: ['situation', 'task', 'action', 'result'],
                },
              },
              required: [
                'summaryStrategy',
                'personalizedRevision',
                'keyPoints',
                'cvBridgeHint',
                'powerKeywords',
                'commonMistake',
                'modelAnswerOpening',
                'followUpQuestions',
                'starBreakdown',
              ],
            },
          },
        };

        let rawResponseText = '';
        if (wantsStream) {
          initSSEStream(res);
          sendSSEEvent(res, 'status', {
            message: 'Voka kişiselleştirilmiş cevap stratejini ve STAR planını yazıyor...',
          });
          rawResponseText = await generateContentStreamResilient(
            ai,
            genParams,
            (delta) => sendSSEEvent(res, 'chunk', { delta }),
            { firstChunkTimeoutMs: 11000 }
          );
        } else {
          const response = await generateContentResilient(ai, genParams, {
            timeoutMs: 28000,
          });
          rawResponseText = response.text ?? '';
        }

        const parsed = cleanAndParseJSON(rawResponseText) as Record<
          string,
          unknown
        >;
        const star = (parsed.starBreakdown || {}) as Record<string, unknown>;

        const payload = {
          summaryStrategy: String(parsed.summaryStrategy || '').trim(),
          keyPoints: Array.isArray(parsed.keyPoints)
            ? parsed.keyPoints
                .map((p) => String(p || '').trim())
                .filter(Boolean)
                .slice(0, 5)
            : [],
          cvBridgeHint: String(parsed.cvBridgeHint || '').trim(),
          powerKeywords: Array.isArray(parsed.powerKeywords)
            ? parsed.powerKeywords
                .map((k) => String(k || '').trim())
                .filter(Boolean)
                .slice(0, 6)
            : [],
          commonMistake: String(parsed.commonMistake || '').trim(),
          modelAnswerOpening: String(parsed.modelAnswerOpening || '').trim(),
          personalizedRevision: String(parsed.personalizedRevision || '').trim(),
          followUpQuestions: Array.isArray(parsed.followUpQuestions)
            ? parsed.followUpQuestions
                .map((f) => String(f || '').trim())
                .filter(Boolean)
                .slice(0, 3)
            : [],
          starBreakdown: {
            situation: String(star.situation || '').trim(),
            task: String(star.task || '').trim(),
            action: String(star.action || '').trim(),
            result: String(star.result || '').trim(),
          },
        };

        if (wantsStream) {
          sendSSEEvent(res, 'done', { data: payload });
          return res.end();
        }
        return res.json(payload);
      }

      return res
        .status(400)
        .json({ error: 'Geçersiz soru havuzu işlemi belirtildi.' });
    } catch (error: unknown) {
      return sendGeminiRouteError(
        res,
        error,
        'AI Interview Question Pool Error',
        'Mülakat soru havuzu oluşturulurken bir hata oluştu.',
        wantsStream
      );
    }
  });

  // Return JSON 404 for any unmatched /api/* endpoints instead of falling through to SPA HTML
  app.use('/api', (_req, res) => {
    return res.status(404).json({ error: 'İstenen API uç noktası bulunamadı.' });
  });

  // Final Express error boundary for /api/* routes so unexpected errors never emit HTML
  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const safeLogMessage = redactSecrets(
        err instanceof Error && err.message
          ? err.message
          : 'Sunucuda beklenmeyen bir hata oluştu.'
      );
      console.error('Unhandled API Error:', safeLogMessage.slice(0, 240));
      if (!res.headersSent) {
        res.status(500).json({
          error: 'Sunucuda beklenmeyen bir hata oluştu.',
        });
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !disableHmr,
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kariyer Pusulası server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kariyer Pusulası server:', redactSecrets(err));
  process.exit(1);
});
