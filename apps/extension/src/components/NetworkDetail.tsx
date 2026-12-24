import { Check, Copy, X } from 'lucide-react';
import { useState } from 'react';
import { toCleanCurl } from '../core/exporters/curl-exporter';
import { formatLocalDateTime, formatLocalTime } from '../core/time';
import type { NetworkEvent } from '../core/types/events';

interface NetworkDetailProps {
  event: NetworkEvent;
  onClose: () => void;
}

export function NetworkDetail({ event, onClose }: NetworkDetailProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyCurl() {
    const cmd = toCleanCurl(event);
    await navigator.clipboard.writeText(cmd);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="max-h-[45%] overflow-y-auto border-t border-zinc-700 bg-[#0D0D11] p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                event.isFailure
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'bg-emerald-500/15 text-emerald-300'
              }`}
            >
              {event.status === 0 ? 'NET_ERR' : event.status}
            </span>
            <span className="font-mono text-[11px] font-semibold text-zinc-200">
              {event.method}
            </span>
            <span className="font-mono text-[10px] text-zinc-500">
              {Math.round(event.durationMs)}ms
            </span>
            <span
              title={formatLocalDateTime(event.timestamp)}
              className="font-mono text-[10px] text-zinc-400"
            >
              · {formatLocalTime(event.timestamp, true)}
            </span>
          </div>
          <p className="mt-1 break-all font-mono text-[10px] text-zinc-400">{event.url}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => void handleCopyCurl()}
        className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-200"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? 'Clean cURL Copied!' : 'Copy Clean cURL'}
      </button>

      {event.graphqlErrors && event.graphqlErrors.length > 0 && (
        <div className="mt-2 rounded border border-rose-500/30 bg-rose-500/10 p-2">
          <div className="text-[10px] font-semibold text-rose-300">GraphQL Errors</div>
          <ul className="mt-1 space-y-0.5 font-mono text-[10px] text-rose-200">
            {event.graphqlErrors.map((err, i) => (
              <li key={i}>• {err}</li>
            ))}
          </ul>
        </div>
      )}

      {Object.keys(event.requestHeaders).length > 0 && (
        <div className="mt-2.5">
          <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Request Headers (Masked)
          </div>
          <pre className="mt-1 overflow-x-auto rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-300">
            {Object.entries(event.requestHeaders)
              .map(([k, v]) => `${k}: ${v}`)
              .join('\n')}
          </pre>
        </div>
      )}

      {event.requestBody && (
        <div className="mt-2.5">
          <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Request Body {event.truncated?.requestBody ? '(Truncated)' : ''}
          </div>
          <pre className="mt-1 overflow-x-auto rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-300">
            {event.requestBody}
          </pre>
        </div>
      )}

      {event.responseBody && (
        <div className="mt-2.5">
          <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Response Body {event.truncated?.responseBody ? '(Truncated)' : ''}
          </div>
          <pre className="mt-1 overflow-x-auto rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-300">
            {event.responseBody}
          </pre>
        </div>
      )}
    </section>
  );
}
