import type { AITriageResult } from './ai';
import type { TimelineEvent } from './events';

export type CaptureTrigger = 'manual' | 'shortcut' | 'auto-error' | 'auto-network';

export interface EnvironmentSnapshot {
  url: string;
  title: string;
  viewport: { width: number; height: number };
  devicePixelRatio: number;
  userAgent: string;
  language: string;
  capturedAt: number;
}

export interface RedactionSummary {
  totalMaskedItems: number;
  maskedHeaders: string[];
  maskedKeys: string[];
}

export interface CaptureSummary {
  totalEvents: number;
  errorCount: number;
  failedRequestCount: number;
  consoleErrorCount: number;
}

export interface Capture {
  id: string;
  tabId: number;
  trigger: CaptureTrigger;
  capturedAt: number;
  windowMs: number;
  environment: EnvironmentSnapshot;
  events: TimelineEvent[];
  summary: CaptureSummary;
  redaction: RedactionSummary;
  screenshotDataUrl?: string;
  aiTriage?: AITriageResult;
}

export interface TabStatus {
  tabId: number;
  url: string;
  originPattern: string | null;
  isTrackable: boolean;
  isMonitored: boolean;
  errorCount: number;
  captures: Capture[];
}
