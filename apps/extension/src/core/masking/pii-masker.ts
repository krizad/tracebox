import type { RedactionSummary } from '../types/capture';
import type { TimelineEvent } from '../types/events';
import {
  AWS_ACCESS_KEY_PATTERN,
  BEARER_PATTERN,
  CREDIT_CARD_CANDIDATE_PATTERN,
  EMAIL_PATTERN,
  GITHUB_TOKEN_PATTERN,
  GOOGLE_API_KEY_PATTERN,
  JWT_PATTERN,
  OPENAI_KEY_PATTERN,
  REDACTED_VALUE,
  SENSITIVE_HEADERS,
  SENSITIVE_KEY_FRAGMENTS,
  STRIPE_KEY_PATTERN,
} from './default-rules';

const sensitiveHeaderSet = new Set<string>(SENSITIVE_HEADERS);

export interface MaskOptions {
  customKeys?: string[];
  maskPiiPatterns?: boolean;
}

export interface MaskResult<T> {
  value: T;
  summary: RedactionSummary;
}

export function createEmptyRedactionSummary(): RedactionSummary {
  return {
    totalMaskedItems: 0,
    maskedHeaders: [],
    maskedKeys: [],
  };
}

export function mergeRedactionSummaries(summaries: RedactionSummary[]): RedactionSummary {
  const headerSet = new Set<string>();
  const keySet = new Set<string>();
  let totalMaskedItems = 0;

  for (const s of summaries) {
    totalMaskedItems += s.totalMaskedItems;
    for (const h of s.maskedHeaders) headerSet.add(h);
    for (const k of s.maskedKeys) keySet.add(k);
  }

  return {
    totalMaskedItems,
    maskedHeaders: Array.from(headerSet).sort(),
    maskedKeys: Array.from(keySet).sort(),
  };
}

export function isSensitiveKey(key: string, options?: MaskOptions): boolean {
  const lower = key.toLowerCase();
  const matchesDefault = SENSITIVE_KEY_FRAGMENTS.some((fragment) => {
    if (fragment === 'pin') {
      return /(^|[_-])pin($|[_-])/i.test(key) || lower === 'pin';
    }
    return lower.includes(fragment);
  });
  if (matchesDefault) return true;

  if (options?.customKeys && options.customKeys.length > 0) {
    return options.customKeys.some((custom) => {
      const normalized = custom.trim().toLowerCase();
      return normalized.length > 0 && lower.includes(normalized);
    });
  }
  return false;
}

function recordHeader(summary: RedactionSummary, name: string): void {
  const lower = name.toLowerCase();
  summary.totalMaskedItems += 1;
  if (!summary.maskedHeaders.includes(lower)) {
    summary.maskedHeaders.push(lower);
  }
}

function recordKey(summary: RedactionSummary, name: string): void {
  const lower = name.toLowerCase();
  summary.totalMaskedItems += 1;
  if (!summary.maskedKeys.includes(lower)) {
    summary.maskedKeys.push(lower);
  }
}

function isValidLuhn(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = digits.charCodeAt(i) - 48;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

const API_KEY_PATTERNS = [
  OPENAI_KEY_PATTERN,
  STRIPE_KEY_PATTERN,
  GITHUB_TOKEN_PATTERN,
  GOOGLE_API_KEY_PATTERN,
  AWS_ACCESS_KEY_PATTERN,
] as const;

export function maskTextPatterns(
  text: string,
  summary: RedactionSummary,
  options?: MaskOptions,
): string {
  let out = text.replace(BEARER_PATTERN, () => {
    summary.totalMaskedItems += 1;
    if (!summary.maskedHeaders.includes('authorization')) {
      summary.maskedHeaders.push('authorization');
    }
    return `Bearer ${REDACTED_VALUE}`;
  });

  out = out.replace(JWT_PATTERN, () => {
    summary.totalMaskedItems += 1;
    if (!summary.maskedKeys.includes('jwt')) {
      summary.maskedKeys.push('jwt');
    }
    return REDACTED_VALUE;
  });

  for (const pattern of API_KEY_PATTERNS) {
    out = out.replace(pattern, () => {
      summary.totalMaskedItems += 1;
      if (!summary.maskedKeys.includes('api_key')) {
        summary.maskedKeys.push('api_key');
      }
      return REDACTED_VALUE;
    });
  }

  if (options?.maskPiiPatterns) {
    out = out.replace(EMAIL_PATTERN, () => {
      summary.totalMaskedItems += 1;
      if (!summary.maskedKeys.includes('email')) {
        summary.maskedKeys.push('email');
      }
      return REDACTED_VALUE;
    });

    out = out.replace(CREDIT_CARD_CANDIDATE_PATTERN, (match) => {
      const digits = match.replace(/[ -]/g, '');
      if (!isValidLuhn(digits)) return match;
      summary.totalMaskedItems += 1;
      if (!summary.maskedKeys.includes('credit_card')) {
        summary.maskedKeys.push('credit_card');
      }
      return REDACTED_VALUE;
    });
  }

  return out;
}

export function maskHeaders(
  headers: Record<string, string>,
  summary: RedactionSummary,
  options?: MaskOptions,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    const lower = key.toLowerCase();
    if (sensitiveHeaderSet.has(lower)) {
      if (lower === 'authorization' && /^bearer\s+/i.test(value)) {
        out[key] = `Bearer ${REDACTED_VALUE}`;
      } else {
        out[key] = REDACTED_VALUE;
      }
      recordHeader(summary, lower);
    } else {
      out[key] = maskTextPatterns(value, summary, options);
    }
  }
  return out;
}

