import { Camera, ExternalLink, Settings, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
import type { TabStatus } from '../core/types/capture';
import { formatOriginLabel } from '../shared/origins';

const HOMEPAGE_URL = 'https://tracebox.krida.cloud/';

interface CaptureHeaderProps {
  status: TabStatus | null;
  capturing: boolean;
  windowLabel: string;
  onCapture: () => void;
  onEnableOrigin: () => void;
  onDisableOrigin: () => void;
  onClear: () => void;
  onOpenSettings: () => void;
}

export function CaptureHeader({
  status,
  capturing,
  windowLabel,
  onCapture,
  onEnableOrigin,
  onDisableOrigin,
  onClear,
  onOpenSettings,
}: CaptureHeaderProps) {
  const originLabel = status?.originPattern ? formatOriginLabel(status.originPattern) : 'Restricted page';
  const isDefaultLocalhost =
    status?.originPattern === 'http://localhost/*' || status?.originPattern === 'http://127.0.0.1/*';

  return (
    <header className="border-b border-zinc-800/80 bg-[#0C0C0F] px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <a
            href={HOMEPAGE_URL}
            target="_blank"
            rel="noreferrer"
            title="Open TraceBox Homepage (tracebox.krida.cloud)"
            className="shrink-0 transition hover:opacity-85"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              width={24}
              height={24}
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="7" fill="#D9480F" />
              <rect x="4.5" y="4.5" width="23" height="23" rx="4.5" fill="#141413" />
              <path
                d="M7.5 17H11.5L14 11L17 21.5L19.5 15.5H21.5"
                stroke="#F6F5F0"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="23.2" cy="15.5" r="2.1" fill="#D9480F" />
            </svg>
          </a>
          <div className="min-w-0">
            <a
              href={HOMEPAGE_URL}
              target="_blank"
              rel="noreferrer"
              title="Open TraceBox Homepage (tracebox.krida.cloud)"
              className="group inline-flex max-w-full items-center gap-1 text-xs font-semibold tracking-tight text-zinc-100 transition hover:text-amber-300"
            >
              <span className="truncate">TraceBox</span>
              <ExternalLink className="h-2.5 w-2.5 shrink-0 text-zinc-500 transition group-hover:text-amber-300" />
            </a>
            <p className="truncate font-mono text-[10px] text-zinc-400">{originLabel}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {status?.isMonitored ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              REC {windowLabel}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/60 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
              <ShieldOff className="h-3 w-3" />
              Paused
            </span>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            title="AI Triage & Redaction Settings"
            className="rounded-md border border-zinc-800 bg-zinc-900 p-1 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        {status?.isMonitored ? (
          <>
            <button
              type="button"
              onClick={onCapture}
              disabled={capturing}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              <Camera className="h-3.5 w-3.5" />
              {capturing ? 'Capturing...' : 'Capture Bug'}
              <kbd className="ml-1 rounded bg-zinc-950/20 px-1 py-0.2 font-mono text-[9px]">
                ⌘⇧B
              </kbd>
            </button>

            {!isDefaultLocalhost && (
              <button
                type="button"
                onClick={onDisableOrigin}
                title="Stop monitoring this origin"
                className="inline-flex items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
              >
                <ShieldOff className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onClear}
              title="Clear captures & buffer for this tab"
              className="inline-flex items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        ) : status?.isTrackable ? (
          <button
            type="button"
            onClick={onEnableOrigin}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-amber-500/50 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Enable on this site
          </button>
        ) : (
          <p className="text-[11px] text-zinc-500">
            Open an http/https page to enable the Flight Recorder.
          </p>
        )}
      </div>
    </header>
  );
}
