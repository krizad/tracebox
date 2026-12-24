import { runAITriage, testAIConnection } from '../core/ai/client';
import { mergeRedactionSummaries } from '../core/masking/pii-masker';
import type { Capture, CaptureTrigger, TabStatus } from '../core/types/capture';
import type { RuntimeMessage } from '../core/types/messages';
import { isOriginMonitored, isTrackableUrl, urlToOriginPattern } from '../shared/origins';
import {
  clearTabSessionData,
  deleteTabCapture,
  getAISettings,
  getMonitoredOrigins,
  getPagehideFlush,
  getTabCaptures,
  removeMonitoredOrigin,
  saveAISettings,
  savePagehideFlush,
  saveTabCapture,
  setMonitoredOrigins,
  updateTabCaptureTriage,
} from '../shared/storage';

const MAIN_SCRIPT_ID = 'blackbox-main';
const ISOLATED_SCRIPT_ID = 'blackbox-isolated';

async function syncRegisteredContentScripts(): Promise<void> {
  const origins = await getMonitoredOrigins();
  const permittedOrigins: string[] = [];
  for (const origin of origins) {
    try {
      const allowed = await chrome.permissions.contains({ origins: [origin] });
      if (allowed) permittedOrigins.push(origin);
    } catch {
      // Skip malformed or revoked origin patterns
    }
  }

  try {
    await chrome.scripting.unregisterContentScripts({
      ids: [MAIN_SCRIPT_ID, ISOLATED_SCRIPT_ID],
    });
  } catch {
    // Not registered yet
  }

  if (permittedOrigins.length === 0) return;

  await chrome.scripting.registerContentScripts([
    {
      id: MAIN_SCRIPT_ID,
      matches: permittedOrigins,
      js: ['flight-recorder-main.js'],
      runAt: 'document_start',
      world: 'MAIN',
      allFrames: false,
      persistAcrossSessions: true,
    },
    {
      id: ISOLATED_SCRIPT_ID,
      matches: permittedOrigins,
      js: ['flight-recorder-isolated.js'],
      runAt: 'document_start',
      world: 'ISOLATED',
      allFrames: false,
      persistAcrossSessions: true,
    },
  ]);
}

async function injectIntoTabNow(tabId: number): Promise<void> {
  await chrome.scripting.executeScript({
    target: { tabId, allFrames: false },
    files: ['flight-recorder-main.js'],
    world: 'MAIN',
  });
  await chrome.scripting.executeScript({
    target: { tabId, allFrames: false },
    files: ['flight-recorder-isolated.js'],
    world: 'ISOLATED',
  });
}

async function updateBadge(tabId: number, count: number): Promise<void> {
  const text = count > 0 ? (count > 99 ? '99+' : String(count)) : '';
  await chrome.action.setBadgeText({ tabId, text });
  if (count > 0) {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: '#E11D48' });
    await chrome.action.setBadgeTextColor({ tabId, color: '#FFFFFF' });
  }
}

async function buildTabStatus(tabId: number): Promise<TabStatus> {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  const url = tab?.url ?? '';
  const origins = await getMonitoredOrigins();
  const captures = await getTabCaptures(tabId);
  const errorCount = captures.reduce(
    (sum, c) => sum + c.summary.errorCount + c.summary.failedRequestCount + c.summary.consoleErrorCount,
    0,
  );

  return {
    tabId,
    url,
    originPattern: urlToOriginPattern(url),
    isTrackable: isTrackableUrl(url),
    isMonitored: isOriginMonitored(url, origins),
    errorCount,
    captures,
  };
}

function broadcastTabState(status: TabStatus): void {
  const msg: RuntimeMessage = { type: 'TAB_STATE_UPDATED', payload: status };
  void chrome.runtime.sendMessage(msg)?.catch?.(() => {
    // Side Panel might be closed
  });
}

