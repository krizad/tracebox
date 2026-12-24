import {
  DEFAULT_MAX_BODY_BYTES,
  detectGraphQLErrors,
  isTextualContentType,
  safeSerialize,
  truncateText,
} from '../core/interceptors/safe-serialize';
import { MAIN_MESSAGE_SOURCE, type MainToIsolatedMessage } from '../core/types/messages';
import type { TimelineEvent } from '../core/types/events';

declare global {
  interface Window {
    __AI_BLACKBOX_MAIN_INSTALLED__?: boolean;
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function emitEvent(event: TimelineEvent): void {
  const msg: MainToIsolatedMessage = {
    source: MAIN_MESSAGE_SOURCE,
    v: 1,
    event,
  };
  try {
    window.postMessage(msg, window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*');
  } catch {
    // Never interrupt host application execution
  }
}

function headersToRecord(headers: HeadersInit | Headers | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!headers) return out;
  try {
    if (headers instanceof Headers) {
      headers.forEach((value, key) => {
        out[key.toLowerCase()] = value;
      });
    } else if (Array.isArray(headers)) {
      for (const [key, value] of headers) {
        out[key.toLowerCase()] = value;
      }
    } else {
      for (const [key, value] of Object.entries(headers)) {
        out[key.toLowerCase()] = String(value);
      }
    }
  } catch {
    // Ignore malformed headers
  }
  return out;
}

function extractBodyPreview(body: BodyInit | Document | null | undefined): {
  text?: string;
  truncated?: boolean;
} {
  if (!body) return {};
  if (typeof body === 'string') {
    const res = truncateText(body, DEFAULT_MAX_BODY_BYTES);
    return { text: res.value, truncated: res.truncated };
  }
  if (body instanceof URLSearchParams) {
    const res = truncateText(body.toString(), DEFAULT_MAX_BODY_BYTES);
    return { text: res.value, truncated: res.truncated };
  }
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    const keys: Record<string, string> = {};
    body.forEach((_, k) => {
      keys[k] = '[FormData value redacted]';
    });
    return { text: JSON.stringify(keys) };
  }
  if (typeof Blob !== 'undefined' && body instanceof Blob) {
    return { text: `[Blob ${body.size} bytes ${body.type || 'unknown'}]` };
  }
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
    return { text: `[Binary ${body.byteLength} bytes]` };
  }
  return {};
}

function parseXhrHeaders(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const line of raw.trim().split(/[\r\n]+/)) {
    const idx = line.indexOf(':');
    if (idx > 0) {
      out[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
    }
  }
  return out;
}

