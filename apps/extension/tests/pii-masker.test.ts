import { describe, expect, it } from 'vitest';
import { maskTimelineEvent } from '../src/core/masking/pii-masker';
import { REDACTED_VALUE } from '../src/core/masking/default-rules';
import { detectGraphQLErrors } from '../src/core/interceptors/safe-serialize';
import type { NetworkEvent, ConsoleEvent } from '../src/core/types/events';

const sampleJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4ifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

describe('maskTimelineEvent', () => {
  it('masks sensitive headers, nested JSON keys, and query params', () => {
    const event: NetworkEvent = {
      id: 'net-1',
      timestamp: 1000,
      category: 'network',
      transport: 'fetch',
      method: 'POST',
      url: 'https://api.example.com/checkout?token=secret123&page=2',
      status: 500,
      statusText: 'Internal Server Error',
      durationMs: 245,
      requestHeaders: {
        Authorization: `Bearer ${sampleJwt}`,
        Cookie: 'session=abc',
        'X-API-Key': 'sk-live-999',
        'Content-Type': 'application/json',
      },
      responseHeaders: {
        'Set-Cookie': 'sid=xyz; HttpOnly',
        'Content-Type': 'application/json',
      },
      requestBody: JSON.stringify({
        user: { email: 'qa@example.com', password: 'my-password' },
        payment: { credit_card: '4111-1111', otp: '123456' },
      }),
      responseBody: JSON.stringify({ error: 'failed', access_token: 'tok-999' }),
      isFailure: true,
    };

    const { value, summary } = maskTimelineEvent(event);
    const masked = value as NetworkEvent;

    expect(masked.url).toBe(`https://api.example.com/checkout?token=${encodeURIComponent(REDACTED_VALUE)}&page=2`);
    expect(masked.requestHeaders.Authorization).toBe(`Bearer ${REDACTED_VALUE}`);
    expect(masked.requestHeaders.Cookie).toBe(REDACTED_VALUE);
    expect(masked.requestHeaders['X-API-Key']).toBe(REDACTED_VALUE);
    expect(masked.requestHeaders['Content-Type']).toBe('application/json');
    expect(masked.responseHeaders['Set-Cookie']).toBe(REDACTED_VALUE);

    const parsedReq = JSON.parse(masked.requestBody!);
    expect(parsedReq.user.password).toBe(REDACTED_VALUE);
    expect(parsedReq.payment.credit_card).toBe(REDACTED_VALUE);
    expect(parsedReq.payment.otp).toBe(REDACTED_VALUE);
    expect(parsedReq.user.email).toBe('qa@example.com');

    const parsedRes = JSON.parse(masked.responseBody!);
    expect(parsedRes.access_token).toBe(REDACTED_VALUE);

    expect(summary.totalMaskedItems).toBeGreaterThanOrEqual(8);
    expect(summary.maskedHeaders).toContain('authorization');
    expect(summary.maskedHeaders).toContain('cookie');
    expect(summary.maskedHeaders).toContain('set-cookie');
    expect(summary.maskedHeaders).toContain('x-api-key');
    expect(summary.maskedKeys).toContain('password');
    expect(summary.maskedKeys).toContain('otp');
  });

  it('masks JWT and Bearer tokens inside console messages', () => {
    const event: ConsoleEvent = {
      id: 'con-1',
      timestamp: 2000,
      category: 'console',
      level: 'error',
      args: [`Auth failed for Bearer abc.def.ghi and token ${sampleJwt}`],
    };

    const { value, summary } = maskTimelineEvent(event);
    const masked = value as ConsoleEvent;
    expect(masked.args[0]).toContain(`Bearer ${REDACTED_VALUE}`);
    expect(masked.args[0]).not.toContain('abc.def.ghi');
    expect(masked.args[0]).not.toContain(sampleJwt);
    expect(summary.totalMaskedItems).toBe(2);
  });

  it('detects GraphQL errors inside HTTP 200 response bodies', () => {
    const errors = detectGraphQLErrors(
      JSON.stringify({
        data: null,
        errors: [{ message: 'Unauthorized mutation' }, { message: 'Invalid cursor' }],
      }),
    );
    expect(errors).toEqual(['Unauthorized mutation', 'Invalid cursor']);
    expect(detectGraphQLErrors(JSON.stringify({ data: { ok: true } }))).toBeUndefined();
    expect(detectGraphQLErrors(JSON.stringify({ errors: [] }))).toBeUndefined();
  });
});
