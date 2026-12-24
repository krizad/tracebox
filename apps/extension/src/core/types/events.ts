export type EventCategory = 'console' | 'error' | 'network' | 'action' | 'navigation';

export interface BaseTimelineEvent {
  id: string;
  timestamp: number;
  category: EventCategory;
}

export interface ConsoleEvent extends BaseTimelineEvent {
  category: 'console';
  level: 'log' | 'info' | 'warn' | 'error' | 'debug';
  args: string[];
  stack?: string;
}

export interface RuntimeErrorEvent extends BaseTimelineEvent {
  category: 'error';
  source: 'window.onerror' | 'unhandledrejection';
  name: string;
  message: string;
  stack?: string;
  filename?: string;
  lineno?: number;
  colno?: number;
}

export interface NetworkEvent extends BaseTimelineEvent {
  category: 'network';
  transport: 'fetch' | 'xhr';
  method: string;
  url: string;
  status: number;
  statusText?: string;
  durationMs: number;
  requestHeaders: Record<string, string>;
  requestBody?: string;
  responseHeaders: Record<string, string>;
  responseBody?: string;
  truncated?: {
    requestBody?: boolean;
    responseBody?: boolean;
  };
  graphqlErrors?: string[];
  error?: string;
  isFailure: boolean;
}

export interface UserActionEvent extends BaseTimelineEvent {
  category: 'action';
  actionType: 'click' | 'input' | 'submit';
  selector: string;
  tagName: string;
  label?: string;
  valueLength?: number;
}

export interface NavigationEvent extends BaseTimelineEvent {
  category: 'navigation';
  fromUrl: string;
  toUrl: string;
  trigger: 'pushState' | 'replaceState' | 'popstate' | 'hashchange' | 'load';
}

export type TimelineEvent =
  | ConsoleEvent
  | RuntimeErrorEvent
  | NetworkEvent
  | UserActionEvent
  | NavigationEvent;
