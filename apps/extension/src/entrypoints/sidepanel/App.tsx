import { useCallback, useEffect, useState } from 'react';
import { AITriageCard } from '../../components/AITriageCard';
import { CaptureHeader } from '../../components/CaptureHeader';
import { CaptureSelector } from '../../components/CaptureSelector';
import { ExportBar } from '../../components/ExportBar';
import { NetworkDetail } from '../../components/NetworkDetail';
import { SettingsDrawer } from '../../components/SettingsDrawer';
import {
  isNetworkEvent,
  TimelineList,
  type TimelineFilter,
} from '../../components/TimelineList';
import { DEFAULT_AI_SETTINGS, type AISettings } from '../../core/types/ai';
import { RECORDING_WINDOW_PRESETS } from '../../core/types/buffer';
import type { TabStatus } from '../../core/types/capture';
import type { TimelineEvent } from '../../core/types/events';
import type { RuntimeMessage } from '../../core/types/messages';

export function App() {
  const [status, setStatus] = useState<TabStatus | null>(null);
  const [selectedCaptureId, setSelectedCaptureId] = useState<string | null>(null);
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [aiSettings, setAiSettings] = useState<AISettings>(DEFAULT_AI_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageError, setTriageError] = useState<string | null>(null);

  const loadActiveTabState = useCallback(async () => {
    let [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (!tab?.id) {
      [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    }
    if (!tab?.id) return;
    const result = (await chrome.runtime.sendMessage({
      type: 'GET_TAB_STATE',
      payload: { tabId: tab.id },
    } satisfies RuntimeMessage)) as TabStatus | undefined;

    if (result) {
      setStatus(result);
      setSelectedCaptureId((prev) =>
        prev && result.captures.some((c) => c.id === prev)
          ? prev
          : result.captures[0]?.id ?? null,
      );
    }
  }, []);

  useEffect(() => {
    void loadActiveTabState();
    void chrome.runtime
      .sendMessage({ type: 'GET_AI_SETTINGS' } satisfies RuntimeMessage)
      .then((res) => {
        if (res) setAiSettings(res as AISettings);
      })
      .catch(() => {});

    const onMessage = (message: RuntimeMessage) => {
      if (message?.type === 'TAB_STATE_UPDATED') {
        setStatus((prev) => {
          if (prev && prev.tabId !== message.payload.tabId) return prev;
          return message.payload;
        });
        setSelectedCaptureId((prev) =>
          prev && message.payload.captures.some((c) => c.id === prev)
            ? prev
            : message.payload.captures[0]?.id ?? null,
        );
      }
    };

    const onTabActivated = () => {
      setSelectedEvent(null);
      void loadActiveTabState();
    };

    const onTabUpdated = (_tabId: number, changeInfo: chrome.tabs.TabChangeInfo) => {
      if (changeInfo.status === 'complete' || changeInfo.url) {
        void loadActiveTabState();
      }
    };

    chrome.runtime.onMessage.addListener(onMessage);
    chrome.tabs.onActivated.addListener(onTabActivated);
    chrome.tabs.onUpdated.addListener(onTabUpdated);

    return () => {
      chrome.runtime.onMessage.removeListener(onMessage);
      chrome.tabs.onActivated.removeListener(onTabActivated);
      chrome.tabs.onUpdated.removeListener(onTabUpdated);
    };
  }, [loadActiveTabState]);

  async function handleCapture() {
    if (!status) return;
    setCapturing(true);
    try {
      const response = (await chrome.runtime.sendMessage({
        type: 'TRIGGER_MANUAL_CAPTURE',
        payload: { tabId: status.tabId },
      } satisfies RuntimeMessage)) as { capture?: { id: string } | null } | undefined;

      if (response?.capture?.id) {
        setSelectedCaptureId(response.capture.id);
      }
      await loadActiveTabState();
    } finally {
      setCapturing(false);
    }
  }

  async function handleEnableOrigin() {
    if (!status?.originPattern) return;
    // MUST run directly inside user-gesture click handler
    const granted = await chrome.permissions.request({
      origins: [status.originPattern],
    });
    if (!granted) return;

    const updated = (await chrome.runtime.sendMessage({
      type: 'ENABLE_ORIGIN',
      payload: { tabId: status.tabId, originPattern: status.originPattern },
    } satisfies RuntimeMessage)) as TabStatus | undefined;

    if (updated) setStatus(updated);
  }

  async function handleDisableOrigin() {
    if (!status?.originPattern) return;
    const updated = (await chrome.runtime.sendMessage({
      type: 'DISABLE_ORIGIN',
      payload: { tabId: status.tabId, originPattern: status.originPattern },
    } satisfies RuntimeMessage)) as TabStatus | undefined;

    if (updated) setStatus(updated);
  }

  async function handleClear() {
    if (!status) return;
    const updated = (await chrome.runtime.sendMessage({
      type: 'CLEAR_TAB_DATA',
      payload: { tabId: status.tabId },
    } satisfies RuntimeMessage)) as TabStatus | undefined;
    if (updated) {
      setStatus(updated);
      setSelectedCaptureId(null);
      setSelectedEvent(null);
    }
  }

  async function handleAnalyzeWithAI() {
    if (!status || !activeCapture) return;
    setTriageLoading(true);
    setTriageError(null);
    try {
      const response = (await chrome.runtime.sendMessage({
        type: 'RUN_AI_TRIAGE',
        payload: { tabId: status.tabId, captureId: activeCapture.id },
      } satisfies RuntimeMessage)) as { error?: string } | undefined;

      if (response?.error) {
        setTriageError(response.error);
      } else {
        await loadActiveTabState();
      }
    } catch (err) {
      setTriageError(err instanceof Error ? err.message : String(err));
    } finally {
      setTriageLoading(false);
    }
  }

  const activeCapture =
    status?.captures.find((c) => c.id === selectedCaptureId) ?? status?.captures[0] ?? null;
  const activeWindowPreset = RECORDING_WINDOW_PRESETS[aiSettings.recordingWindowMinutes];

  return (
    <div className="flex h-screen flex-col bg-[#09090B] text-zinc-100">
      <CaptureHeader
        status={status}
        capturing={capturing}
        windowLabel={activeWindowPreset.shortLabel}
        onCapture={() => void handleCapture()}
        onEnableOrigin={() => void handleEnableOrigin()}
        onDisableOrigin={() => void handleDisableOrigin()}
        onClear={() => void handleClear()}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <CaptureSelector
        captures={status?.captures ?? []}
        selectedId={activeCapture?.id ?? null}
        onSelect={(id) => {
          setSelectedCaptureId(id);
          setSelectedEvent(null);
          setTriageError(null);
        }}
      />

      {activeCapture ? (
        <>
          <AITriageCard
            triage={activeCapture.aiTriage}
            settings={aiSettings}
            loading={triageLoading}
            error={triageError}
            onAnalyze={() => void handleAnalyzeWithAI()}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          <TimelineList
            events={activeCapture.events}
            filter={filter}
            onFilterChange={setFilter}
            selectedEventId={selectedEvent?.id ?? null}
            onSelectEvent={(ev) => setSelectedEvent(ev)}
          />

          {isNetworkEvent(selectedEvent) && (
            <NetworkDetail event={selectedEvent} onClose={() => setSelectedEvent(null)} />
          )}

          <ExportBar capture={activeCapture} />
        </>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/70">
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          </div>
          <h2 className="mt-3 text-sm font-medium text-zinc-200">
            {status?.isMonitored ? 'Flight Recorder Armed' : 'Site Not Monitored'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            {status?.isMonitored
              ? `Recording the last ${activeWindowPreset.minutes === 1 ? '60 seconds' : `${activeWindowPreset.minutes} minutes`} silently. Press Capture Bug (⌘⇧B) or trigger an error to inspect the timeline.`
              : 'For privacy, TraceBox only monitors localhost and origins you explicitly allow.'}
          </p>
        </main>
      )}

      {settingsOpen && (
        <SettingsDrawer
          initialSettings={aiSettings}
          onClose={() => setSettingsOpen(false)}
          onSaved={(saved) => {
            setAiSettings(saved);
            setTriageError(null);
          }}
        />
      )}
    </div>
  );
}
