export const DEFAULT_MONITORED_ORIGINS = [
  'http://localhost/*',
  'http://127.0.0.1/*',
] as const;

export function isTrackableUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function urlToOriginPattern(url: string | undefined): string | null {
  if (!url || !isTrackableUrl(url)) return null;
  try {
    const parsed = new URL(url);
    // Chrome match patterns ignore ports in host_permissions/content scripts
    return `${parsed.protocol}//${parsed.hostname}/*`;
  } catch {
    return null;
  }
}

export function isOriginMonitored(url: string | undefined, monitoredOrigins: string[]): boolean {
  const pattern = urlToOriginPattern(url);
  if (!pattern) return false;
  return monitoredOrigins.includes(pattern);
}

export function formatOriginLabel(pattern: string): string {
  return pattern.replace(/^https?:\/\//, '').replace(/\/\*$/, '');
}
