import { Loader2, RefreshCw, Settings, Sparkles } from 'lucide-react';
import { formatLocalDateTime, formatLocalTime } from '../core/time';
import { PROVIDER_PRESETS, type AISettings, type AITriageResult } from '../core/types/ai';

interface AITriageCardProps {
  triage: AITriageResult | undefined;
  settings: AISettings;
  loading: boolean;
  error: string | null;
  onAnalyze: () => void;
  onOpenSettings: () => void;
}

const SCOPE_STYLES: Record<AITriageResult['scope'], string> = {
  frontend: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  backend: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  network: 'border-orange-500/30 bg-orange-500/15 text-orange-300',
  unknown: 'border-zinc-700 bg-zinc-800 text-zinc-300',
};

export function AITriageCard({
  triage,
  settings,
  loading,
  error,
  onAnalyze,
  onOpenSettings,
}: AITriageCardProps) {
  const needsKey = PROVIDER_PRESETS[settings.provider].requiresApiKey && !settings.apiKey.trim();

  if (!triage) {
    return (
      <section className="border-b border-zinc-800/80 bg-[#0B0B10] px-3 py-2">
        <div className="flex items-center gap-2">
          {needsKey ? (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-200"
            >
              <Settings className="h-3.5 w-3.5" />
              Configure AI Provider ({PROVIDER_PRESETS[settings.provider].label})
            </button>
          ) : (
            <button
              type="button"
              onClick={onAnalyze}
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/20 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {loading ? 'Analyzing masked Capture...' : `Analyze with AI (${settings.model})`}
            </button>
          )}
        </div>
        {error && (
          <p className="mt-1.5 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] text-rose-200">
            {error}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="border-b border-zinc-800/80 bg-amber-500/[0.04] px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-[11px] font-semibold text-zinc-100">Triage Report</span>
          <span className={`rounded border px-1.5 py-px text-[9px] font-semibold uppercase ${SCOPE_STYLES[triage.scope]}`}>
            {triage.scope}
          </span>
          <span className="rounded border border-zinc-700 bg-zinc-900 px-1 py-px font-mono text-[9px] text-zinc-400">
            {triage.confidence}
          </span>
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading}
          title="Re-analyze with AI"
          className="rounded p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-amber-300 disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-200">{triage.rootCause}</p>

      <ul className="mt-1.5 space-y-0.5 text-[10px] text-zinc-400">
        {triage.suggestedFix.map((step, i) => (
          <li key={i} className="leading-snug">
            <span className="mr-1 text-amber-400">→</span>
            {step}
          </li>
        ))}
      </ul>

      <p className="mt-1.5 font-mono text-[9px] text-zinc-600" title={formatLocalDateTime(triage.generatedAt)}>
        {triage.provider}/{triage.model} · {formatLocalTime(triage.generatedAt)}
      </p>

      {error && (
        <p className="mt-1.5 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] text-rose-200">
          {error}
        </p>
      )}
    </section>
  );
}
