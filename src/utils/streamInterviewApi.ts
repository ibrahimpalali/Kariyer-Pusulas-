import { parseJsonResponseSafe } from './safeJson';
import {
  byokFetch,
  formatFriendlyGeminiAuthMessage,
  isGeminiAuthErrorStatusOrMessage,
  requestGeminiApiKeyModal,
} from './geminiByok';

export interface StreamCallbacks<T> {
  onStatus?: (message: string) => void;
  onChunk?: (delta: string, accumulated: string) => void;
  onDone?: (data: T) => void;
}

/**
 * Posts to an Express AI interview endpoint with `stream: true` and consumes
 * Server-Sent Events (SSE) incrementally so the user sees text flowing immediately.
 * Gracefully falls back to standard JSON parsing if the server returns application/json.
 */
export async function postInterviewStream<T>(
  url: string,
  payload: Record<string, unknown>,
  callbacks: StreamCallbacks<T> = {},
  timeoutMs = 50000
): Promise<T> {
  const controller = new AbortController();
  let timerId = window.setTimeout(() => controller.abort(), timeoutMs);

  const resetInactivityTimeout = () => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  };

  try {
    const res = await byokFetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({ ...payload, stream: true }),
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();

    // Non-SSE response (validation errors 4xx/5xx or plain JSON fallback)
    if (!contentType.includes('text/event-stream')) {
      const json = await parseJsonResponseSafe<T & { error?: string }>(
        res,
        'Voka yanıtı alınamadı.'
      );
      if (!res.ok) {
        throw new Error(json.error || 'Voka yanıtı alınamadı.');
      }
      callbacks.onDone?.(json);
      return json;
    }

    if (!res.body) {
      throw new Error('Akış bağlantısı başlatılamadı.');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let accumulated = '';
    let finalData: T | null = null;
    let streamError: string | null = null;

    const processEventBlock = (rawBlock: string) => {
      const lines = rawBlock.split(/\r?\n/);
      let eventName = 'message';
      const dataLines: string[] = [];

      for (const line of lines) {
        if (!line || line.startsWith(':')) continue;
        if (line.startsWith('event:')) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trimStart());
        }
      }

      if (dataLines.length === 0) return;
      const dataStr = dataLines.join('\n');

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(dataStr) as Record<string, unknown>;
      } catch {
        return;
      }

      if (eventName === 'status' && typeof parsed.message === 'string') {
        callbacks.onStatus?.(parsed.message);
      } else if (eventName === 'chunk' && typeof parsed.delta === 'string') {
        accumulated += parsed.delta;
        callbacks.onChunk?.(parsed.delta, accumulated);
      } else if (eventName === 'done') {
        finalData = (parsed.data ?? parsed) as T;
        callbacks.onDone?.(finalData);
      } else if (eventName === 'error') {
        const errText =
          typeof parsed.error === 'string' && parsed.error.trim()
            ? parsed.error
            : 'Voka yanıtı akışı sırasında bir hata oluştu.';
        const errCode = typeof parsed.code === 'string' ? parsed.code : undefined;
        const errStatus =
          typeof parsed.status === 'number' ? parsed.status : undefined;
        if (isGeminiAuthErrorStatusOrMessage(errStatus, errText, errCode)) {
          const friendly = formatFriendlyGeminiAuthMessage(errStatus, errText);
          requestGeminiApiKeyModal(friendly);
          streamError = friendly;
        } else {
          streamError = errText;
        }
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      resetInactivityTimeout();
      buffer += decoder.decode(value, { stream: true });

      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? '';

      for (const block of blocks) {
        if (block.trim()) {
          processEventBlock(block);
          if (streamError) {
            try {
              await reader.cancel();
            } catch {
              // ignore cancel failure
            }
            throw new Error(streamError);
          }
        }
      }
    }

    // Flush any remaining buffered frame
    buffer += decoder.decode();
    if (buffer.trim()) {
      processEventBlock(buffer);
      if (streamError) {
        throw new Error(streamError);
      }
    }

    if (finalData !== null) {
      return finalData;
    }

    throw new Error(
      'Voka yanıt akışı tamamlanmadan kesildi. Lütfen tekrar deneyin.'
    );
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'Voka yanıtı beklenenden uzun sürdü (zaman aşımı). Lütfen tekrar deneyin.'
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timerId);
  }
}

/**
 * Unescapes a partial JSON string fragment cleanly without requiring the closing quote.
 */
function readPartialJsonStringAt(raw: string, startQuoteIdx: number): string {
  let out = '';
  let i = startQuoteIdx + 1;
  while (i < raw.length) {
    const ch = raw[i];
    if (ch === '\\') {
      if (i + 1 >= raw.length) break;
      const next = raw[i + 1];
      if (next === 'n') {
        out += '\n';
        i += 2;
      } else if (next === 'r') {
        i += 2;
      } else if (next === 't') {
        out += ' ';
        i += 2;
      } else if (next === '"' || next === '\\' || next === '/') {
        out += next;
        i += 2;
      } else if (next === 'u' && i + 5 < raw.length) {
        const hex = raw.slice(i + 2, i + 6);
        const code = parseInt(hex, 16);
        if (!Number.isNaN(code)) {
          out += String.fromCharCode(code);
          i += 6;
        } else {
          break;
        }
      } else {
        break;
      }
    } else if (ch === '"') {
      break;
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

/**
 * Extracts the first matching string field value from a partially-streamed JSON payload.
 * Returns "" if the field has not started streaming yet.
 */
export function extractStreamingJsonString(
  raw: string,
  fieldName: string
): string {
  if (!raw) return '';
  const pattern = new RegExp(`"${fieldName}"\\s*:\\s*"`);
  const match = pattern.exec(raw);
  if (!match) return '';
  const quoteIdx = match.index + match[0].length - 1;
  return readPartialJsonStringAt(raw, quoteIdx);
}

/**
 * Extracts all occurrences of a string field (e.g. `"question"`) from a partially-streamed
 * JSON payload so list items appear live as soon as each one begins streaming.
 */
export function extractStreamingJsonFieldAll(
  raw: string,
  fieldName: string
): string[] {
  if (!raw) return [];
  const results: string[] = [];
  const pattern = new RegExp(`"${fieldName}"\\s*:\\s*"`, 'g');
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(raw)) !== null) {
    const quoteIdx = match.index + match[0].length - 1;
    const text = readPartialJsonStringAt(raw, quoteIdx).trim();
    if (text) {
      results.push(text);
    }
  }
  return results;
}

/**
 * Extracts an integer/number field (e.g. `"overallScore"`) as soon as it appears in a JSON stream.
 */
export function extractStreamingJsonNumber(
  raw: string,
  fieldName: string
): number | null {
  if (!raw) return null;
  const pattern = new RegExp(`"${fieldName}"\\s*:\\s*(\\d+(?:\\.\\d+)?)(?=[,\\s\\}])`);
  const match = pattern.exec(raw);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) ? Math.round(num) : null;
}
