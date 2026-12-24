import type { AIConnectionTestResult, AISettings, AITriageResult } from '../types/ai';
import type { Capture } from '../types/capture';
import { buildTriageMessages, parseTriageResponse } from './prompt';

interface OpenAIChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, '');
}

function buildHeaders(apiKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const trimmedKey = apiKey.trim();
  if (trimmedKey) {
    headers.Authorization = `Bearer ${trimmedKey}`;
  }
  return headers;
}

const DEFAULT_TRIAGE_TIMEOUT_MS = 45_000;
const DEFAULT_TEST_TIMEOUT_MS = 15_000;

async function callChatCompletions(
  settings: AISettings,
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  maxTokens: number,
  fetchImpl: typeof fetch,
  timeoutMs: number = DEFAULT_TRIAGE_TIMEOUT_MS,
): Promise<string> {
  const baseUrl = normalizeBaseUrl(settings.baseUrl);
  if (!baseUrl) {
    throw new Error('Base URL is required. Open Settings to configure an AI provider.');
  }
  if (!settings.model.trim()) {
    throw new Error('Model name is required. Open Settings to configure an AI provider.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    const endpoint = `${baseUrl}/chat/completions`;
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: buildHeaders(settings.apiKey),
      signal: controller.signal,
      body: JSON.stringify({
        model: settings.model.trim(),
        temperature: 0.2,
        max_tokens: maxTokens,
        messages,
      }),
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`LLM request timed out after ${Math.round(timeoutMs / 1000)}s.`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = (await response.json()) as OpenAIChatResponse;
      detail = errBody.error?.message || '';
    } catch {
      detail = await response.text().catch(() => '');
    }
    const suffix = detail ? `: ${detail.slice(0, 200)}` : '';
    throw new Error(`LLM request failed (HTTP ${response.status})${suffix}`);
  }

  const data = (await response.json()) as OpenAIChatResponse;
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('LLM returned an empty response.');
  }
  return content;
}

export async function runAITriage(
  capture: Capture,
  settings: AISettings,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = DEFAULT_TRIAGE_TIMEOUT_MS,
): Promise<AITriageResult> {
  const messages = buildTriageMessages(capture);
  const raw = await callChatCompletions(settings, messages, 1500, fetchImpl, timeoutMs);
  return parseTriageResponse(raw, settings.provider, settings.model.trim());
}

export async function testAIConnection(
  settings: AISettings,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = DEFAULT_TEST_TIMEOUT_MS,
): Promise<AIConnectionTestResult> {
  const startedAt = Date.now();
  try {
    await callChatCompletions(
      settings,
      [{ role: 'user', content: 'Reply with OK' }],
      16,
      fetchImpl,
      timeoutMs,
    );
    return {
      ok: true,
      message: `Connected to ${settings.model.trim()}`,
      latencyMs: Date.now() - startedAt,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : String(err),
      latencyMs: Date.now() - startedAt,
    };
  }
}
