import { describe, expect, it } from 'vitest';
import { RollingBuffer } from '../src/core/buffer/rolling-buffer';
import type { ConsoleEvent } from '../src/core/types/events';

function makeEvent(id: string, timestamp: number, text = 'ok'): ConsoleEvent {
  return {
    id,
    timestamp,
    category: 'console',
    level: 'log',
    args: [text],
  };
}

describe('RollingBuffer', () => {
  it('expires events older than maxAgeMs', () => {
    const buffer = new RollingBuffer({ maxAgeMs: 60_000, maxEvents: 100, maxBytes: 100_000 });
    buffer.push(makeEvent('1', 10_000));
    buffer.push(makeEvent('2', 40_000));
    buffer.push(makeEvent('3', 80_000));

    const snap = buffer.snapshot(80_000);
    expect(snap.map((e) => e.id)).toEqual(['2', '3']);
    expect(buffer.getStats().droppedCount).toBe(1);
  });

  it('evicts oldest events when exceeding maxEvents', () => {
    const buffer = new RollingBuffer({ maxAgeMs: 60_000, maxEvents: 3, maxBytes: 100_000 });
    buffer.push(makeEvent('1', 1_000));
    buffer.push(makeEvent('2', 2_000));
    buffer.push(makeEvent('3', 3_000));
    buffer.push(makeEvent('4', 4_000));

    const snap = buffer.snapshot(4_000);
    expect(snap.map((e) => e.id)).toEqual(['2', '3', '4']);
    expect(buffer.getStats().droppedCount).toBe(1);
  });

  it('evicts oldest events when exceeding maxBytes', () => {
    const buffer = new RollingBuffer({ maxAgeMs: 60_000, maxEvents: 100, maxBytes: 400 });
    buffer.push(makeEvent('1', 1_000, 'a'.repeat(100)));
    buffer.push(makeEvent('2', 2_000, 'b'.repeat(100)));
    buffer.push(makeEvent('3', 3_000, 'c'.repeat(100)));

    const snap = buffer.snapshot(3_000);
    expect(snap.length).toBeLessThan(3);
    expect(snap[snap.length - 1].id).toBe('3');
    expect(buffer.getStats().droppedCount).toBeGreaterThan(0);
  });

  it('updates maxAgeMs and maxEvents dynamically via updateConfig', () => {
    const buffer = new RollingBuffer({ maxAgeMs: 600_000, maxEvents: 100, maxBytes: 100_000 });
    const now = Date.now();
    buffer.push(makeEvent('old', now - 120_000));
    buffer.push(makeEvent('mid', now - 30_000));
    buffer.push(makeEvent('new', now - 5_000));

    expect(buffer.snapshot(now).map((e) => e.id)).toEqual(['old', 'mid', 'new']);

    buffer.updateConfig({ maxAgeMs: 60_000, maxEvents: 2 });
    expect(buffer.snapshot(now).map((e) => e.id)).toEqual(['mid', 'new']);
  });

  it('clears buffer and resets stats', () => {
    const buffer = new RollingBuffer();
    buffer.push(makeEvent('1', 1_000));
    buffer.clear();
    expect(buffer.snapshot(1_000)).toEqual([]);
    expect(buffer.getStats()).toEqual({
      count: 0,
      approxBytes: 0,
      oldestTimestamp: null,
      newestTimestamp: null,
      droppedCount: 0,
    });
  });
});
