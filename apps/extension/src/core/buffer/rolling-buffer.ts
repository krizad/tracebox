import {
  DEFAULT_BUFFER_CONFIG,
  type IRollingBuffer,
  type RollingBufferConfig,
  type RollingBufferStats,
} from '../types/buffer';
import type { TimelineEvent } from '../types/events';

interface BufferEntry {
  event: TimelineEvent;
  approxBytes: number;
}

function estimateBytes(event: TimelineEvent): number {
  try {
    return JSON.stringify(event).length * 2;
  } catch {
    return 1024;
  }
}

export class RollingBuffer implements IRollingBuffer {
  private config: RollingBufferConfig;
  private entries: BufferEntry[] = [];
  private totalBytes = 0;
  private droppedCount = 0;

  constructor(config: Partial<RollingBufferConfig> = {}) {
    this.config = { ...DEFAULT_BUFFER_CONFIG, ...config };
  }

  updateConfig(config: Partial<RollingBufferConfig>): void {
    this.config = { ...this.config, ...config };
    this.prune(Date.now());
  }

  push(event: TimelineEvent): void {
    const approxBytes = estimateBytes(event);
    this.entries.push({ event, approxBytes });
    this.totalBytes += approxBytes;
    this.prune(event.timestamp);
  }

  prune(now: number = Date.now()): void {
    const cutoff = now - this.config.maxAgeMs;
    while (this.entries.length > 0 && this.entries[0].event.timestamp < cutoff) {
      this.evictOldest();
    }
    while (this.entries.length > this.config.maxEvents) {
      this.evictOldest();
    }
    while (this.entries.length > 1 && this.totalBytes > this.config.maxBytes) {
      this.evictOldest();
    }
  }

  snapshot(now: number = Date.now()): TimelineEvent[] {
    this.prune(now);
    return this.entries.map((entry) => entry.event);
  }

  getStats(): RollingBufferStats {
    const count = this.entries.length;
    return {
      count,
      approxBytes: this.totalBytes,
      oldestTimestamp: count > 0 ? this.entries[0].event.timestamp : null,
      newestTimestamp: count > 0 ? this.entries[count - 1].event.timestamp : null,
      droppedCount: this.droppedCount,
    };
  }

  clear(): void {
    this.entries = [];
    this.totalBytes = 0;
    this.droppedCount = 0;
  }

  private evictOldest(): void {
    const removed = this.entries.shift();
    if (removed) {
      this.totalBytes = Math.max(0, this.totalBytes - removed.approxBytes);
      this.droppedCount += 1;
    }
  }
}
