import { DEFAULT_AI_SETTINGS, type AISettings, type AITriageResult } from '../core/types/ai';
import { normalizeRecordingWindow } from '../core/types/buffer';
import type { Capture } from '../core/types/capture';
import type { FlushedPagehidePayload } from '../core/types/messages';
import { DEFAULT_MONITORED_ORIGINS } from './origins';

const MONITORED_ORIGINS_KEY = 'monitoredOrigins';
export const AI_SETTINGS_KEY = 'aiSettings';
const MAX_CAPTURES_PER_TAB = 10;
const MAX_AUTO_CAPTURES_PER_TAB = 5;

function capturesKey(tabId: number): string {
  return `captures:${tabId}`;
}

function pagehideKey(tabId: number): string {
  return `lastPagehideEvents:${tabId}`;
}

export async function getMonitoredOrigins(): Promise<string[]> {
  const result = await chrome.storage.local.get(MONITORED_ORIGINS_KEY);
  const stored = result[MONITORED_ORIGINS_KEY];
  if (!Array.isArray(stored)) {
    return [...DEFAULT_MONITORED_ORIGINS];
  }
  const merged = new Set([...DEFAULT_MONITORED_ORIGINS, ...stored.filter((x): x is string => typeof x === 'string')]);
  return Array.from(merged);
}

export async function setMonitoredOrigins(origins: string[]): Promise<string[]> {
  const merged = Array.from(new Set([...DEFAULT_MONITORED_ORIGINS, ...origins]));
  await chrome.storage.local.set({ [MONITORED_ORIGINS_KEY]: merged });
  return merged;
}

export async function removeMonitoredOrigin(originPattern: string): Promise<string[]> {
  const current = await getMonitoredOrigins();
  const filtered = current.filter(
    (pattern) =>
      pattern !== originPattern || (DEFAULT_MONITORED_ORIGINS as readonly string[]).includes(pattern),
  );
  await chrome.storage.local.set({ [MONITORED_ORIGINS_KEY]: filtered });
  return filtered;
}

export async function getTabCaptures(tabId: number): Promise<Capture[]> {
  const key = capturesKey(tabId);
  const result = await chrome.storage.session.get(key);
  const list = result[key];
  return Array.isArray(list) ? (list as Capture[]) : [];
}

export async function saveTabCapture(tabId: number, capture: Capture): Promise<Capture[]> {
  const existing = await getTabCaptures(tabId);
  const next = [{ ...capture, tabId }, ...existing.filter((c) => c.id !== capture.id)];

  const kept: Capture[] = [];
  let autoCount = 0;

  for (const item of next) {
    const isAuto = item.trigger === 'auto-error' || item.trigger === 'auto-network';
    if (isAuto) {
      if (autoCount >= MAX_AUTO_CAPTURES_PER_TAB) continue;
      autoCount += 1;
    }
    kept.push(item);
    if (kept.length >= MAX_CAPTURES_PER_TAB) break;
  }

  try {
    await chrome.storage.session.set({ [capturesKey(tabId)]: kept });
    return kept;
  } catch {
    // Fallback if Chrome's 10 MB session storage quota is reached across tabs:
    // First strip screenshots from older captures while keeping the newest capture intact.
    const withoutOldScreenshots = kept.map((item, idx) =>
      idx === 0 || !item.screenshotDataUrl ? item : { ...item, screenshotDataUrl: undefined },
    );
    try {
      await chrome.storage.session.set({ [capturesKey(tabId)]: withoutOldScreenshots });
      return withoutOldScreenshots;
    } catch {
      const trimmed = withoutOldScreenshots.slice(
        0,
        Math.max(1, Math.min(2, withoutOldScreenshots.length)),
      );
      try {
        await chrome.storage.session.set({ [capturesKey(tabId)]: trimmed });
        return trimmed;
      } catch {
        return existing;
      }
    }
  }
}

export async function deleteTabCapture(tabId: number, captureId: string): Promise<Capture[]> {
  const existing = await getTabCaptures(tabId);
  const next = existing.filter((c) => c.id !== captureId);
  await chrome.storage.session.set({ [capturesKey(tabId)]: next });
  return next;
}

export async function savePagehideFlush(tabId: number, payload: FlushedPagehidePayload): Promise<void> {
  await chrome.storage.session.set({
    [pagehideKey(tabId)]: {
      ...payload,
      events: payload.events.slice(-50),
    },
  });
}

export async function getPagehideFlush(tabId: number): Promise<FlushedPagehidePayload | null> {
  const key = pagehideKey(tabId);
  const result = await chrome.storage.session.get(key);
  const value = result[key];
  return value ? (value as FlushedPagehidePayload) : null;
}

export async function clearTabSessionData(tabId: number): Promise<void> {
  await chrome.storage.session.remove([capturesKey(tabId), pagehideKey(tabId)]);
}

export async function getAISettings(): Promise<AISettings> {
  const result = await chrome.storage.local.get(AI_SETTINGS_KEY);
  const stored = result[AI_SETTINGS_KEY] as Partial<AISettings> | undefined;
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_AI_SETTINGS };
  }
  return {
    provider: stored.provider ?? DEFAULT_AI_SETTINGS.provider,
    baseUrl: typeof stored.baseUrl === 'string' ? stored.baseUrl : DEFAULT_AI_SETTINGS.baseUrl,
    model: typeof stored.model === 'string' ? stored.model : DEFAULT_AI_SETTINGS.model,
    apiKey: typeof stored.apiKey === 'string' ? stored.apiKey : '',
    customMaskKeys: Array.isArray(stored.customMaskKeys)
      ? stored.customMaskKeys.filter((k): k is string => typeof k === 'string')
      : [],
    recordingWindowMinutes: normalizeRecordingWindow(stored.recordingWindowMinutes),
    captureScreenshot:
      typeof stored.captureScreenshot === 'boolean'
        ? stored.captureScreenshot
        : DEFAULT_AI_SETTINGS.captureScreenshot,
    maskPiiPatterns:
      typeof stored.maskPiiPatterns === 'boolean'
        ? stored.maskPiiPatterns
        : DEFAULT_AI_SETTINGS.maskPiiPatterns,
  };
}

export async function saveAISettings(settings: AISettings): Promise<AISettings> {
  const normalized: AISettings = {
    provider: settings.provider,
    baseUrl: settings.baseUrl.trim(),
    model: settings.model.trim(),
    apiKey: settings.apiKey.trim(),
    customMaskKeys: settings.customMaskKeys
      .map((k) => k.trim())
      .filter((k) => k.length > 0),
    recordingWindowMinutes: normalizeRecordingWindow(settings.recordingWindowMinutes),
    captureScreenshot: Boolean(settings.captureScreenshot),
    maskPiiPatterns: Boolean(settings.maskPiiPatterns),
  };
  await chrome.storage.local.set({ [AI_SETTINGS_KEY]: normalized });
  return normalized;
}

export async function updateTabCaptureTriage(
  tabId: number,
  captureId: string,
  triage: AITriageResult,
): Promise<Capture[]> {
  const existing = await getTabCaptures(tabId);
  const updated = existing.map((cap) =>
    cap.id === captureId ? { ...cap, aiTriage: triage } : cap,
  );
  await chrome.storage.session.set({ [capturesKey(tabId)]: updated });
  return updated;
}
