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
