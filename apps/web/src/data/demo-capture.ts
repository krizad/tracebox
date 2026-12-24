export interface DemoEvent {
  id: string;
  time: string;
  offset: string;
  category: 'action' | 'network' | 'console' | 'error';
  badge: string;
  title: string;
  subtitle?: string;
  isFailure?: boolean;
  headers?: Array<[string, string]>;
  requestBody?: string;
  responseBody?: string;
}

export const DEMO_EVENTS: DemoEvent[] = [
  {
    id: 'd1',
    time: '14:32:08',
    offset: '+0.0s',
    category: 'action',
    badge: 'input',
    title: 'input#card-number (19 chars)',
    subtitle: 'Metadata only (value never recorded)',
  },
  {
    id: 'd2',
    time: '14:32:10',
    offset: '+1.8s',
    category: 'action',
    badge: 'click',
    title: 'Pay Now (1,490 THB)',
    subtitle: '[data-testid="checkout-submit-btn"]',
  },
  {
    id: 'd3',
    time: '14:32:10',
    offset: '+2.0s',
    category: 'network',
    badge: '200',
    title: 'GET /api/v1/cart/validate',
    subtitle: '84ms · FETCH',
    headers: [['accept', 'application/json']],
    responseBody: '{"valid":true,"subtotal":1490}',
  },
  {
    id: 'd4',
    time: '14:32:10',
    offset: '+2.3s',
    category: 'network',
    badge: '500',
    title: 'POST /api/v1/checkout',
    subtitle: '1412ms · FETCH · Internal Server Error',
    isFailure: true,
    headers: [
      ['authorization', 'Bearer <REDACTED>'],
      ['content-type', 'application/json'],
      ['x-api-key', '<REDACTED>'],
      ['x-request-id', 'req_92f8a1c'],
    ],
    requestBody: '{"cartId":"cart_881","amount":1490,"otp":"<REDACTED>","credit_card":"<REDACTED>"}',
    responseBody: '{"error":"payment_gateway_timeout","retryable":true,"access_token":"<REDACTED>"}',
  },
  {
    id: 'd5',
    time: '14:32:11',
    offset: '+3.7s',
    category: 'console',
    badge: 'error',
    title: 'Checkout submission failed: status 500 for request req_92f8a1c',
    isFailure: true,
  },
  {
    id: 'd6',
    time: '14:32:11',
    offset: '+3.8s',
    category: 'error',
    badge: 'TypeError',
    title: "Cannot read properties of undefined (reading 'orderId')",
    subtitle: 'src/pages/Checkout.tsx:118:24',
    isFailure: true,
  },
];

export const DEMO_CLEAN_CURL = `curl -X POST 'https://staging.shop.dev/api/v1/checkout' \\
  -H 'authorization: Bearer <REDACTED>' \\
  -H 'content-type: application/json' \\
  -H 'x-api-key: <REDACTED>' \\
  -H 'x-request-id: req_92f8a1c' \\
  --data-raw '{"cartId":"cart_881","amount":1490,"otp":"<REDACTED>","credit_card":"<REDACTED>"}'`;

export const DEMO_MARKDOWN_REPORT = `# Bug Report: TraceBox

- **Capture ID:** \`cap-m4k9f2\`
- **Trigger:** \`auto-network\`
- **Window:** 60s rolling buffer
- **Summary:** 6 events · 1 error · 1 failed request · 1 console error

## Environment
| Field | Value |
| :--- | :--- |
| URL | \`https://staging.shop.dev/checkout\` |
| Viewport | 1440x900 (@2x) |

## Steps to Reproduce
1. \`[+0.0s]\` Input on \`input#card-number\` (19 chars, value redacted)
2. \`[+1.8s]\` Clicked \`[data-testid="checkout-submit-btn"]\` "Pay Now (1,490 THB)"

## Errors & Console Errors
### TypeError: Cannot read properties of undefined (reading 'orderId')
- Source: \`window.onerror\`
- Location: \`src/pages/Checkout.tsx:118:24\`

- \`console.error\`: Checkout submission failed: status 500 for request req_92f8a1c

## Failed Network Requests
### \`POST https://staging.shop.dev/api/v1/checkout\` (500 Internal Server Error, 1412ms)
\`\`\`bash
${DEMO_CLEAN_CURL}
\`\`\`

---
> **Privacy & Redaction:** 5 sensitive item(s) masked at ingestion (Headers: \`authorization, x-api-key\` · Keys: \`access_token, credit_card, otp\`).`;

export const DEMO_AI_TRIAGE = {
  scope: 'backend',
  confidence: 'high',
  provider: 'openai/gpt-4o-mini',
  rootCause:
    'POST /api/v1/checkout timed out after 1412ms and returned HTTP 500 ("payment_gateway_timeout"). The frontend then crashed reading orderId from the undefined error payload at Checkout.tsx:118.',
  suggestedFix: [
    'Check upstream payment gateway latency and retry policy on POST /api/v1/checkout.',
    'Return a typed error body with HTTP 503/504 and a retryable flag.',
    'Guard response.data?.orderId in src/pages/Checkout.tsx:118 before navigating.',
  ],
};
