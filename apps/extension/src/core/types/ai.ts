import { DEFAULT_RECORDING_WINDOW_MINUTES, type RecordingWindowMinutes } from './buffer';

export type AIProviderId = 'openai' | 'gemini' | 'ollama' | 'custom';

export type AIScope = 'frontend' | 'backend' | 'network' | 'unknown';
export type AIConfidence = 'high' | 'medium' | 'low';

export interface AISettings {
  provider: AIProviderId;
  baseUrl: string;
  model: string;
  apiKey: string;
  customMaskKeys: string[];
  recordingWindowMinutes: RecordingWindowMinutes;
  captureScreenshot: boolean;
  maskPiiPatterns: boolean;
}

export interface AITriageResult {
  rootCause: string;
  scope: AIScope;
  confidence: AIConfidence;
  suggestedFix: string[];
  model: string;
  provider: AIProviderId;
  generatedAt: number;
}

export interface AIConnectionTestResult {
  ok: boolean;
  message: string;
  latencyMs: number;
}

export interface AIProviderPreset {
  id: AIProviderId;
  label: string;
  baseUrl: string;
  model: string;
  requiresApiKey: boolean;
  keyPlaceholder: string;
}

export const PROVIDER_PRESETS: Record<AIProviderId, AIProviderPreset> = {
  openai: {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    requiresApiKey: true,
    keyPlaceholder: 'sk-...',
  },
  gemini: {
    id: 'gemini',
    label: 'Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
    requiresApiKey: true,
    keyPlaceholder: 'AIza...',
  },
  ollama: {
    id: 'ollama',
    label: 'Ollama (Local)',
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.2',
    requiresApiKey: false,
    keyPlaceholder: 'Not required for local Ollama',
  },
  custom: {
    id: 'custom',
    label: 'Custom OpenAI-Compatible',
    baseUrl: '',
    model: '',
    requiresApiKey: false,
    keyPlaceholder: 'Optional API key',
  },
};

export const DEFAULT_AI_SETTINGS: AISettings = {
  provider: 'openai',
  baseUrl: PROVIDER_PRESETS.openai.baseUrl,
  model: PROVIDER_PRESETS.openai.model,
  apiKey: '',
  customMaskKeys: [],
  recordingWindowMinutes: DEFAULT_RECORDING_WINDOW_MINUTES,
  captureScreenshot: true,
  maskPiiPatterns: false,
};
