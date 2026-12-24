import { AlertCircle, Globe, MousePointerClick, Navigation, Search, Terminal, X } from 'lucide-react';
import { useState } from 'react';
import { formatLocalDateTime, formatLocalTime } from '../core/time';
import type { NetworkEvent, TimelineEvent } from '../core/types/events';

export type TimelineFilter = 'all' | 'errors' | 'network' | 'actions' | 'console';

interface TimelineListProps {
  events: TimelineEvent[];
  filter: TimelineFilter;
  onFilterChange: (filter: TimelineFilter) => void;
  selectedEventId: string | null;
  onSelectEvent: (event: TimelineEvent) => void;
}

const FILTERS: { id: TimelineFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'errors', label: 'Errors' },
  { id: 'network', label: 'Network' },
  { id: 'actions', label: 'Actions' },
  { id: 'console', label: 'Console' },
];

export function matchesFilter(event: TimelineEvent, filter: TimelineFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'errors') {
    return (
      event.category === 'error' ||
      (event.category === 'console' && event.level === 'error') ||
      (event.category === 'network' && event.isFailure)
    );
  }
  if (filter === 'network') return event.category === 'network';
  if (filter === 'actions') return event.category === 'action' || event.category === 'navigation';
  if (filter === 'console') return event.category === 'console';
  return true;
}

export function matchesSearch(event: TimelineEvent, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  switch (event.category) {
    case 'network':
      return (
        event.url.toLowerCase().includes(q) ||
        event.method.toLowerCase().includes(q) ||
        String(event.status).includes(q) ||
        (event.statusText?.toLowerCase().includes(q) ?? false) ||
        (event.error?.toLowerCase().includes(q) ?? false) ||
        (event.graphqlErrors?.some((e) => e.toLowerCase().includes(q)) ?? false)
      );
    case 'error':
      return (
        event.name.toLowerCase().includes(q) ||
        event.message.toLowerCase().includes(q) ||
        (event.filename?.toLowerCase().includes(q) ?? false)
      );
    case 'console':
      return (
        event.level.toLowerCase().includes(q) ||
        event.args.some((arg) => arg.toLowerCase().includes(q))
      );
    case 'action':
      return (
        event.actionType.toLowerCase().includes(q) ||
        event.selector.toLowerCase().includes(q) ||
        (event.label?.toLowerCase().includes(q) ?? false)
      );
    case 'navigation':
      return (
        event.fromUrl.toLowerCase().includes(q) ||
        event.toUrl.toLowerCase().includes(q) ||
        event.trigger.toLowerCase().includes(q)
      );
  }
}

function shortenUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

function formatOffset(ts: number, baseTs: number): string {
  return `+${Math.max(0, (ts - baseTs) / 1000).toFixed(1)}s`;
}

