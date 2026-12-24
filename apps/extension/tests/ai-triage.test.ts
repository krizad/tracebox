import { describe, expect, it, vi } from 'vitest';
import { runAITriage } from '../src/core/ai/client';
import { buildTriageContext } from '../src/core/ai/context-builder';
import { buildCopyableAIPrompt, parseTriageResponse } from '../src/core/ai/prompt';
import { toMarkdownReport } from '../src/core/exporters/markdown-exporter';
import { REDACTED_VALUE } from '../src/core/masking/default-rules';
import { maskTimelineEvent } from '../src/core/masking/pii-masker';
import type { Capture } from '../src/core/types/capture';
import type { NetworkEvent } from '../src/core/types/events';

const sampleCapture: Capture = {
  id: 'cap-ai-1',
  tabId: 1,
  trigger: 'auto-network',
  capturedAt: Date.parse('2026-12-24T07:00:00.000Z'),
  windowMs: 60_000,
  environment: {
    url: 'http://localhost:3000/checkout',
    title: 'Checkout',
    viewport: { width: 1440, height: 900 },
    devicePixelRatio: 2,
    userAgent: 'Chrome/131',
    language: 'en-US',
    capturedAt: Date.parse('2026-12-24T07:00:00.000Z'),
  },
  events: [
    {
      id: 'a1',
      timestamp: 1000,
      category: 'action',
      actionType: 'click',
      selector: 'button#pay',
      tagName: 'button',
      label: 'Pay Now',
    },
    {
      id: 'n1',
      timestamp: 2000,
      category: 'network',
      transport: 'fetch',
      method: 'POST',
      url: 'http://localhost:3000/api/checkout',
      status: 500,
      statusText: 'Internal Server Error',
      durationMs: 420,
      requestHeaders: { authorization: 'Bearer <REDACTED>' },
      responseHeaders: {},
      responseBody: '{"error":"db_timeout"}',
      isFailure: true,
    },
    {
      id: 'e1',
      timestamp: 2500,
      category: 'error',
      source: 'window.onerror',
      name: 'TypeError',
      message: 'Cannot read Bearer rawSecretToken999 properties of undefined',
    },
  ],
  summary: {
    totalEvents: 3,
    errorCount: 1,
    failedRequestCount: 1,
    consoleErrorCount: 0,
  },
  redaction: {
    totalMaskedItems: 1,
    maskedHeaders: ['authorization'],
    maskedKeys: [],
  },
};

