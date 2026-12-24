import { RollingBuffer } from '../core/buffer/rolling-buffer';
import { getCssSelector } from '../core/interceptors/selector';
import {
  maskTimelineEvent,
  maskUrl,
  createEmptyRedactionSummary,
  mergeRedactionSummaries,
} from '../core/masking/pii-masker';
import {
  DEFAULT_BUFFER_CONFIG,
  DEFAULT_RECORDING_WINDOW_MINUTES,
  normalizeRecordingWindow,
  RECORDING_WINDOW_PRESETS,
  type RecordingWindowMinutes,
} from '../core/types/buffer';
import type { Capture, CaptureTrigger, EnvironmentSnapshot, RedactionSummary } from '../core/types/capture';
import type { TimelineEvent } from '../core/types/events';
import {
  MAIN_MESSAGE_SOURCE,
  type MainToIsolatedMessage,
  type RuntimeMessage,
} from '../core/types/messages';

declare global {
  interface Window {
    __AI_BLACKBOX_ISOLATED_INSTALLED__?: boolean;
  }
}

const AUTO_SNAPSHOT_DEBOUNCE_MS = 3000;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function getEnvironmentSnapshot(): EnvironmentSnapshot {
  const summary = createEmptyRedactionSummary();
  return {
    url: maskUrl(window.location.href, summary),
    title: document.title.slice(0, 140),
    viewport: { width: window.innerWidth, height: window.innerHeight },
    devicePixelRatio: window.devicePixelRatio || 1,
    userAgent: navigator.userAgent,
    language: navigator.language,
    capturedAt: Date.now(),
  };
}

function safeSendMessage(msg: RuntimeMessage): void {
  try {
    void chrome.runtime.sendMessage(msg)?.catch?.(() => {
      // Service worker asleep or panel closed
    });
  } catch {
    // Extension context invalidated after reload
  }
}