function renderRowContent(event: TimelineEvent) {
  switch (event.category) {
    case 'network':
      return {
        icon: <Globe className={`h-3.5 w-3.5 shrink-0 ${event.isFailure ? 'text-rose-400' : 'text-sky-400'}`} />,
        badge: (
          <span
            className={`shrink-0 rounded px-1 py-px font-mono text-[9px] font-semibold ${
              event.isFailure
                ? 'bg-rose-500/20 text-rose-300'
                : 'bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {event.status === 0 ? 'ERR' : event.status}
          </span>
        ),
        primary: `${event.method} ${shortenUrl(event.url)}`,
        secondary: `${Math.round(event.durationMs)}ms · ${event.transport.toUpperCase()}${
          event.graphqlErrors?.length ? ` · GQL: ${event.graphqlErrors[0]}` : ''
        }`,
        highlight: event.isFailure,
      };
    case 'error':
      return {
        icon: <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />,
        badge: (
          <span className="shrink-0 rounded bg-rose-500/20 px-1 py-px text-[9px] font-semibold text-rose-300">
            {event.name}
          </span>
        ),
        primary: event.message,
        secondary: event.filename ? `${event.filename}:${event.lineno ?? 0}` : event.source,
        highlight: true,
      };
    case 'console':
      return {
        icon: (
          <Terminal
            className={`h-3.5 w-3.5 shrink-0 ${
              event.level === 'error'
                ? 'text-rose-400'
                : event.level === 'warn'
                  ? 'text-amber-400'
                  : 'text-zinc-400'
            }`}
          />
        ),
        badge: (
          <span
            className={`shrink-0 rounded px-1 py-px font-mono text-[9px] uppercase ${
              event.level === 'error'
                ? 'bg-rose-500/20 text-rose-300'
                : event.level === 'warn'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {event.level}
          </span>
        ),
        primary: event.args.join(' '),
        secondary: undefined,
        highlight: event.level === 'error',
      };
    case 'action':
      return {
        icon: <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-amber-400" />,
        badge: (
          <span className="shrink-0 rounded bg-amber-500/15 px-1 py-px text-[9px] text-amber-300">
            {event.actionType}
          </span>
        ),
        primary:
          event.actionType === 'input'
            ? `${event.selector} (${event.valueLength ?? 0} chars)`
            : event.label || event.selector,
        secondary: event.selector,
        highlight: false,
      };
    case 'navigation':
      return {
        icon: <Navigation className="h-3.5 w-3.5 shrink-0 text-violet-400" />,
        badge: (
          <span className="shrink-0 rounded bg-violet-500/15 px-1 py-px text-[9px] text-violet-300">
            route
          </span>
        ),
        primary: shortenUrl(event.toUrl),
        secondary: event.trigger,
        highlight: false,
      };
  }
}

export function TimelineList({
  events,
  filter,
  onFilterChange,
  selectedEventId,
  onSelectEvent,
}: TimelineListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const baseTs = events[0]?.timestamp ?? 0;
  const filtered = events.filter(
    (e) => matchesFilter(e, filter) && matchesSearch(e, searchQuery),
  );
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-1 border-b border-zinc-800/80 px-3 py-1.5">
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange(item.id)}
              className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition ${
                active
                  ? 'bg-zinc-800 text-amber-300'
                  : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="relative border-b border-zinc-800/80 bg-[#0A0A0D] px-3 py-1.5">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search URL, status, error, selector..."
          className={`w-full rounded-md border border-zinc-800 bg-zinc-950 py-1 pl-6 text-[10px] text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500/50 ${
            hasSearch ? 'pr-14' : 'pr-2'
          }`}
        />
        {hasSearch && (
          <div className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-1">
            <span className="rounded bg-zinc-800 px-1 py-px font-mono text-[9px] text-zinc-300">
              {filtered.length}
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="rounded p-0.5 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 divide-y divide-zinc-900 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-zinc-500">
            No events match this filter.
          </div>
        ) : (
          filtered.map((event) => {
            const view = renderRowContent(event);
            const selected = event.id === selectedEventId;
            return (
              <button
                key={event.id}
                type="button"
                onClick={() => onSelectEvent(event)}
                className={`flex w-full items-start gap-2 px-3 py-2 text-left transition ${
                  selected
                    ? 'bg-zinc-800/80 ring-1 ring-inset ring-amber-500/40'
                    : view.highlight
                      ? 'bg-rose-500/[0.04] hover:bg-rose-500/[0.08]'
                      : 'hover:bg-zinc-900/80'
                }`}
              >
                <span className="mt-0.5">{view.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {view.badge}
                    <span className="truncate font-mono text-[11px] text-zinc-200">
                      {view.primary}
                    </span>
                  </div>
                  {view.secondary && (
                    <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-500">
                      {view.secondary}
                    </p>
                  )}
                </div>
                <span
                  title={formatLocalDateTime(event.timestamp)}
                  className="shrink-0 text-right font-mono leading-tight"
                >
                  <span className="block text-[10px] text-zinc-300">
                    {formatLocalTime(event.timestamp)}
                  </span>
                  <span className="block text-[9px] text-zinc-600">
                    {formatOffset(event.timestamp, baseTs)}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

export function isNetworkEvent(event: TimelineEvent | null): event is NetworkEvent {
  return event !== null && event.category === 'network';
}
