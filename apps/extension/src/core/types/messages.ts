import type { AISettings } from './ai';
import type { Capture, CaptureTrigger, RedactionSummary, TabStatus } from './capture';
import type { TimelineEvent } from './events';

export const MAIN_MESSAGE_SOURCE = '__AI_BLACKBOX_MAIN__' as const;

export interface MainToIsolatedMessage {
  source: typeof MAIN_MESSAGE_SOURCE;
  v: 1;
  event: TimelineEvent;
}

export interface FlushedPagehidePayload {
  url: string;
  events: TimelineEvent[];
  redaction: RedactionSummary;
  flushedAt: number;
}

export type RuntimeMessage =
  | { type: 'SIGNAL_ERROR_DETECTED'; payload: { kind: 'error' | 'network'; count: number } }
  | { type: 'SAVE_AUTO_CAPTURE'; payload: Capture }
  | { type: 'FLUSH_PAGEHIDE'; payload: FlushedPagehidePayload }
  | { type: 'REQUEST_CAPTURE'; payload: { trigger: CaptureTrigger; tabId: number } }
  | { type: 'TRIGGER_MANUAL_CAPTURE'; payload: { tabId: number } }
  | { type: 'ENABLE_ORIGIN'; payload: { tabId: number; originPattern: string } }
  | { type: 'DISABLE_ORIGIN'; payload: { tabId: number; originPattern: string } }
  | { type: 'GET_TAB_STATE'; payload: { tabId: number } }
  | { type: 'CLEAR_TAB_DATA'; payload: { tabId: number } }
  | { type: 'DELETE_CAPTURE'; payload: { tabId: number; captureId: string } }
  | { type: 'REINJECT_TAB'; payload: { tabId: number } }
  | { type: 'SET_RECORDING_ACTIVE'; payload: { active: boolean } }
  | { type: 'GET_MONITORED_ORIGINS' }
  | { type: 'REMOVE_MONITORED_ORIGIN'; payload: { originPattern: string; activeTabId?: number } }
  | { type: 'TAB_STATE_UPDATED'; payload: TabStatus }
  | { type: 'GET_AI_SETTINGS' }
  | { type: 'SAVE_AI_SETTINGS'; payload: AISettings }
  | { type: 'TEST_AI_CONNECTION'; payload: AISettings }
  | { type: 'RUN_AI_TRIAGE'; payload: { tabId: number; captureId: string } };