export default defineUnlistedScript(() => {
  if (window.__AI_BLACKBOX_ISOLATED_INSTALLED__) return;
  window.__AI_BLACKBOX_ISOLATED_INSTALLED__ = true;

  const buffer = new RollingBuffer(DEFAULT_BUFFER_CONFIG);
  let redactionSummaries: RedactionSummary[] = [];
  let customMaskKeys: string[] = [];
  let activeWindowMinutes: RecordingWindowMinutes = DEFAULT_RECORDING_WINDOW_MINUTES;
  let errorBadgeCount = 0;
  let autoSnapshotTimer: number | null = null;
  let pendingAutoTrigger: CaptureTrigger | null = null;

  function applyWindowSetting(value: unknown): void {
    activeWindowMinutes = normalizeRecordingWindow(value);
    const preset = RECORDING_WINDOW_PRESETS[activeWindowMinutes];
    buffer.updateConfig({
      maxAgeMs: preset.maxAgeMs,
      maxEvents: preset.maxEvents,
      maxBytes: preset.maxBytes,
    });
  }

  // Read ONLY customMaskKeys & recordingWindowMinutes (never touch or hold apiKey inside content scripts)
  void chrome.storage.local
    .get('aiSettings')
    .then((result) => {
      const stored = result.aiSettings as
        | { customMaskKeys?: unknown; recordingWindowMinutes?: unknown }
        | undefined;
      if (Array.isArray(stored?.customMaskKeys)) {
        customMaskKeys = stored.customMaskKeys.filter((k): k is string => typeof k === 'string');
      }
      applyWindowSetting(stored?.recordingWindowMinutes);
    })
    .catch(() => {});

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes.aiSettings) return;
    const next = changes.aiSettings.newValue as
      | { customMaskKeys?: unknown; recordingWindowMinutes?: unknown }
      | undefined;
    customMaskKeys = Array.isArray(next?.customMaskKeys)
      ? next.customMaskKeys.filter((k): k is string => typeof k === 'string')
      : [];
    applyWindowSetting(next?.recordingWindowMinutes);
  });

  function buildCapture(trigger: CaptureTrigger, tabId = -1): Capture {
    const activePreset = RECORDING_WINDOW_PRESETS[activeWindowMinutes];
    const events = buffer.snapshot(Date.now());
    const errorCount = events.filter((e) => e.category === 'error').length;
    const failedRequestCount = events.filter((e) => e.category === 'network' && e.isFailure).length;
    const consoleErrorCount = events.filter(
      (e) => e.category === 'console' && e.level === 'error',
    ).length;

    return {
      id: makeId('cap'),
      tabId,
      trigger,
      capturedAt: Date.now(),
      windowMs: activePreset.maxAgeMs,
      environment: getEnvironmentSnapshot(),
      events,
      summary: {
        totalEvents: events.length,
        errorCount,
        failedRequestCount,
        consoleErrorCount,
      },
      redaction: mergeRedactionSummaries(redactionSummaries),
    };
  }

  function scheduleAutoSnapshot(kind: 'error' | 'network'): void {
    const trigger: CaptureTrigger = kind === 'error' ? 'auto-error' : 'auto-network';
    // Preserve highest severity trigger if multiple arrive within debounce window
    if (!pendingAutoTrigger || pendingAutoTrigger === 'auto-network') {
      pendingAutoTrigger = trigger;
    }

    if (autoSnapshotTimer !== null) return;
    autoSnapshotTimer = window.setTimeout(() => {
      const activeTrigger = pendingAutoTrigger ?? 'auto-error';
      pendingAutoTrigger = null;
      autoSnapshotTimer = null;
      const capture = buildCapture(activeTrigger);
      safeSendMessage({ type: 'SAVE_AUTO_CAPTURE', payload: capture });
    }, AUTO_SNAPSHOT_DEBOUNCE_MS);
  }

  function ingestEvent(raw: TimelineEvent): void {
    const { value: masked, summary } = maskTimelineEvent(raw, { customKeys: customMaskKeys });
    buffer.push(masked);
    if (summary.totalMaskedItems > 0) {
      redactionSummaries.push(summary);
      const maxSummaryCount = RECORDING_WINDOW_PRESETS[activeWindowMinutes].maxEvents;
      if (redactionSummaries.length > maxSummaryCount) {
        redactionSummaries = redactionSummaries.slice(-maxSummaryCount);
      }
    }

    const isError = masked.category === 'error' || (masked.category === 'console' && masked.level === 'error');
    const isFailedNetwork = masked.category === 'network' && masked.isFailure;

    if (isError || isFailedNetwork) {
      errorBadgeCount += 1;
      const kind = isError ? 'error' : 'network';
      safeSendMessage({
        type: 'SIGNAL_ERROR_DETECTED',
        payload: { kind, count: errorBadgeCount },
      });
      scheduleAutoSnapshot(kind);
    }
  }

  // Record initial load marker
  ingestEvent({
    id: makeId('nav'),
    timestamp: Date.now(),
    category: 'navigation',
    fromUrl: document.referrer || '',
    toUrl: window.location.href,
    trigger: 'load',
  });

  // 1. Listen to MAIN world events
  window.addEventListener('message', (ev: MessageEvent<unknown>) => {
    if (ev.source !== window) return;
    const data = ev.data as Partial<MainToIsolatedMessage> | null;
    if (!data || data.source !== MAIN_MESSAGE_SOURCE || data.v !== 1 || !data.event) return;
    ingestEvent(data.event);
  });

  // 2. Capture DOM user actions (strict metadata-only for inputs)
  document.addEventListener(
    'click',
    (ev) => {
      const target = ev.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest('button, a, [role="button"], input[type="submit"], input[type="button"]') ?? target;
      const rawText = (
        interactive.getAttribute('aria-label') ||
        (interactive instanceof HTMLElement ? interactive.innerText : '') ||
        ''
      )
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 60);

      ingestEvent({
        id: makeId('act'),
        timestamp: Date.now(),
        category: 'action',
        actionType: 'click',
        selector: getCssSelector(interactive),
        tagName: interactive.tagName.toLowerCase(),
        label: rawText || undefined,
      });
    },
    true,
  );

  document.addEventListener(
    'change',
    (ev) => {
      const target = ev.target;
      if (
        !(target instanceof HTMLInputElement) &&
        !(target instanceof HTMLTextAreaElement) &&
        !(target instanceof HTMLSelectElement)
      ) {
        return;
      }

      // STRICT MASK-AT-INGESTION: Never read or store actual input value
      const valueLength = typeof target.value === 'string' ? target.value.length : 0;
      ingestEvent({
        id: makeId('inp'),
        timestamp: Date.now(),
        category: 'action',
        actionType: 'input',
        selector: getCssSelector(target),
        tagName: target.tagName.toLowerCase(),
        valueLength,
      });
    },
    true,
  );

  document.addEventListener(
    'submit',
    (ev) => {
      const target = ev.target;
      if (!(target instanceof HTMLFormElement)) return;
      ingestEvent({
        id: makeId('sub'),
        timestamp: Date.now(),
        category: 'action',
        actionType: 'submit',
        selector: getCssSelector(target),
        tagName: 'form',
      });
    },
    true,
  );

  // 3. Flush buffer on pagehide so hard reloads/redirects retain pre-navigation context
  window.addEventListener('pagehide', () => {
    const events = buffer.snapshot(Date.now()).slice(-50);
    if (events.length === 0) return;
    safeSendMessage({
      type: 'FLUSH_PAGEHIDE',
      payload: {
        url: maskUrl(window.location.href, createEmptyRedactionSummary()),
        events,
        redaction: mergeRedactionSummaries(redactionSummaries),
        flushedAt: Date.now(),
      },
    });
  });

  // 4. Respond to capture requests from background service worker
  chrome.runtime.onMessage.addListener((message: RuntimeMessage, _sender, sendResponse) => {
    if (message?.type === 'REQUEST_CAPTURE') {
      sendResponse(buildCapture(message.payload.trigger, message.payload.tabId));
      return false;
    }
    if (message?.type === 'CLEAR_TAB_DATA') {
      buffer.clear();
      redactionSummaries = [];
      errorBadgeCount = 0;
      sendResponse({ ok: true });
      return false;
    }
    return false;
  });
});
