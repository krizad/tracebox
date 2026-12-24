import { CheckCircle2, Eye, EyeOff, Loader2, Save, Trash2, X, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  PROVIDER_PRESETS,
  type AIConnectionTestResult,
  type AIProviderId,
  type AISettings,
} from '../core/types/ai';
import {
  RECORDING_WINDOW_OPTIONS,
  RECORDING_WINDOW_PRESETS,
  type RecordingWindowMinutes,
} from '../core/types/buffer';
import type { RuntimeMessage } from '../core/types/messages';
import {
  DEFAULT_MONITORED_ORIGINS,
  formatOriginLabel,
  urlToOriginPattern,
} from '../shared/origins';

interface SettingsDrawerProps {
  initialSettings: AISettings;
  activeTabId?: number;
  onClose: () => void;
  onSaved: (settings: AISettings) => void;
}

const PROVIDER_ORDER: AIProviderId[] = ['openai', 'gemini', 'ollama', 'custom'];

async function ensureHostPermission(baseUrl: string): Promise<boolean> {
  const pattern = urlToOriginPattern(baseUrl);
  if (!pattern) return true;
  if ((DEFAULT_MONITORED_ORIGINS as readonly string[]).includes(pattern)) {
    return true;
  }
  try {
    const alreadyGranted = await chrome.permissions.contains({ origins: [pattern] });
    if (alreadyGranted) return true;
    // Must be called directly inside the user click handler
    return await chrome.permissions.request({ origins: [pattern] });
  } catch {
    return false;
  }
}