async function mergeWithPagehideContext(tabId: number, capture: Capture): Promise<Capture> {
  const flushed = await getPagehideFlush(tabId);
  if (!flushed) return { ...capture, tabId };

  const cutoff = capture.capturedAt - capture.windowMs;
  const existingIds = new Set(capture.events.map((e) => e.id));
  const carriedOver = flushed.events.filter(
    (e) => e.timestamp >= cutoff && !existingIds.has(e.id),
  );

  if (carriedOver.length === 0) return { ...capture, tabId };

  const mergedEvents = [...carriedOver, ...capture.events].sort(
    (a, b) => a.timestamp - b.timestamp,
  );

  return {
    ...capture,
    tabId,
    events: mergedEvents,
    summary: {
      totalEvents: mergedEvents.length,
      errorCount: mergedEvents.filter((e) => e.category === 'error').length,
      failedRequestCount: mergedEvents.filter((e) => e.category === 'network' && e.isFailure).length,
      consoleErrorCount: mergedEvents.filter(
        (e) => e.category === 'console' && e.level === 'error',
      ).length,
    },
    redaction: mergeRedactionSummaries([flushed.redaction, capture.redaction]),
  };
}

async function captureVisibleTabScreenshot(tabId: number): Promise<string | undefined> {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab.active || typeof tab.windowId !== 'number') return undefined;
    return await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: 'jpeg',
      quality: 65,
    });
  } catch {
    return undefined;
  }
}

function sendRecordingActive(tabId: number, active: boolean): void {
  void chrome.tabs
    .sendMessage(tabId, {
      type: 'SET_RECORDING_ACTIVE',
      payload: { active },
    } satisfies RuntimeMessage)
    ?.catch?.(() => {});
}

async function performCapture(tabId: number, trigger: CaptureTrigger): Promise<Capture | null> {
  try {
    const raw = (await chrome.tabs.sendMessage(tabId, {
      type: 'REQUEST_CAPTURE',
      payload: { trigger, tabId },
    } satisfies RuntimeMessage)) as Capture | undefined;

    if (!raw) return null;
    const enriched = await mergeWithPagehideContext(tabId, raw);

    if (trigger === 'manual' || trigger === 'shortcut') {
      const settings = await getAISettings();
      if (settings.captureScreenshot) {
        const screenshotDataUrl = await captureVisibleTabScreenshot(tabId);
        if (screenshotDataUrl) {
          enriched.screenshotDataUrl = screenshotDataUrl;
        }
      }
    }

    await saveTabCapture(tabId, enriched);
    const status = await buildTabStatus(tabId);
    broadcastTabState(status);
    return enriched;
  } catch {
    return null;
  }
}

