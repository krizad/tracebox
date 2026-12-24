import { describe, expect, it } from 'vitest';
import { matchesFilter, matchesSearch } from '../src/components/TimelineList';
import type { TimelineEvent } from '../src/core/types/events';

const events: TimelineEvent[] = [
  {
    id: 'n1',
    timestamp: 1000,
    category: 'network',
    transport: 'fetch',
    method: 'POST',
    url: 'https://api.example.com/v1/checkout',
    status: 502,
    statusText: 'Bad Gateway',
    durationMs: 320,
    requestHeaders: {},
    responseHeaders: {},
    isFailure: true,
  },
  {
    id: 'e1',
    timestamp: 2000,
    category: 'error',
    source: 'window.onerror',
    name: 'TypeError',
    message: 'Cannot read properties of undefined',
    filename: 'https://app.example.com/assets/checkout.js',
  },
  {
    id: 'c1',
    timestamp: 3000,
    category: 'console',
    level: 'warn',
    args: ['Deprecated payment SDK method used'],
  },
  {
    id: 'a1',
    timestamp: 4000,
    category: 'action',
    actionType: 'click',
    selector: 'button#submit-order',
    tagName: 'button',
    label: 'Complete Order',
  },
  {
    id: 'nav1',
    timestamp: 5000,
    category: 'navigation',
    fromUrl: 'https://app.example.com/cart',
    toUrl: 'https://app.example.com/checkout',
    trigger: 'pushState',
  },
];

describe('TimelineList filter and search', () => {
  it('filters events by category pill correctly', () => {
    expect(events.filter((e) => matchesFilter(e, 'all'))).toHaveLength(5);
    expect(events.filter((e) => matchesFilter(e, 'errors')).map((e) => e.id)).toEqual(['n1', 'e1']);
    expect(events.filter((e) => matchesFilter(e, 'network')).map((e) => e.id)).toEqual(['n1']);
    expect(events.filter((e) => matchesFilter(e, 'actions')).map((e) => e.id)).toEqual([
      'a1',
      'nav1',
    ]);
    expect(events.filter((e) => matchesFilter(e, 'console')).map((e) => e.id)).toEqual(['c1']);
  });

  it('searches across URL, status, error, console, action, and navigation fields', () => {
    expect(events.filter((e) => matchesSearch(e, '   '))).toHaveLength(5);
    expect(events.filter((e) => matchesSearch(e, '502')).map((e) => e.id)).toEqual(['n1']);
    expect(events.filter((e) => matchesSearch(e, 'bad gateway')).map((e) => e.id)).toEqual(['n1']);
    expect(events.filter((e) => matchesSearch(e, 'typeerror')).map((e) => e.id)).toEqual(['e1']);
    expect(events.filter((e) => matchesSearch(e, 'deprecated')).map((e) => e.id)).toEqual(['c1']);
    expect(events.filter((e) => matchesSearch(e, '#submit-order')).map((e) => e.id)).toEqual(['a1']);
    expect(events.filter((e) => matchesSearch(e, 'complete order')).map((e) => e.id)).toEqual(['a1']);
    expect(events.filter((e) => matchesSearch(e, '/cart')).map((e) => e.id)).toEqual(['nav1']);
    expect(events.filter((e) => matchesSearch(e, 'pushstate')).map((e) => e.id)).toEqual(['nav1']);
    expect(events.filter((e) => matchesSearch(e, 'checkout')).map((e) => e.id)).toEqual([
      'n1',
      'e1',
      'nav1',
    ]);
  });
});
