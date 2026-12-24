import { createEmptyRedactionSummary, maskTextPatterns } from '../masking/pii-masker';
import type { Capture } from '../types/capture';
import type { ConsoleEvent, NetworkEvent, RuntimeErrorEvent, TimelineEvent } from '../types/events';

const MAX_BODY_SNIPPET_CHARS = 800;

function trim(text: string | undefined, max = MAX_BODY_SNIPPET_CHARS): string {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max)}...[truncated]` : text;
}

function formatOffset(ts: number, baseTs: number): string {
  const delta = Math.max(0, (ts - baseTs) / 1000);
  return `+${delta.toFixed(1)}s`;
}

function formatNetworkLine(req: NetworkEvent, baseTs: number): string {
  const statusLabel = req.status === 0 ? 'NET_ERR' : `${req.status} ${req.statusText ?? ''}`.trim();
  const lines = [
    `- [${formatOffset(req.timestamp, baseTs)}] ${req.method} ${req.url} -> ${statusLabel} (${Math.round(req.durationMs)}ms)`,
  ];
  if (req.error) lines.push(`  Error: ${req.error}`);
  if (req.graphqlErrors && req.graphqlErrors.length > 0) {
    lines.push(`  GraphQL Errors: ${req.graphqlErrors.join(' | ')}`);
  }
  if (req.requestBody) lines.push(`  Req Body: ${trim(req.requestBody)}`);
  if (req.responseBody) lines.push(`  Res Body: ${trim(req.responseBody)}`);
  return lines.join('\n');
}

export function buildTriageContext(capture: Capture, maxChars = 12_000): string {
  const baseTs = capture.events[0]?.timestamp ?? capture.capturedAt;

  const runtimeErrors = capture.events.filter((e): e is RuntimeErrorEvent => e.category === 'error');
  const consoleErrors = capture.events.filter(
    (e): e is ConsoleEvent => e.category === 'console' && e.level === 'error',
  );
  const failedNetwork = capture.events.filter(
    (e): e is NetworkEvent => e.category === 'network' && e.isFailure,
  );
  const actionsAndNav = capture.events.filter(
    (e) => e.category === 'action' || e.category === 'navigation',
  );
  const consoleWarnings = capture.events.filter(
    (e): e is ConsoleEvent => e.category === 'console' && e.level === 'warn',
  );
  const okNetwork = capture.events.filter(
    (e): e is NetworkEvent => e.category === 'network' && !e.isFailure,
  );

  const sections: string[] = [
    '## Environment',
    `- URL: ${capture.environment.url}`,
    `- Title: ${capture.environment.title || 'N/A'}`,
    `- Trigger: ${capture.trigger}`,
    `- Viewport: ${capture.environment.viewport.width}x${capture.environment.viewport.height}`,
    `- Summary: ${capture.summary.totalEvents} events, ${capture.summary.errorCount} errors, ${capture.summary.failedRequestCount} failed requests, ${capture.summary.consoleErrorCount} console errors`,
    '',
  ];

  // Priority 1: Runtime & Console Errors (up to 10)
  sections.push('## Errors');
  const combinedErrors: Array<RuntimeErrorEvent | ConsoleEvent> = [
    ...runtimeErrors,
    ...consoleErrors,
  ].slice(-10);
  if (combinedErrors.length === 0) {
    sections.push('None recorded.');
  } else {
    for (const err of combinedErrors) {
      if (err.category === 'error') {
        const loc = err.filename ? ` @ ${err.filename}:${err.lineno ?? 0}:${err.colno ?? 0}` : '';
        sections.push(`- [${formatOffset(err.timestamp, baseTs)}] ${err.name}: ${err.message}${loc}`);
        if (err.stack) sections.push(`  Stack: ${trim(err.stack, 600)}`);
      } else {
        sections.push(`- [${formatOffset(err.timestamp, baseTs)}] console.error: ${trim(err.args.join(' '), 500)}`);
      }
    }
  }
  sections.push('');

  // Priority 2: Failed Network Requests (up to 5)
  sections.push('## Failed Network Requests');
  const recentFailed = failedNetwork.slice(-5);
  if (recentFailed.length === 0) {
    sections.push('None recorded.');
  } else {
    for (const req of recentFailed) {
      sections.push(formatNetworkLine(req, baseTs));
    }
  }
  sections.push('');

  // Priority 3: Last 15 User Actions & Navigations
  sections.push('## Recent User Steps');
  const recentSteps: TimelineEvent[] = actionsAndNav.slice(-15);
  if (recentSteps.length === 0) {
    sections.push('None recorded.');
  } else {
    for (const step of recentSteps) {
      if (step.category === 'navigation') {
        sections.push(`- [${formatOffset(step.timestamp, baseTs)}] NAV (${step.trigger}): ${step.toUrl}`);
      } else if (step.category === 'action') {
        const detail =
          step.actionType === 'input'
            ? `input ${step.selector} (${step.valueLength ?? 0} chars)`
            : `${step.actionType} ${step.selector}${step.label ? ` "${step.label}"` : ''}`;
        sections.push(`- [${formatOffset(step.timestamp, baseTs)}] ${detail}`);
      }
    }
  }
  sections.push('');

  // Priority 4: Remaining context (warnings + recent 2xx calls) if budget allows
  let current = sections.join('\n');
  if (current.length < maxChars - 400 && (consoleWarnings.length > 0 || okNetwork.length > 0)) {
    const extra: string[] = ['## Additional Context'];
    for (const w of consoleWarnings.slice(-5)) {
      extra.push(`- [${formatOffset(w.timestamp, baseTs)}] console.warn: ${trim(w.args.join(' '), 200)}`);
    }
    for (const n of okNetwork.slice(-5)) {
      extra.push(
        `- [${formatOffset(n.timestamp, baseTs)}] ${n.method} ${n.url} -> ${n.status} (${Math.round(n.durationMs)}ms)`,
      );
    }
    current = `${current}\n${extra.join('\n')}`;
  }

  // Final defense-in-depth redaction pass before leaving the extension
  const safetySummary = createEmptyRedactionSummary();
  const safeText = maskTextPatterns(current, safetySummary);
  if (safeText.length <= maxChars) return safeText;
  return `${safeText.slice(0, maxChars)}\n...[context truncated at ${maxChars} chars]`;
}
