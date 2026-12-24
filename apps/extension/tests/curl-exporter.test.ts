import { describe, expect, it } from 'vitest';
import { toCleanCurl } from '../src/core/exporters/curl-exporter';
import type { NetworkEvent } from '../src/core/types/events';

describe('toCleanCurl', () => {
  it('strips browser noise headers and escapes single quotes safely', () => {
    const event: NetworkEvent = {
      id: 'net-1',
      timestamp: 1000,
      category: 'network',
      transport: 'fetch',
      method: 'POST',
      url: 'https://api.example.com/items',
      status: 500,
      durationMs: 120,
      requestHeaders: {
        'sec-ch-ua': '"Chromium";v="131"',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0',
        'accept-encoding': 'gzip, deflate, br',
        'accept-language': 'en-US,en;q=0.9',
        priority: 'u=1, i',
        'content-type': 'application/json',
        authorization: 'Bearer <REDACTED>',
        'x-trace-id': 'tr-42',
      },
      requestBody: `{"note":"can't save"}`,
      responseHeaders: {},
      isFailure: true,
    };

    const curl = toCleanCurl(event);
    expect(curl).toContain("curl -X POST 'https://api.example.com/items'");
    expect(curl).toContain("-H 'authorization: Bearer <REDACTED>'");
    expect(curl).toContain("-H 'content-type: application/json'");
    expect(curl).toContain("-H 'x-trace-id: tr-42'");
    expect(curl).toContain(`--data-raw '{"note":"can'\"'\"'t save"}'`);
    expect(curl).not.toContain('sec-ch-ua');
    expect(curl).not.toContain('sec-fetch-');
    expect(curl).not.toContain('user-agent');
    expect(curl).not.toContain('accept-encoding');
    expect(curl).not.toContain('priority');
  });
});