describe('AI Error Triage', () => {
  it('prioritizes errors, failed network, and recent steps while applying safety redaction', () => {
    const context = buildTriageContext(sampleCapture, 12_000);
    expect(context).toContain('## Errors');
    expect(context).toContain('## Failed Network Requests');
    expect(context).toContain('## Recent User Steps');
    expect(context).toContain('POST http://localhost:3000/api/checkout -> 500');
    expect(context).not.toContain('rawSecretToken999');
    expect(context).toContain(`Bearer ${REDACTED_VALUE}`);
  });

  it('caps context length cleanly', () => {
    const context = buildTriageContext(sampleCapture, 220);
    expect(context).toContain('[context truncated at 220 chars]');
  });

  it('parses raw JSON, fenced JSON, and gracefully falls back for prose', () => {
    const fenced = '```json\n{"rootCause":"DB timeout","scope":"backend","confidence":"high","suggestedFix":["Add retry"]}\n```';
    const parsed = parseTriageResponse(fenced, 'openai', 'gpt-4o-mini');
    expect(parsed.rootCause).toBe('DB timeout');
    expect(parsed.scope).toBe('backend');
    expect(parsed.confidence).toBe('high');
    expect(parsed.suggestedFix).toEqual(['Add retry']);

    const fallback = parseTriageResponse('Probably a transient outage.', 'ollama', 'llama3.2');
    expect(fallback.scope).toBe('unknown');
    expect(fallback.confidence).toBe('low');
    expect(fallback.rootCause).toContain('transient outage');
  });

  it('sends Authorization header for OpenAI and omits it for keyless Ollama', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                rootCause: 'Checkout API timed out.',
                scope: 'backend',
                confidence: 'high',
                suggestedFix: ['Check DB pool', 'Return structured 503'],
              }),
            },
          },
        ],
      }),
    });

    const openaiRes = await runAITriage(
      sampleCapture,
      {
        provider: 'openai',
        baseUrl: 'https://api.openai.com/v1',
        model: 'gpt-4o-mini',
        apiKey: 'sk-test-123',
        customMaskKeys: [],
        recordingWindowMinutes: 1,
        captureScreenshot: true,
        maskPiiPatterns: false,
      },
      fetchMock as unknown as typeof fetch,
    );
    expect(openaiRes.scope).toBe('backend');
    const openaiCall = fetchMock.mock.calls[0];
    expect(openaiCall[0]).toBe('https://api.openai.com/v1/chat/completions');
    expect(openaiCall[1].headers.Authorization).toBe('Bearer sk-test-123');

    await runAITriage(
      sampleCapture,
      {
        provider: 'ollama',
        baseUrl: 'http://localhost:11434/v1/',
        model: 'llama3.2',
        apiKey: '',
        customMaskKeys: [],
        recordingWindowMinutes: 1,
        captureScreenshot: true,
        maskPiiPatterns: false,
      },
      fetchMock as unknown as typeof fetch,
    );
    const ollamaCall = fetchMock.mock.calls[1];
    expect(ollamaCall[0]).toBe('http://localhost:11434/v1/chat/completions');
    expect(ollamaCall[1].headers.Authorization).toBeUndefined();
  });

  it('surfaces descriptive errors when the LLM endpoint fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Invalid API key' } }),
    });

    await expect(
      runAITriage(
        sampleCapture,
        {
          provider: 'openai',
          baseUrl: 'https://api.openai.com/v1',
          model: 'gpt-4o-mini',
          apiKey: 'bad-key',
          customMaskKeys: [],
          recordingWindowMinutes: 1,
          captureScreenshot: true,
          maskPiiPatterns: false,
        },
        fetchMock as unknown as typeof fetch,
      ),
    ).rejects.toThrow('LLM request failed (HTTP 401): Invalid API key');
  });

  it('masks user-defined customKeys in JSON bodies and query params', () => {
    const net: NetworkEvent = {
      id: 'n-custom',
      timestamp: 1000,
      category: 'network',
      transport: 'fetch',
      method: 'POST',
      url: 'http://localhost:3000/profile?national_id=1234567890123&ok=1',
      status: 200,
      durationMs: 50,
      requestHeaders: {},
      responseHeaders: {},
      requestBody: JSON.stringify({ citizen_code: 'TH-999', name: 'Somchai' }),
      isFailure: false,
    };

    const { value, summary } = maskTimelineEvent(net, {
      customKeys: ['national_id', 'citizen_code'],
    });
    const masked = value as NetworkEvent;
    expect(masked.url).toContain(`national_id=${encodeURIComponent(REDACTED_VALUE)}`);
    expect(JSON.parse(masked.requestBody!).citizen_code).toBe(REDACTED_VALUE);
    expect(JSON.parse(masked.requestBody!).name).toBe('Somchai');
    expect(summary.totalMaskedItems).toBe(2);
  });

  it('includes AI Error Triage section in Markdown exports when present', () => {
    const withTriage: Capture = {
      ...sampleCapture,
      aiTriage: {
        rootCause: 'Database connection timed out during checkout.',
        scope: 'backend',
        confidence: 'high',
        suggestedFix: ['Inspect DB pool saturation', 'Guard undefined response in UI'],
        provider: 'openai',
        model: 'gpt-4o-mini',
        generatedAt: Date.parse('2026-12-24T07:01:00.000Z'),
      },
    };

    const md = toMarkdownReport(withTriage);
    expect(md).toContain('## AI Error Triage');
    expect(md).toContain('Database connection timed out during checkout.');
    expect(md).toContain('`backend`');
    expect(md).toContain('Inspect DB pool saturation');
  });

  it('builds a copyable AI prompt without exposing raw secrets', () => {
    const prompt = buildCopyableAIPrompt(sampleCapture);
    expect(prompt).toContain('Root Cause');
    expect(prompt).toContain('Suggested Fix');
    expect(prompt).toContain('POST http://localhost:3000/api/checkout -> 500');
    expect(prompt).not.toContain('rawSecretToken999');
    expect(prompt).toContain(`Bearer ${REDACTED_VALUE}`);
  });

  it('aborts and throws a clear timeout error when the LLM hangs', async () => {
    const hangingFetch = vi.fn((_url: string, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const abortErr = new Error('The operation was aborted.');
          abortErr.name = 'AbortError';
          reject(abortErr);
        });
      });
    });

    await expect(
      runAITriage(
        sampleCapture,
        {
          provider: 'ollama',
          baseUrl: 'http://localhost:11434/v1',
          model: 'llama3.2',
          apiKey: '',
          customMaskKeys: [],
          recordingWindowMinutes: 1,
          captureScreenshot: true,
          maskPiiPatterns: false,
        },
        hangingFetch as unknown as typeof fetch,
        25,
      ),
    ).rejects.toThrow(/LLM request timed out/);
  });
});
