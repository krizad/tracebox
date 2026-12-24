import { Shield } from 'lucide-react';
import { formatLocalDateTime, formatLocalTime, getLocalTimeZone } from '../core/time';
import type { Capture, CaptureTrigger } from '../core/types/capture';

interface CaptureSelectorProps {
  captures: Capture[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const TRIGGER_LABELS: Record<CaptureTrigger, { label: string; className: string }> = {
  manual: { label: 'Manual', className: 'border-amber-500/30 bg-amber-500/10 text-amber-300' },
  shortcut: { label: 'Shortcut', className: 'border-amber-500/30 bg-amber-500/10 text-amber-300' },
  'auto-error': { label: 'Auto Error', className: 'border-rose-500/30 bg-rose-500/10 text-rose-300' },
  'auto-network': { label: 'Auto Net', className: 'border-orange-500/30 bg-orange-500/10 text-orange-300' },
};

export function CaptureSelector({ captures, selectedId, onSelect }: CaptureSelectorProps) {
  if (captures.length === 0) return null;

  return (
    <div className="border-b border-zinc-800/80 bg-[#0A0A0D] px-3 py-2">
      <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-zinc-500">
        <span className="uppercase tracking-wider">Captures ({captures.length})</span>
        <span className="font-mono text-[9px] text-zinc-500">{getLocalTimeZone()}</span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {captures.map((cap) => {
          const active = cap.id === selectedId;
          const badge = TRIGGER_LABELS[cap.trigger];
          return (
            <button
              key={cap.id}
              type="button"
              onClick={() => onSelect(cap.id)}
              title={formatLocalDateTime(cap.capturedAt)}
              className={`shrink-0 rounded-md border px-2 py-1 text-left transition ${
                active
                  ? 'border-amber-500/60 bg-zinc-900 text-zinc-100'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className={`rounded border px-1 py-px text-[9px] font-medium ${badge.className}`}>
                  {badge.label}
                </span>
                <span className="font-mono text-[10px]">{formatLocalTime(cap.capturedAt)}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[9px] text-zinc-500">
                <span>{cap.summary.totalEvents} evt</span>
                {cap.redaction.totalMaskedItems > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-emerald-400">
                    <Shield className="h-2.5 w-2.5" />
                    {cap.redaction.totalMaskedItems}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
