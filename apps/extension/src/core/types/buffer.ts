import type { TimelineEvent } from './events';

export interface RollingBufferConfig {
  maxAgeMs: number;
  maxEvents: number;
  maxBytes: number;
}

export const DEFAULT_BUFFER_CONFIG: RollingBufferConfig = {
  maxAgeMs: 60_000,
  maxEvents: 500,
  maxBytes: 2 * 1024 * 1024,
};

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
  getStats(): RollingBufferStats;
  clear(): void;
}
