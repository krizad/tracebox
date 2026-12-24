import { useState } from 'react';
import {
  DEMO_AI_PROMPT,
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
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>('d4');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleEvents = DEMO_EVENTS.filter((e) => {
    const matchesFilter =
      filter === 'all'
        ? true
        : filter === 'errors'
          ? Boolean(e.isFailure)
          : filter === 'network'
            ? e.category === 'network'
            : e.category === 'action';
    if (!matchesFilter) return false;
    if (!normalizedQuery) return true;
    return (
      e.title.toLowerCase().includes(normalizedQuery) ||
      (e.subtitle?.toLowerCase().includes(normalizedQuery) ?? false) ||
      e.badge.toLowerCase().includes(normalizedQuery) ||
      e.category.toLowerCase().includes(normalizedQuery) ||
      (e.stack?.toLowerCase().includes(normalizedQuery) ?? false)
    );
  });

  const selectedEvent: DemoEvent = DEMO_EVENTS.find((e) => e.id === selectedId) ?? DEMO_EVENTS[3];

  async function handleCopy(text: string, key: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  }

  function badgeColor(ev: DemoEvent): string {
    if (ev.isFailure) return 'bg-[#9F1239]/35 text-[#FDA4AF] border-[#E11D48]/40';
    if (ev.category === 'action') return 'bg-[#78350F]/35 text-[#FCD34D] border-[#D97706]/35';
    return 'bg-[#065F46]/35 text-[#6EE7B7] border-[#10B981]/35';
  }

  return (
    <section id="preview" className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DFDDD5] pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#141413] sm:text-3xl">
            {t.heading}
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.7] text-[#57534E]">{t.subheading}</p>
        </div>
        <span className="shrink-0 font-mono text-xs text-[#57534E]">{t.sampleLabel}</span>
      </div>

      {/* Deliberate high-contrast dark workbench matching the real Side Panel UI */}
      <div className="mt-8 overflow-hidden rounded-lg border border-[#2A2C33] bg-[#121316] text-[#F4F4F5] shadow-[0_18px_40px_-24px_rgba(20,20,19,0.5)]">
        {/* Workbench header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24262C] bg-[#17191D] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs text-[#E4E4E7]">staging.shop.dev/checkout</span>
            <span className="rounded border border-[#E11D48]/40 bg-[#9F1239]/30 px-2 py-0.5 font-mono text-[11px] font-medium text-[#FDA4AF]">
              HTTP 500
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Preview views"
            className="flex flex-wrap items-center gap-1 rounded-md border border-[#2A2C33] bg-[#0F1013] p-1"
          >
            {(['timeline', 'ai', 'curl', 'markdown'] as const).map((id) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`min-h-[32px] rounded px-3 py-1 text-xs font-medium transition-colors ${
                  tab === id
                    ? 'bg-[#D9480F] text-white'
                    : 'text-[#A1A1AA] hover:bg-[#1E2026] hover:text-white'
                }`}
              >
                {t.tabs[id]}
              </button>
            ))}
          </div>
        </div>

        {tab === 'timeline' && (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="border-b border-[#24262C] lg:col-span-7 lg:border-b-0 lg:border-r">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-[#24262C] px-4 py-2.5">
                {(['all', 'errors', 'network', 'actions'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`min-h-[32px] rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      filter === f
                        ? 'bg-[#272A32] text-white'
                        : 'text-[#A1A1AA] hover:bg-[#1A1C21] hover:text-[#E4E4E7]'
                    }`}
                  >
                    {t.filters[f]}
                  </button>
                ))}
              </div>

              <div className="relative border-b border-[#24262C] bg-[#0F1013] px-4 py-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full rounded border border-[#2A2C33] bg-[#14161A] px-2.5 py-1.5 pr-16 font-mono text-xs text-[#F4F4F5] placeholder-[#71717A] outline-none focus:border-[#D9480F]"
                />
                {normalizedQuery && (
                  <div className="absolute right-6 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                    <span className="rounded bg-[#272A32] px-1.5 py-0.5 font-mono text-[10px] text-[#E4E4E7]">
                      {visibleEvents.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="rounded px-1 text-xs text-[#A1A1AA] hover:text-white"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              <div className="divide-y divide-[#1E2026]">
                {visibleEvents.map((ev) => {
                  const active = ev.id === selectedEvent.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedId(ev.id)}
                      className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                        active
                          ? 'bg-[#20232B]'
                          : ev.isFailure
                            ? 'bg-[#9F1239]/[0.08] hover:bg-[#9F1239]/[0.14]'
                            : 'hover:bg-[#181A1F]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${badgeColor(ev)}`}
                          >
                            {ev.badge}
                          </span>
                          <span className="truncate font-mono text-xs text-[#F4F4F5]">
                            {ev.title}
                          </span>
                        </div>
                        {ev.subtitle && (
                          <p className="mt-1 truncate font-mono text-[11px] text-[#A1A1AA]">
                            {ev.subtitle}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-right font-mono leading-tight">
                        <span className="block text-[11px] text-[#E4E4E7]">{ev.time}</span>
                        <span className="block text-[10px] text-[#A1A1AA]">{ev.offset}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between bg-[#0E0F12] p-5 lg:col-span-5">
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-[#24262C] pb-3">
                  <span className="break-all font-mono text-xs font-semibold text-white">
                    {selectedEvent.title}
                  </span>
                  <span className="shrink-0 text-right font-mono leading-tight">
                    <span className="block text-[11px] text-[#E4E4E7]">{selectedEvent.time}</span>
                    <span className="block text-[10px] text-[#A1A1AA]">{selectedEvent.offset}</span>
                  </span>
                </div>

                {selectedEvent.headers && (
                  <div className="mt-4">
                    <p className="text-[11px] font-medium text-[#A1A1AA]">{t.headersLabel}</p>
                    <pre className="workbench-scroll mt-1.5 overflow-x-auto rounded border border-[#24262C] bg-[#14161A] p-3 font-mono text-[11px] leading-relaxed text-[#E4E4E7]">
                      {selectedEvent.headers.map(([k, v]) => `${k}: ${v}`).join('\n')}
                    </pre>
                  </div>
                )}

                {selectedEvent.requestBody && (
                  <div className="mt-3.5">
                    <p className="text-[11px] font-medium text-[#A1A1AA]">{t.requestBodyLabel}</p>
                    <pre className="workbench-scroll mt-1.5 overflow-x-auto rounded border border-[#24262C] bg-[#14161A] p-3 font-mono text-[11px] leading-relaxed text-[#FCD34D]">
                      {selectedEvent.requestBody}
                    </pre>
                  </div>
                )}

                {selectedEvent.responseBody && (
                  <div className="mt-3.5">
                    <p className="text-[11px] font-medium text-[#A1A1AA]">{t.responseBodyLabel}</p>
                    <pre className="workbench-scroll mt-1.5 overflow-x-auto rounded border border-[#24262C] bg-[#14161A] p-3 font-mono text-[11px] leading-relaxed text-[#FDA4AF]">
                      {selectedEvent.responseBody}
                    </pre>
                  </div>
                )}

                {selectedEvent.stack && (
                  <div className="mt-3.5">
                    <p className="text-[11px] font-medium text-[#A1A1AA]">{t.stackTraceLabel}</p>
                    <pre className="workbench-scroll mt-1.5 overflow-x-auto rounded border border-[#24262C] bg-[#14161A] p-3 font-mono text-[11px] leading-relaxed text-[#FDA4AF]">
                      {selectedEvent.stack}
                    </pre>
                  </div>
                )}

                {!selectedEvent.headers && !selectedEvent.responseBody && !selectedEvent.stack && (
                  <p className="mt-4 rounded border border-[#24262C] bg-[#14161A] p-3 font-mono text-xs text-[#D4D4D8]">
                    {selectedEvent.subtitle}
                  </p>
                )}
              </div>

              <div className="mt-6 border-t border-[#24262C] pt-3 text-xs text-[#6EE7B7]">
                {t.maskedNote}
              </div>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <div className="p-6">
            <div className="rounded-md border border-[#2A2C33] bg-[#17191D] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24262C] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-[#E11D48]/40 bg-[#9F1239]/30 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#FDA4AF]">
                    {DEMO_AI_TRIAGE.scope}
                  </span>
                  <span className="font-mono text-xs text-[#D4D4D8]">
                    {DEMO_AI_TRIAGE.confidence} {t.confidenceSuffix}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#A1A1AA]">{DEMO_AI_TRIAGE.provider}</span>
                  <button
                    type="button"
                    onClick={() => void handleCopy(DEMO_AI_PROMPT, 'ai-prompt')}
                    className="min-h-[32px] rounded border border-[#343741] bg-[#1C1E24] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:border-[#D9480F]"
                  >
                    {copiedKey === 'ai-prompt' ? t.copied : t.copyAiPrompt}
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-[#A1A1AA]">{t.rootCauseLabel}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F4F4F5]">
                  {DEMO_AI_TRIAGE.rootCause}
                </p>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-[#A1A1AA]">{t.suggestedFixLabel}</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-[#E4E4E7]">
                  {DEMO_AI_TRIAGE.suggestedFix.map((fix, i) => (
                    <li key={i}>{fix}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {tab === 'curl' && (
          <div className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#A1A1AA]">{t.noiseNote}</span>
              <button
                type="button"
                onClick={() => void handleCopy(DEMO_CLEAN_CURL, 'curl')}
                className="min-h-[36px] rounded border border-[#343741] bg-[#1C1E24] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#D9480F]"
              >
                {copiedKey === 'curl' ? t.copied : t.copyCurl}
              </button>
            </div>
            <pre className="workbench-scroll overflow-x-auto rounded border border-[#24262C] bg-[#0B0C0E] p-4 font-mono text-xs leading-relaxed text-[#FCD34D]">
              {DEMO_CLEAN_CURL}
            </pre>
          </div>
        )}

        {tab === 'markdown' && (
          <div className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#A1A1AA]">{t.markdownNote}</span>
              <button
                type="button"
                onClick={() => void handleCopy(DEMO_MARKDOWN_REPORT, 'md')}
                className="min-h-[36px] rounded border border-[#343741] bg-[#1C1E24] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#D9480F]"
              >
                {copiedKey === 'md' ? t.copied : t.copyMarkdown}
              </button>
            </div>
            <pre className="workbench-scroll max-h-96 overflow-auto rounded border border-[#24262C] bg-[#0B0C0E] p-4 font-mono text-xs leading-relaxed text-[#E4E4E7]">
              {DEMO_MARKDOWN_REPORT}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
