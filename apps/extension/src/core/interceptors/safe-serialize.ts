export const DEFAULT_MAX_BODY_BYTES = 32 * 1024;

export interface TruncationResult {
  value: string;
  truncated: boolean;
}

export function truncateText(text: string, maxBytes: number = DEFAULT_MAX_BODY_BYTES): TruncationResult {
  if (text.length <= maxBytes) {
    return { value: text, truncated: false };
  }
  return {
    value: `${text.slice(0, maxBytes)}\n...[truncated at ${maxBytes} chars]`,
    truncated: true,
  };
}

export function isTextualContentType(contentType: string | null | undefined): boolean {
  if (!contentType) return true;
  const lower = contentType.toLowerCase();
  if (
    lower.includes('image/') ||
    lower.includes('video/') ||
    lower.includes('audio/') ||
    lower.includes('font/') ||
    lower.includes('octet-stream') ||
    lower.includes('event-stream') ||
    lower.includes('pdf') ||
    lower.includes('zip')
  ) {
    return false;
  }
  return (
    lower.includes('json') ||
    lower.includes('text/') ||
    lower.includes('xml') ||
    lower.includes('graphql') ||
    lower.includes('x-www-form-urlencoded') ||
    lower.includes('javascript')
  );
}

export function detectGraphQLErrors(bodyText: string | undefined): string[] | undefined {
  if (!bodyText) return undefined;
  const trimmed = bodyText.trim();
  if (!trimmed.startsWith('{') || !trimmed.includes('"errors"')) return undefined;

  try {
    const parsed = JSON.parse(trimmed) as { errors?: unknown };
    if (!Array.isArray(parsed.errors) || parsed.errors.length === 0) return undefined;
    const messages = parsed.errors
      .slice(0, 5)
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object' && 'message' in item) {
          return String((item as { message: unknown }).message);
        }
        return JSON.stringify(item);
      });
    return messages.length > 0 ? messages : undefined;
  } catch {
    return undefined;
  }
}

export function safeSerialize(value: unknown, maxDepth = 3, maxLength = 2000): string {
  const seen = new WeakSet<object>();

  function format(val: unknown, depth: number): unknown {
    if (val === null || val === undefined) return val;
    if (typeof val === 'string') {
      return val.length > maxLength ? `${val.slice(0, maxLength)}...[truncated]` : val;
    }
    if (typeof val === 'number' || typeof val === 'boolean') return val;
    if (typeof val === 'bigint') return `${val.toString()}n`;
    if (typeof val === 'symbol') return val.toString();
    if (typeof val === 'function') return `[Function ${val.name || 'anonymous'}]`;

    if (typeof val === 'object') {
      if (val instanceof Error) {
        return { name: val.name, message: val.message, stack: val.stack };
      }
      if (typeof Blob !== 'undefined' && val instanceof Blob) {
        return `[Blob ${val.size} bytes ${val.type || 'unknown'}]`;
      }
      if (val instanceof ArrayBuffer || ArrayBuffer.isView(val)) {
        return `[Binary ${val.byteLength} bytes]`;
      }
      if (typeof FormData !== 'undefined' && val instanceof FormData) {
        const entries: Record<string, string> = {};
        val.forEach((_, key) => {
          entries[key] = '[FormData value redacted]';
        });
        return entries;
      }
      if (typeof Element !== 'undefined' && val instanceof Element) {
        const id = val.id ? `#${val.id}` : '';
        return `<${val.tagName.toLowerCase()}${id}>`;
      }
      if (seen.has(val)) return '[Circular]';
      if (depth >= maxDepth) return '[MaxDepth]';

      seen.add(val);
      if (Array.isArray(val)) {
        return val.slice(0, 25).map((item) => format(item, depth + 1));
      }
      const out: Record<string, unknown> = {};
      const keys = Object.keys(val as Record<string, unknown>).slice(0, 30);
      for (const k of keys) {
        out[k] = format((val as Record<string, unknown>)[k], depth + 1);
      }
      return out;
    }

    return String(val);
  }

  try {
    const formatted = format(value, 0);
    if (typeof formatted === 'string') return formatted;
    return JSON.stringify(formatted);
  } catch {
    return String(value);
  }
}