export default defineUnlistedScript(() => {
  if (window.__AI_BLACKBOX_MAIN_INSTALLED__) return;
  window.__AI_BLACKBOX_MAIN_INSTALLED__ = true;

  // 1. Patch console methods
  const levels = ['log', 'info', 'warn', 'error', 'debug'] as const;
  for (const level of levels) {
    const original = console[level];
    if (typeof original !== 'function') continue;
    console[level] = function (...args: unknown[]) {
      try {
        const serializedArgs = args.slice(0, 10).map((arg) => safeSerialize(arg));
        let stack: string | undefined;
        if (level === 'error') {
          const errArg = args.find((a): a is Error => a instanceof Error);
          stack = errArg?.stack ?? new Error().stack?.split('\n').slice(2, 8).join('\n');
        }
        emitEvent({
          id: makeId('con'),
          timestamp: Date.now(),
          category: 'console',
          level,
          args: serializedArgs,
          stack,
        });
      } catch {
        // Ignore serialization failures
      }
      return original.apply(this, args);
    };
  }

  // 2. Uncaught runtime errors & unhandled promise rejections
  window.addEventListener(
    'error',
    (ev) => {
      try {
        const err = ev.error as Error | undefined;
        emitEvent({
          id: makeId('err'),
          timestamp: Date.now(),
          category: 'error',
          source: 'window.onerror',
          name: err?.name || 'Error',
          message: ev.message || err?.message || 'Unknown script error',
          stack: err?.stack,
          filename: ev.filename || undefined,
          lineno: ev.lineno || undefined,
          colno: ev.colno || undefined,
        });
      } catch {
        // Ignore
      }
    },
    true,
  );

  window.addEventListener('unhandledrejection', (ev) => {
    try {
      const reason = ev.reason;
      const isErr = reason instanceof Error;
      emitEvent({
        id: makeId('rej'),
        timestamp: Date.now(),
        category: 'error',
        source: 'unhandledrejection',
        name: isErr ? reason.name : 'UnhandledRejection',
        message: isErr ? reason.message : safeSerialize(reason),
        stack: isErr ? reason.stack : undefined,
      });
    } catch {
      // Ignore
    }
  });

  // 3. Patch window.fetch
  if (typeof window.fetch === 'function') {
    const originalFetch = window.fetch;
    window.fetch = async function (...args: Parameters<typeof fetch>): Promise<Response> {
      const startedAt = performance.now();
      const timestamp = Date.now();
      const [input, init] = args;

      let method = 'GET';
      let url = '';
      let requestHeaders: Record<string, string> = {};
      let reqBodyPreview: { text?: string; truncated?: boolean } = {};

      try {
        if (input instanceof Request) {
          method = (init?.method || input.method || 'GET').toUpperCase();
          url = input.url;
          requestHeaders = {
            ...headersToRecord(input.headers),
            ...headersToRecord(init?.headers),
          };
          if (init?.body) {
            reqBodyPreview = extractBodyPreview(init.body);
          } else if (method !== 'GET' && method !== 'HEAD') {
            try {
              const clonedReq = input.clone();
              const reqText = await clonedReq.text();
              if (reqText) {
                const res = truncateText(reqText, DEFAULT_MAX_BODY_BYTES);
                reqBodyPreview = { text: res.value, truncated: res.truncated };
              }
            } catch {
              // Request body already consumed or unreadable
            }
          }
        } else {
          url = String(input);
          method = (init?.method || 'GET').toUpperCase();
          requestHeaders = headersToRecord(init?.headers);
          reqBodyPreview = extractBodyPreview(init?.body);
        }
      } catch {
        // Ignore inspection errors
      }

      try {
        const response = await originalFetch.apply(this, args);
        const durationMs = performance.now() - startedAt;
        const responseHeaders = headersToRecord(response.headers);
        const contentType = response.headers.get('content-type');

        let responseBody: string | undefined;
        let resTruncated = false;
        let graphqlErrors: string[] | undefined;

        if (isTextualContentType(contentType)) {
          try {
            const cloned = response.clone();
            const text = await cloned.text();
            if (text) {
              const res = truncateText(text, DEFAULT_MAX_BODY_BYTES);
              responseBody = res.value;
              resTruncated = res.truncated;
              if (!resTruncated) {
                graphqlErrors = detectGraphQLErrors(text);
              }
            }
          } catch {
            // Body unreadable or already consumed
          }
        }

        const hasGqlErrors = Boolean(graphqlErrors && graphqlErrors.length > 0);
        emitEvent({
          id: makeId('net'),
          timestamp,
          category: 'network',
          transport: 'fetch',
          method,
          url,
          status: response.status,
          statusText: response.statusText || undefined,
          durationMs,
          requestHeaders,
          requestBody: reqBodyPreview.text,
          responseHeaders,
          responseBody,
          truncated:
            reqBodyPreview.truncated || resTruncated
              ? { requestBody: reqBodyPreview.truncated, responseBody: resTruncated }
              : undefined,
          graphqlErrors,
          isFailure: response.status >= 400 || hasGqlErrors,
        });

        return response;
      } catch (err) {
        const durationMs = performance.now() - startedAt;
        emitEvent({
          id: makeId('net'),
          timestamp,
          category: 'network',
          transport: 'fetch',
          method,
          url,
          status: 0,
          durationMs,
          requestHeaders,
          requestBody: reqBodyPreview.text,
          responseHeaders: {},
          error: err instanceof Error ? `${err.name}: ${err.message}` : safeSerialize(err),
          isFailure: true,
        });
        throw err;
      }
    };
  }

  // 4. Patch XMLHttpRequest
  const xhrMeta = new WeakMap<
    XMLHttpRequest,
    {
      method: string;
      url: string;
      requestHeaders: Record<string, string>;
      startedAt: number;
      timestamp: number;
      reqBody?: string;
      reqTruncated?: boolean;
    }
  >();

  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (
    method: string,
    url: string | URL,
    async?: boolean,
    username?: string | null,
    password?: string | null,
  ) {
    xhrMeta.set(this, {
      method: String(method || 'GET').toUpperCase(),
      url: String(url),
      requestHeaders: {},
      startedAt: 0,
      timestamp: Date.now(),
    });
    return originalOpen.call(this, method, url, async ?? true, username, password);
  };

  const originalSetHeader = XMLHttpRequest.prototype.setRequestHeader;
  XMLHttpRequest.prototype.setRequestHeader = function (name: string, value: string) {
    const meta = xhrMeta.get(this);
    if (meta) {
      meta.requestHeaders[name.toLowerCase()] = value;
    }
    return originalSetHeader.call(this, name, value);
  };

  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
    const meta = xhrMeta.get(this);
    if (meta) {
      meta.startedAt = performance.now();
      meta.timestamp = Date.now();
      const preview = extractBodyPreview(body);
      meta.reqBody = preview.text;
      meta.reqTruncated = preview.truncated;

      this.addEventListener(
        'loadend',
        () => {
          try {
            const durationMs = performance.now() - meta.startedAt;
            const rawHeaders = this.getAllResponseHeaders();
            const responseHeaders = parseXhrHeaders(rawHeaders);
            const contentType = responseHeaders['content-type'];

            let responseBody: string | undefined;
            let resTruncated = false;
            let graphqlErrors: string[] | undefined;

            if (
              (this.responseType === '' || this.responseType === 'text') &&
              isTextualContentType(contentType) &&
              typeof this.responseText === 'string' &&
              this.responseText.length > 0
            ) {
              const res = truncateText(this.responseText, DEFAULT_MAX_BODY_BYTES);
              responseBody = res.value;
              resTruncated = res.truncated;
              if (!resTruncated) {
                graphqlErrors = detectGraphQLErrors(this.responseText);
              }
            }

            const hasGqlErrors = Boolean(graphqlErrors && graphqlErrors.length > 0);
            emitEvent({
              id: makeId('xhr'),
              timestamp: meta.timestamp,
              category: 'network',
              transport: 'xhr',
              method: meta.method,
              url: meta.url,
              status: this.status,
              statusText: this.statusText || undefined,
              durationMs,
              requestHeaders: meta.requestHeaders,
              requestBody: meta.reqBody,
              responseHeaders,
              responseBody,
              truncated:
                meta.reqTruncated || resTruncated
                  ? { requestBody: meta.reqTruncated, responseBody: resTruncated }
                  : undefined,
              graphqlErrors,
              isFailure: this.status === 0 || this.status >= 400 || hasGqlErrors,
            });
          } catch {
            // Ignore
          }
        },
        { once: true },
      );
    }
    return originalSend.call(this, body);
  };

  // 5. Patch SPA History Navigation
  let lastUrl = window.location.href;
  function emitNav(trigger: 'pushState' | 'replaceState' | 'popstate' | 'hashchange') {
    const nextUrl = window.location.href;
    if (nextUrl === lastUrl) return;
    const prev = lastUrl;
    lastUrl = nextUrl;
    emitEvent({
      id: makeId('nav'),
      timestamp: Date.now(),
      category: 'navigation',
      fromUrl: prev,
      toUrl: nextUrl,
      trigger,
    });
  }

  for (const method of ['pushState', 'replaceState'] as const) {
    const orig = history[method];
    history[method] = function (...args: Parameters<History['pushState']>) {
      const result = orig.apply(this, args);
      emitNav(method);
      return result;
    };
  }
  window.addEventListener('popstate', () => emitNav('popstate'));
  window.addEventListener('hashchange', () => emitNav('hashchange'));
});
