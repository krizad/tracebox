import { Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toCleanCurl, toCurlWithResponse } from '../core/exporters/curl-exporter';
import { formatLocalDateTime, formatLocalTime } from '../core/time';
import type { TimelineEvent } from '../core/types/events';

interface EventDetailProps {
  event: TimelineEvent;
  onClose: () => void;
}

function formatPrettyJson(text: string): string {
  const trimmed = text.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return text;
  try {
    return JSON.stringify(JSON.parse(trimmed), null, 2);
  } catch {
    return text;
  }
}

export function EventDetail({ event, onClose }: EventDetailProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setCopiedKey(null);
  }, [event.id]);

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  }

  return (
    <section className="max-h-[45%] overflow-y-auto border-t border-zinc-700 bg-[#0D0D11] p-3">
      {event.category === 'network' && (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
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
              aria-label="Close detail"
              className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void copyText('curl-res', toCurlWithResponse(event))}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-200"
            >
              {copiedKey === 'curl-res' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedKey === 'curl-res' ? 'Copied!' : 'Copy cURL + Response'}
            </button>
            <button
              type="button"
              onClick={() => void copyText('curl', toCleanCurl(event))}
              title="Copy Clean cURL only (ready to run in terminal)"
              className="inline-flex shrink-0 items-center justify-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
            >
              {copiedKey === 'curl' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedKey === 'curl' ? 'Copied!' : 'cURL only'}
            </button>
          </div>

          {event.error && (
            <div className="mt-2 rounded border border-rose-500/30 bg-rose-500/10 p-2 font-mono text-[10px] text-rose-200">
              {event.error}
            </div>
          )}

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
                {formatPrettyJson(event.requestBody)}
              </pre>
            </div>
          )}

          {event.responseBody && (
            <div className="mt-2.5">
              <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Response Body {event.truncated?.responseBody ? '(Truncated)' : ''}
              </div>
              <pre className="mt-1 overflow-x-auto rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-300">
                {formatPrettyJson(event.responseBody)}
              </pre>
            </div>
          )}
        </>
      )}

      {event.category === 'error' && (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                  {event.name}
                </span>
                <span className="font-mono text-[10px] text-zinc-500">{event.source}</span>
                <span
                  title={formatLocalDateTime(event.timestamp)}
                  className="font-mono text-[10px] text-zinc-400"
                >
                  · {formatLocalTime(event.timestamp, true)}
                </span>
              </div>
              <p className="mt-1 break-words font-mono text-[11px] text-rose-200">{event.message}</p>
              {event.filename && (
                <p className="mt-0.5 break-all font-mono text-[10px] text-zinc-400">
                  {event.filename}:{event.lineno ?? 0}:{event.colno ?? 0}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail"
              className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              void copyText(
                'error',
                [
                  `${event.name}: ${event.message}`,
                  event.filename ? `at ${event.filename}:${event.lineno ?? 0}:${event.colno ?? 0}` : '',
                  event.stack ? `\n${event.stack}` : '',
                ]
                  .filter(Boolean)
                  .join('\n'),
              )
            }
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-200"
          >
            {copiedKey === 'error' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedKey === 'error' ? 'Error Copied!' : 'Copy Error & Stack'}
          </button>

          {event.stack && (
            <div className="mt-2.5">
              <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Stack Trace
              </div>
              <pre className="mt-1 overflow-x-auto rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-300">
                {event.stack}
              </pre>
            </div>
          )}
        </>
      )}

      {event.category === 'console' && (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  event.level === 'error'
                    ? 'bg-rose-500/20 text-rose-300'
                    : event.level === 'warn'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                console.{event.level}
              </span>
              <span
                title={formatLocalDateTime(event.timestamp)}
                className="font-mono text-[10px] text-zinc-400"
              >
                · {formatLocalTime(event.timestamp, true)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail"
              className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              void copyText(
                'console',
                [
                  event.args.map((arg) => formatPrettyJson(arg)).join('\n'),
                  event.stack ? `\n${event.stack}` : '',
                ]
                  .filter(Boolean)
                  .join('\n'),
              )
            }
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-200"
          >
            {copiedKey === 'console' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedKey === 'console' ? 'Output Copied!' : 'Copy Console Output'}
          </button>

          <div className="mt-2.5 space-y-1.5">
            {event.args.map((arg, i) => (
              <pre
                key={i}
                className="overflow-x-auto whitespace-pre-wrap break-words rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-200"
              >
                {formatPrettyJson(arg)}
              </pre>
            ))}
          </div>

          {event.stack && (
            <div className="mt-2.5">
              <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Stack Trace
              </div>
              <pre className="mt-1 overflow-x-auto rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-300">
                {event.stack}
              </pre>
            </div>
          )}
        </>
      )}

      {event.category === 'action' && (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                {event.actionType}
              </span>
              <span className="font-mono text-[10px] text-zinc-400">&lt;{event.tagName}&gt;</span>
              <span
                title={formatLocalDateTime(event.timestamp)}
                className="font-mono text-[10px] text-zinc-400"
              >
                · {formatLocalTime(event.timestamp, true)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail"
              className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => void copyText('selector', event.selector)}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-200"
          >
            {copiedKey === 'selector' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedKey === 'selector' ? 'Selector Copied!' : 'Copy Selector'}
          </button>

          <div className="mt-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              CSS Selector
            </div>
            <pre className="mt-1 overflow-x-auto break-all rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-200">
              {event.selector}
            </pre>
          </div>

          {event.actionType === 'input' ? (
            <p className="mt-2 text-[10px] text-zinc-400">
              Input length: <span className="font-mono text-zinc-200">{event.valueLength ?? 0}</span>{' '}
              chars (value redacted at ingestion)
            </p>
          ) : (
            event.label && (
              <div className="mt-2">
                <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                  Label
                </div>
                <p className="mt-0.5 break-words rounded border border-zinc-800 bg-zinc-950 p-2 text-[10px] text-zinc-300">
                  {event.label}
                </p>
              </div>
            )
          )}
        </>
      )}

      {event.category === 'navigation' && (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-violet-300">
                {event.trigger}
              </span>
              <span
                title={formatLocalDateTime(event.timestamp)}
                className="font-mono text-[10px] text-zinc-400"
              >
                · {formatLocalTime(event.timestamp, true)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail"
              className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 space-y-2">
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                From
              </div>
              <pre className="mt-1 overflow-x-auto break-all rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-300">
                {event.fromUrl || '—'}
              </pre>
            </div>
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                To
              </div>
              <pre className="mt-1 overflow-x-auto break-all rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10px] text-zinc-200">
                {event.toUrl}
              </pre>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