export function SettingsDrawer({
  initialSettings,
  activeTabId,
  onClose,
  onSaved,
}: SettingsDrawerProps) {
  const [provider, setProvider] = useState<AIProviderId>(initialSettings.provider);
  const [baseUrl, setBaseUrl] = useState(initialSettings.baseUrl);
  const [model, setModel] = useState(initialSettings.model);
  const [apiKey, setApiKey] = useState(initialSettings.apiKey);
  const [customKeysText, setCustomKeysText] = useState(initialSettings.customMaskKeys.join(', '));
  const [windowMinutes, setWindowMinutes] = useState<RecordingWindowMinutes>(
    initialSettings.recordingWindowMinutes,
  );
  const [captureScreenshot, setCaptureScreenshot] = useState(initialSettings.captureScreenshot);
  const [maskPiiPatterns, setMaskPiiPatterns] = useState(initialSettings.maskPiiPatterns);
  const [monitoredOrigins, setMonitoredOrigins] = useState<string[]>([
    ...DEFAULT_MONITORED_ORIGINS,
  ]);
  const [removingOrigin, setRemovingOrigin] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<AIConnectionTestResult | null>(null);
  const [permissionWarning, setPermissionWarning] = useState<string | null>(null);

  useEffect(() => {
    void chrome.runtime
      .sendMessage({ type: 'GET_MONITORED_ORIGINS' } satisfies RuntimeMessage)
      .then((res) => {
        if (Array.isArray(res)) {
          setMonitoredOrigins(res as string[]);
        }
      })
      .catch(() => {});
  }, []);

  function buildDraft(): AISettings {
    return {
      provider,
      baseUrl: baseUrl.trim(),
      model: model.trim(),
      apiKey: apiKey.trim(),
      customMaskKeys: customKeysText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      recordingWindowMinutes: windowMinutes,
      captureScreenshot,
      maskPiiPatterns,
    };
  }

  async function handleRemoveOrigin(originPattern: string) {
    setRemovingOrigin(originPattern);
    try {
      // Must be called directly inside the user click handler
      await chrome.permissions.remove({ origins: [originPattern] }).catch(() => false);
      const updated = (await chrome.runtime.sendMessage({
        type: 'REMOVE_MONITORED_ORIGIN',
        payload: { originPattern, activeTabId },
      } satisfies RuntimeMessage)) as string[] | undefined;
      if (Array.isArray(updated)) {
        setMonitoredOrigins(updated);
      } else {
        setMonitoredOrigins((prev) => prev.filter((o) => o !== originPattern));
      }
    } finally {
      setRemovingOrigin(null);
    }
  }

  function handleProviderChange(nextProvider: AIProviderId) {
    setProvider(nextProvider);
    setTestResult(null);
    setPermissionWarning(null);
    if (nextProvider !== 'custom') {
      const preset = PROVIDER_PRESETS[nextProvider];
      setBaseUrl(preset.baseUrl);
      setModel(preset.model);
    }
  }

  async function handleTestConnection() {
    setPermissionWarning(null);
    setTestResult(null);
    const draft = buildDraft();
    const granted = await ensureHostPermission(draft.baseUrl);
    if (!granted) {
      setPermissionWarning('Host permission denied for this AI endpoint URL.');
      return;
    }

    setTesting(true);
    try {
      const res = (await chrome.runtime.sendMessage({
        type: 'TEST_AI_CONNECTION',
        payload: draft,
      } satisfies RuntimeMessage)) as AIConnectionTestResult | undefined;
      if (res) setTestResult(res);
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : String(err),
        latencyMs: 0,
      });
    } finally {
      setTesting(false);
    }
  }

  async function handleSave() {
    setPermissionWarning(null);
    const draft = buildDraft();
    if (draft.baseUrl) {
      const granted = await ensureHostPermission(draft.baseUrl);
      if (!granted) {
        setPermissionWarning('Permission is required so the Background Worker can reach this endpoint.');
        return;
      }
    }

    setSaving(true);
    try {
      const saved = (await chrome.runtime.sendMessage({
        type: 'SAVE_AI_SETTINGS',
        payload: draft,
      } satisfies RuntimeMessage)) as AISettings | undefined;
      onSaved(saved ?? draft);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const preset = PROVIDER_PRESETS[provider];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#09090B]/95 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-[#0C0C0F] px-3 py-2.5">
        <div>
          <h2 className="text-xs font-semibold text-zinc-100">AI Triage & Redaction Settings</h2>
          <p className="text-[10px] text-zinc-500">API keys stay in chrome.storage.local only</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
        <div>
          <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            Recording Window
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {RECORDING_WINDOW_OPTIONS.map((minutes) => {
              const option = RECORDING_WINDOW_PRESETS[minutes];
              const active = windowMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => setWindowMinutes(minutes)}
                  className={`rounded-md border px-2 py-1.5 font-mono text-[11px] font-medium transition ${
                    active
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {option.shortLabel}
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-[10px] text-zinc-500">
            Up to {RECORDING_WINDOW_PRESETS[windowMinutes].maxEvents.toLocaleString()} events /{' '}
            {Math.round(RECORDING_WINDOW_PRESETS[windowMinutes].maxBytes / (1024 * 1024))} MB per
            tab. Updates live without reloading.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            Provider (BYOK)
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {PROVIDER_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleProviderChange(id)}
                className={`rounded-md border px-2 py-1.5 text-[11px] font-medium transition ${
                  provider === id
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                {PROVIDER_PRESETS[id].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            Base URL (OpenAI-Compatible)
          </label>
          <input
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://api.openai.com/v1"
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 font-mono text-[11px] text-zinc-100 outline-none focus:border-amber-500/60"
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            Model
          </label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder={preset.model || 'gpt-4o-mini'}
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 font-mono text-[11px] text-zinc-100 outline-none focus:border-amber-500/60"
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            API Key {preset.requiresApiKey ? '' : '(Optional)'}
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={preset.keyPlaceholder}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-1.5 pl-2.5 pr-8 font-mono text-[11px] text-zinc-100 outline-none focus:border-amber-500/60"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
            >
              {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            Custom Redaction Keys (comma-separated)
          </label>
          <input
            type="text"
            value={customKeysText}
            onChange={(e) => setCustomKeysText(e.target.value)}
            placeholder="national_id, citizen_code, internal_secret"
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 font-mono text-[11px] text-zinc-100 outline-none focus:border-amber-500/60"
          />
          <p className="mt-1 text-[10px] text-zinc-500">
            Extra JSON keys and query params masked at ingestion alongside default PII rules.
          </p>
        </div>

        <div className="space-y-2 rounded-md border border-zinc-800/80 bg-zinc-950/60 p-2.5">
          <label className="flex cursor-pointer items-start justify-between gap-2">
            <div>
              <span className="block text-[11px] font-medium text-zinc-200">
                Attach Screenshot on Capture
              </span>
              <span className="block text-[10px] text-zinc-500">
                Captures the visible tab on manual or shortcut triggers only.
              </span>
            </div>
            <input
              type="checkbox"
              checked={captureScreenshot}
              onChange={(e) => setCaptureScreenshot(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-amber-500"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-2 border-t border-zinc-800/80 pt-2">
            <div>
              <span className="block text-[11px] font-medium text-zinc-200">
                Mask Emails &amp; Credit Cards
              </span>
              <span className="block text-[10px] text-zinc-500">
                Redacts email addresses and Luhn-valid card numbers in text payloads.
              </span>
            </div>
            <input
              type="checkbox"
              checked={maskPiiPatterns}
              onChange={(e) => setMaskPiiPatterns(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-amber-500"
            />
          </label>
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            Monitored Origins ({monitoredOrigins.length})
          </label>
          <div className="space-y-1">
            {monitoredOrigins.map((origin) => {
              const isBuiltIn = (DEFAULT_MONITORED_ORIGINS as readonly string[]).includes(origin);
              return (
                <div
                  key={origin}
                  className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5"
                >
                  <span className="truncate font-mono text-[10px] text-zinc-300">
                    {formatOriginLabel(origin)}
                  </span>
                  {isBuiltIn ? (
                    <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-px text-[9px] text-zinc-500">
                      Built-in
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleRemoveOrigin(origin)}
                      disabled={removingOrigin === origin}
                      title="Remove origin permission"
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[9px] text-zinc-300 transition hover:border-rose-500/50 hover:text-rose-300 disabled:opacity-50"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                      Remove
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {permissionWarning && (
          <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200">
            {permissionWarning}
          </div>
        )}

        {testResult && (
          <div
            className={`flex items-start gap-2 rounded-md border p-2 text-[11px] ${
              testResult.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            )}
            <div className="min-w-0">
              <p className="break-words">{testResult.message}</p>
              {testResult.latencyMs > 0 && (
                <p className="font-mono text-[10px] opacity-70">{testResult.latencyMs}ms</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 border-t border-zinc-800 bg-[#0C0C0F] p-3">
        <button
          type="button"
          onClick={() => void handleTestConnection()}
          disabled={testing || !baseUrl.trim() || !model.trim()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-500 disabled:opacity-50"
        >
          {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Test Connection
        </button>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-[11px] font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          Save Settings
        </button>
      </div>
    </div>
  );
}
