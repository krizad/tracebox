import type { NetworkEvent } from '../types/events';

const NOISE_HEADER_EXACT = new Set([
  'user-agent',
  'accept-encoding',
  'accept-language',
  'priority',
  'connection',
  'host',
  'content-length',
  'origin',
  'referer',
  'dnt',
  'pragma',
  'cache-control',
  'upgrade-insecure-requests',
]);

const NOISE_HEADER_PREFIXES = ['sec-ch-', 'sec-fetch-'];

function isNoiseHeader(headerName: string): boolean {
  const lower = headerName.toLowerCase();
  if (NOISE_HEADER_EXACT.has(lower)) return true;
  return NOISE_HEADER_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

function shellEscapeSingleQuote(value: string): string {
  return `'${value.replace(/'/g, `'\"'\"'`)}'`;
}

export function toCleanCurl(event: NetworkEvent): string {
  const method = (event.method || 'GET').toUpperCase();
  const lines: string[] = [`curl -X ${method} ${shellEscapeSingleQuote(event.url)}`];

  const sortedHeaders = Object.entries(event.requestHeaders).sort(([a], [b]) =>
    a.toLowerCase().localeCompare(b.toLowerCase()),
  );

  for (const [key, value] of sortedHeaders) {
    if (isNoiseHeader(key)) continue;
    lines.push(`  -H ${shellEscapeSingleQuote(`${key}: ${value}`)}`);
  }

  if (event.requestBody && method !== 'GET' && method !== 'HEAD') {
    lines.push(`  --data-raw ${shellEscapeSingleQuote(event.requestBody)}`);
  }

  return lines.join(' \\\n');
}

function formatResponseBody(body: string): string {
  const trimmed = body.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return body;
  try {
    return JSON.stringify(JSON.parse(trimmed), null, 2);
  } catch {
    return body;
  }
}

export function toCurlWithResponse(event: NetworkEvent): string {
  const parts: string[] = [toCleanCurl(event), ''];
  const duration = Math.round(event.durationMs);

  if (event.status === 0) {
    parts.push(`# Response: NETWORK_ERROR (${duration}ms)`);
    if (event.error) {
      parts.push(`# Error: ${event.error}`);
    }
  } else {
    const statusLabel = event.statusText ? `${event.status} ${event.statusText}` : String(event.status);
    parts.push(`# Response: ${statusLabel} (${duration}ms)`);
  }

  if (event.graphqlErrors && event.graphqlErrors.length > 0) {
    parts.push(`# GraphQL Errors: ${event.graphqlErrors.join('; ')}`);
  }

  if (event.responseBody) {
    if (event.truncated?.responseBody) {
      parts.push('# (Response body truncated)');
    }
    parts.push(formatResponseBody(event.responseBody));
  } else if (!event.error) {
    parts.push('# (No response body)');
  }

  return parts.join('\n');
}
