import { describe, expect, it } from 'vitest';
import { toMarkdownReport } from '../src/core/exporters/markdown-exporter';
import type { Capture } from '../src/core/types/capture';

describe('toMarkdownReport', () => {
  it('generates structured Jira/GitHub-ready Markdown with steps, errors, cURL, and redaction summary', () => {
    const capture: Capture = {
      id: 'cap-123',
      tabId: 1,
      trigger: 'auto-network',
      capturedAt: Date.parse('2026-12-24T06:50:00.000Z'),
      windowMs: 60_000,
      environment: {
        url: 'http://localhost:3000/checkout',
        title: 'Checkout',
        viewport: { width: 1440, height: 900 },
        devicePixelRatio: 2,
        userAgent: 'Chrome/131',
        language: 'en-US',
        capturedAt: Date.parse('2026-12-24T06:50:00.000Z'),
      },
      events: [
        {
          id: 'e1',
          timestamp: 1000,
          category: 'action',
          actionType: 'input',
          selector: 'input#email',
          tagName: 'input',
          valueLength: 16,
        },
        {
          id: 'e2',
          timestamp: 2500,
          category: 'action',
          actionType: 'click',
          selector: 'button#pay',
          tagName: 'button',
          label: 'Pay Now',
        },
        {
          id: 'e3',
          timestamp: 3000,
          category: 'network',
          transport: 'fetch',
          method: 'POST',
          url: 'http://localhost:3000/api/checkout',
          status: 500,
          statusText: 'Internal Server Error',
          durationMs: 312,
          requestHeaders: { 'content-type': 'application/json', authorization: 'Bearer <REDACTED>' },
          responseHeaders: {},
          responseBody: '{"error":"db_timeout"}',
          isFailure: true,
        },
        {
          id: 'e4',
          timestamp: 3100,
          category: 'error',
          source: 'window.onerror',
          name: 'TypeError',
          message: 'Cannot read properties of undefined',
          stack: 'TypeError: Cannot read...\n    at checkout.ts:42',
        },
      ],
      summary: {
        totalEvents: 4,
        errorCount: 1,
        failedRequestCount: 1,
        consoleErrorCount: 0,
      },
      redaction: {
        totalMaskedItems: 2,
        maskedHeaders: ['authorization'],
        maskedKeys: ['password'],
      },
    };

    const md = toMarkdownReport(capture);
    expect(md).toContain('# Bug Report — AI Blackbox Debugger');
    expect(md).toContain('`cap-123`');
    expect(md).toContain('## Steps to Reproduce');
    expect(md).toContain('Input on `input#email` (16 chars, value redacted)');
    expect(md).toContain('Clicked `button#pay` "Pay Now"');
    expect(md).toContain('## Errors & Console Errors');
    expect(md).toContain('### TypeError: Cannot read properties of undefined');
    expect(md).toContain('## Failed Network Requests');
    expect(md).toContain('```bash');
    expect(md).toContain('curl -X POST');
    expect(md).toContain('2 sensitive item(s) masked at ingestion');
  });
});