export function maskUrl(rawUrl: string, summary: RedactionSummary, options?: MaskOptions): string {
  try {
    const isAbsolute = /^[a-z][a-z0-9+.-]*:\/\//i.test(rawUrl);
    const base = isAbsolute ? undefined : 'https://placeholder.local';
    const parsed = new URL(rawUrl, base);

    let modified = false;
    parsed.searchParams.forEach((_, key) => {
      if (isSensitiveKey(key, options)) {
        parsed.searchParams.set(key, REDACTED_VALUE);
        recordKey(summary, key);
        modified = true;
      }
    });

    const formatted = isAbsolute
      ? parsed.toString()
      : `${parsed.pathname}${parsed.search}${parsed.hash}`;

    return maskTextPatterns(modified ? formatted : rawUrl, summary, options);
  } catch {
    return maskTextPatterns(rawUrl, summary, options);
  }
}

function maskJsonValue(val: unknown, summary: RedactionSummary, depth = 0, options?: MaskOptions): unknown {
  if (depth > 8 || val === null || val === undefined) return val;

  if (typeof val === 'string') {
    return maskTextPatterns(val, summary, options);
  }

  if (Array.isArray(val)) {
    return val.map((item) => maskJsonValue(item, summary, depth + 1, options));
  }

  if (typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (isSensitiveKey(k, options)) {
        out[k] = REDACTED_VALUE;
        recordKey(summary, k);
      } else {
        out[k] = maskJsonValue(v, summary, depth + 1, options);
      }
    }
    return out;
  }

  return val;
}

export function maskBody(
  body: string | undefined,
  summary: RedactionSummary,
  options?: MaskOptions,
): string | undefined {
  if (!body) return body;

  const trimmed = body.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      const masked = maskJsonValue(parsed, summary, 0, options);
      return JSON.stringify(masked);
    } catch {
      // Fall through to text-pattern masking when JSON is truncated or malformed
    }
  }

  // Handle application/x-www-form-urlencoded strings
  if (/^[^=\s]+=[^&]*(&[^=\s]+=[^&]*)*$/.test(trimmed)) {
    const params = new URLSearchParams(trimmed);
    let touched = false;
    params.forEach((_, key) => {
      if (isSensitiveKey(key, options)) {
        params.set(key, REDACTED_VALUE);
        recordKey(summary, key);
        touched = true;
      }
    });
    if (touched) return params.toString();
  }

  return maskTextPatterns(body, summary, options);
}

export function maskTimelineEvent(
  event: TimelineEvent,
  options?: MaskOptions,
): MaskResult<TimelineEvent> {
  const summary = createEmptyRedactionSummary();

  switch (event.category) {
    case 'network':
      return {
        value: {
          ...event,
          url: maskUrl(event.url, summary, options),
          requestHeaders: maskHeaders(event.requestHeaders, summary, options),
          responseHeaders: maskHeaders(event.responseHeaders, summary, options),
          requestBody: maskBody(event.requestBody, summary, options),
          responseBody: maskBody(event.responseBody, summary, options),
          graphqlErrors: event.graphqlErrors?.map((msg) => maskTextPatterns(msg, summary, options)),
          error: event.error ? maskTextPatterns(event.error, summary, options) : undefined,
        },
        summary,
      };
    case 'console':
      return {
        value: {
          ...event,
          args: event.args.map((arg) => maskBody(arg, summary, options) ?? ''),
          stack: event.stack ? maskTextPatterns(event.stack, summary, options) : undefined,
        },
        summary,
      };
    case 'error':
      return {
        value: {
          ...event,
          message: maskTextPatterns(event.message, summary, options),
          stack: event.stack ? maskTextPatterns(event.stack, summary, options) : undefined,
          filename: event.filename ? maskUrl(event.filename, summary, options) : undefined,
        },
        summary,
      };
    case 'navigation':
      return {
        value: {
          ...event,
          fromUrl: maskUrl(event.fromUrl, summary, options),
          toUrl: maskUrl(event.toUrl, summary, options),
        },
        summary,
      };
    case 'action':
      return {
        value: {
          ...event,
          label: event.label ? maskTextPatterns(event.label, summary, options) : undefined,
        },
        summary,
      };
  }
}
