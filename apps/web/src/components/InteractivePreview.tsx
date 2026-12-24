import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Globe,
  MousePointerClick,
  Shield,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  DEMO_AI_TRIAGE,
  DEMO_CLEAN_CURL,
  DEMO_EVENTS,
  DEMO_MARKDOWN_REPORT,
  type DemoEvent,
} from '../data/demo-capture';
import type { Translations } from '../i18n/translations';

interface InteractivePreviewProps {
  t: Translations['preview'];
}

type PreviewTab = 'timeline' | 'ai' | 'curl' | 'markdown';
type FilterId = 'all' | 'errors' | 'network' | 'actions';

export function InteractivePreview({ t }: InteractivePreviewProps) {
  const [tab, setTab] = useState<PreviewTab>('timeline');
  const [filter, setFilter] = useState<FilterId>('all');
  const [selectedId, setSelectedId] = useState<string>('d4');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const visibleEvents = DEMO_EVENTS.filter((e) => {
    if (filter === 'all') return true;
    if (filter === 'errors') return Boolean(e.isFailure);
    if (filter === 'network') return e.category === 'network';
    if (filter === 'actions') return e.category === 'action';
    return true;
  });

  const selectedEvent = DEMO_EVENTS.find((e) => e.id === selectedId) ?? DEMO_EVENTS[3];

  async function handleCopy(text: string, key: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  }

  function renderIcon(ev: DemoEvent) {
    if (ev.category === 'network') {
      return <Globe className={`h-4 w-4 shrink-0 ${ev.isFailure ? 'text-rose-400' : 'text-sky-400'}`} />;
    }
    if (ev.category === 'error') {
      return <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />;
    }
    if (ev.category === 'console') {
      return <Terminal className="h-4 w-4 shrink-0 text-rose-400" />;
    }
    return <MousePointerClick className="h-4 w-4 shrink-0 text-amber-400" />;
  }

  return (
    <section id="preview" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{t.heading}</h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">{t.subheading}</p>
      </div>

      <div className="mx-auto mt-10 overflow-hidden rounded-2xl border border-zinc-800 bg-[#0B0B0E] shadow-2xl shadow-black/60">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-[#101014] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-mono text-xs text-zinc-300">staging.shop.dev/checkout</span>
            <span className="rounded border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-300">
              Auto Net · 500
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1">
            {(['timeline', 'ai', 'curl', 'markdown'] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  tab === id ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t.tabs[id]}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        {tab === 'timeline' && (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="border-b border-zinc-800 lg:col-span-7 lg:border-b-0 lg:border-r">
              <div className="flex items-center gap-1.5 border-b border-zinc-800/80 px-4 py-2">
                {(['all', 'errors', 'network', 'actions'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition ${
                      filter === f
                        ? 'bg-zinc-800 text-amber-300'
                        : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-zinc-900">
                {visibleEvents.map((ev) => {
                  const active = ev.id === selectedEvent.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedId(ev.id)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                        active
                          ? 'bg-zinc-800/70 ring-1 ring-inset ring-amber-500/40'
                          : ev.isFailure
                            ? 'bg-rose-500/[0.04] hover:bg-rose-500/[0.08]'
                            : 'hover:bg-zinc-900/70'
                      }`}
                    >
                      <span className="mt-0.5">{renderIcon(ev)}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                              ev.isFailure
                                ? 'bg-rose-500/20 text-rose-300'
                                : ev.category === 'action'
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {ev.badge}
                          </span>
                          <span className="truncate font-mono text-xs text-zinc-100">{ev.title}</span>
                        </div>
                        {ev.subtitle && (
                          <p className="mt-1 truncate font-mono text-[11px] text-zinc-500">
                            {ev.subtitle}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-zinc-600">
                        {ev.offset}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between bg-[#0D0D11] p-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-zinc-200">
                    {selectedEvent.title}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">{selectedEvent.offset}</span>
                </div>

                {selectedEvent.headers && (
                  <div className="mt-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      Headers (Masked)
                    </p>
                    <pre className="mt-1.5 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                      {selectedEvent.headers.map(([k, v]) => `${k}: ${v}`).join('\n')}
                    </pre>
                  </div>
                )}

                {selectedEvent.requestBody && (
                  <div className="mt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      Request Body
                    </p>
                    <pre className="mt-1.5 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] text-amber-200/90">
                      {selectedEvent.requestBody}
                    </pre>
                  </div>
                )}

                {selectedEvent.responseBody && (
                  <div className="mt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      Response Body
                    </p>
                    <pre className="mt-1.5 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] text-rose-200/90">
                      {selectedEvent.responseBody}
                    </pre>
                  </div>
                )}

                {!selectedEvent.headers && !selectedEvent.responseBody && (
                  <p className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-400">
                    {selectedEvent.subtitle || 'Recorded in 60s rolling buffer.'}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-zinc-800/80 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <Shield className="h-3.5 w-3.5" />
                  {t.maskedNote}
                </span>
              </div>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <div className="p-6">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.04] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <h3 className="text-sm font-semibold text-white">AI Triage Report</h3>
                  <span className="rounded border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-300">
                    {DEMO_AI_TRIAGE.scope}
                  </span>
                  <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                    {DEMO_AI_TRIAGE.confidence} confidence
                  </span>
                </div>
                <span className="font-mono text-[11px] text-zinc-500">
                  {DEMO_AI_TRIAGE.provider}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Root Cause
                </p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-200">
                  {DEMO_AI_TRIAGE.rootCause}
                </p>
              </div>

              <div className="mt-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Suggested Fix
                </p>
                <ul className="mt-1.5 space-y-1.5 text-sm text-zinc-300">
                  {DEMO_AI_TRIAGE.suggestedFix.map((fix, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-400">→</span>
                      <span>{fix}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'curl' && (
          <div className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs text-zinc-400">
                Browser noise headers removed (<code className="text-zinc-300">sec-ch-ua</code>,{' '}
                <code className="text-zinc-300">sec-fetch-*</code>,{' '}
                <code className="text-zinc-300">user-agent</code>)
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(DEMO_CLEAN_CURL, 'curl')}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/50 hover:text-amber-200"
              >
                {copiedKey === 'curl' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'curl' ? t.copied : t.copyCurl}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-amber-200">
              {DEMO_CLEAN_CURL}
            </pre>
          </div>
        )}

        {tab === 'markdown' && (
          <div className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs text-zinc-400">Ready to paste into GitHub Issues or Jira</span>
              <button
                type="button"
                onClick={() => void handleCopy(DEMO_MARKDOWN_REPORT, 'md')}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/50 hover:text-amber-200"
              >
                {copiedKey === 'md' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'md' ? t.copied : t.copyMarkdown}
              </button>
            </div>
            <pre className="max-h-96 overflow-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-300">
              {DEMO_MARKDOWN_REPORT}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