export default defineBackground(() => {
  void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

  chrome.runtime.onInstalled.addListener(() => {
    void syncRegisteredContentScripts();
  });

  chrome.runtime.onStartup.addListener(() => {
    void syncRegisteredContentScripts();
  });

  chrome.commands.onCommand.addListener((command) => {
    if (command !== 'capture-bug') return;
    void (async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;
      const captured = await performCapture(tab.id, 'shortcut');
      if (captured) {
        await chrome.action.setBadgeText({ tabId: tab.id, text: 'OK' });
        await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: '#F59E0B' });
      }
    })();
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    void clearTabSessionData(tabId);
  });

  chrome.runtime.onMessage.addListener((message: RuntimeMessage, sender, sendResponse) => {
    const senderTabId = sender.tab?.id;

    switch (message.type) {
      case 'SIGNAL_ERROR_DETECTED': {
        if (typeof senderTabId === 'number') {
          void updateBadge(senderTabId, message.payload.count);
        }
        sendResponse({ ok: true });
        return false;
      }

      case 'FLUSH_PAGEHIDE': {
        if (typeof senderTabId === 'number') {
          void savePagehideFlush(senderTabId, message.payload);
        }
        sendResponse({ ok: true });
        return false;
      }

      case 'SAVE_AUTO_CAPTURE': {
        if (typeof senderTabId === 'number') {
          void (async () => {
            const enriched = await mergeWithPagehideContext(senderTabId, message.payload);
            await saveTabCapture(senderTabId, enriched);
            const status = await buildTabStatus(senderTabId);
            broadcastTabState(status);
            sendResponse({ ok: true });
          })();
          return true;
        }
        sendResponse({ ok: false });
        return false;
      }

      case 'TRIGGER_MANUAL_CAPTURE': {
        void (async () => {
          const captured = await performCapture(message.payload.tabId, 'manual');
          sendResponse({ capture: captured });
        })();
        return true;
      }

      case 'GET_TAB_STATE': {
        void (async () => {
          const status = await buildTabStatus(message.payload.tabId);
          sendResponse(status);
        })();
        return true;
      }

      case 'ENABLE_ORIGIN': {
        void (async () => {
          const current = await getMonitoredOrigins();
          await setMonitoredOrigins([...current, message.payload.originPattern]);
          await syncRegisteredContentScripts();
          try {
            await injectIntoTabNow(message.payload.tabId);
          } catch {
            // May fail on restricted pages
          }
          sendRecordingActive(message.payload.tabId, true);
          const status = await buildTabStatus(message.payload.tabId);
          broadcastTabState(status);
          sendResponse(status);
        })();
        return true;
      }

      case 'DISABLE_ORIGIN': {
        void (async () => {
          await removeMonitoredOrigin(message.payload.originPattern);
          await syncRegisteredContentScripts();
          sendRecordingActive(message.payload.tabId, false);
          await updateBadge(message.payload.tabId, 0);
          const status = await buildTabStatus(message.payload.tabId);
          broadcastTabState(status);
          sendResponse(status);
        })();
        return true;
      }

      case 'GET_MONITORED_ORIGINS': {
        void (async () => {
          const origins = await getMonitoredOrigins();
          sendResponse(origins);
        })();
        return true;
      }

      case 'REMOVE_MONITORED_ORIGIN': {
        void (async () => {
          const { originPattern, activeTabId } = message.payload;
          const updatedOrigins = await removeMonitoredOrigin(originPattern);
          await syncRegisteredContentScripts();
          const tabs = await chrome.tabs.query({}).catch(() => []);
          for (const tab of tabs) {
            if (typeof tab.id !== 'number' || !tab.url) continue;
            if (urlToOriginPattern(tab.url) === originPattern) {
              sendRecordingActive(tab.id, false);
              await updateBadge(tab.id, 0).catch(() => {});
            }
          }
          if (typeof activeTabId === 'number') {
            const status = await buildTabStatus(activeTabId);
            broadcastTabState(status);
          }
          sendResponse(updatedOrigins);
        })();
        return true;
      }

      case 'REINJECT_TAB': {
        void (async () => {
          try {
            await injectIntoTabNow(message.payload.tabId);
            sendRecordingActive(message.payload.tabId, true);
            sendResponse({ ok: true });
          } catch (err) {
            sendResponse({
              ok: false,
              error: err instanceof Error ? err.message : String(err),
            });
          }
        })();
        return true;
      }

      case 'DELETE_CAPTURE': {
        void (async () => {
          await deleteTabCapture(message.payload.tabId, message.payload.captureId);
          const status = await buildTabStatus(message.payload.tabId);
          broadcastTabState(status);
          sendResponse(status);
        })();
        return true;
      }

      case 'CLEAR_TAB_DATA': {
        void (async () => {
          await clearTabSessionData(message.payload.tabId);
          await updateBadge(message.payload.tabId, 0);
          void chrome.tabs
            .sendMessage(message.payload.tabId, {
              type: 'CLEAR_TAB_DATA',
              payload: { tabId: message.payload.tabId },
            } satisfies RuntimeMessage)
            ?.catch?.(() => {});
          const status = await buildTabStatus(message.payload.tabId);
          broadcastTabState(status);
          sendResponse(status);
        })();
        return true;
      }

      case 'GET_AI_SETTINGS': {
        void (async () => {
          const settings = await getAISettings();
          sendResponse(settings);
        })();
        return true;
      }

      case 'SAVE_AI_SETTINGS': {
        void (async () => {
          const saved = await saveAISettings(message.payload);
          sendResponse(saved);
        })();
        return true;
      }

      case 'TEST_AI_CONNECTION': {
        void (async () => {
          const result = await testAIConnection(message.payload);
          sendResponse(result);
        })();
        return true;
      }

      case 'RUN_AI_TRIAGE': {
        void (async () => {
          try {
            const { tabId, captureId } = message.payload;
            const settings = await getAISettings();
            const captures = await getTabCaptures(tabId);
            const target = captures.find((c) => c.id === captureId);
            if (!target) {
              sendResponse({ error: 'Capture not found.' });
              return;
            }
            const triage = await runAITriage(target, settings);
            await updateTabCaptureTriage(tabId, captureId, triage);
            const status = await buildTabStatus(tabId);
            broadcastTabState(status);
            sendResponse({ triage });
          } catch (err) {
            sendResponse({
              error: err instanceof Error ? err.message : String(err),
            });
          }
        })();
        return true;
      }

      default:
        return false;
    }
  });
});
