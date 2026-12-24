import type { TimelineEvent } from './events';

export type RecordingWindowMinutes = 1 | 3 | 5 | 10;

export interface RollingBufferConfig {
  maxAgeMs: number;
  maxEvents: number;
  maxBytes: number;
}

export interface RecordingWindowPreset extends RollingBufferConfig {
  minutes: RecordingWindowMinutes;
  shortLabel: string;
  label: string;
}

export const RECORDING_WINDOW_OPTIONS: readonly RecordingWindowMinutes[] = [1, 3, 5, 10] as const;

export const RECORDING_WINDOW_PRESETS: Record<RecordingWindowMinutes, RecordingWindowPreset> = {
  1: {
    minutes: 1,
    maxAgeMs: 60_000,
    maxEvents: 500,
    maxBytes: 2 * 1024 * 1024,
    shortLabel: '1m',
    label: '1 min (Default)',
  },
  3: {
    minutes: 3,
    maxAgeMs: 180_000,
    maxEvents: 1000,
    maxBytes: 4 * 1024 * 1024,
    shortLabel: '3m',
    label: '3 min',
  },
  5: {
    minutes: 5,
    maxAgeMs: 300_000,
    maxEvents: 1500,
    maxBytes: 6 * 1024 * 1024,
    shortLabel: '5m',
    label: '5 min',
  },
  10: {
    minutes: 10,
    maxAgeMs: 600_000,
    maxEvents: 2500,
    maxBytes: 8 * 1024 * 1024,
    shortLabel: '10m',
    label: '10 min',
  },
};

export const DEFAULT_RECORDING_WINDOW_MINUTES: RecordingWindowMinutes = 1;

export const DEFAULT_BUFFER_CONFIG: RollingBufferConfig = {
  maxAgeMs: RECORDING_WINDOW_PRESETS[1].maxAgeMs,
  maxEvents: RECORDING_WINDOW_PRESETS[1].maxEvents,
  maxBytes: RECORDING_WINDOW_PRESETS[1].maxBytes,
};

export function normalizeRecordingWindow(value: unknown): RecordingWindowMinutes {
  if (value === 1 || value === 3 || value === 5 || value === 10) return value;
  return DEFAULT_RECORDING_WINDOW_MINUTES;
}

export interface RollingBufferStats {
  count: number;
  approxBytes: number;
  oldestTimestamp: number | null;
  newestTimestamp: number | null;
  droppedCount: number;
}

export interface IRollingBuffer {
  push(event: TimelineEvent): void;
  prune(now?: number): void;
  snapshot(now?: number): TimelineEvent[];
  updateConfig(config: Partial<RollingBufferConfig>): void;
  getStats(): RollingBufferStats;
  clear(): void;
}
