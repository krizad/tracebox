import { formatLocalDateTime, formatLocalTime } from '../time';
import type { Capture } from '../types/capture';
import type { NetworkEvent, RuntimeErrorEvent, ConsoleEvent, TimelineEvent } from '../types/events';
import { toCleanCurl } from './curl-exporter';

function formatTimeOffset(ts: number, baseTs: number): string {
  const deltaMs = ts - baseTs;
  const sign = deltaMs >= 0 ? '+' : '-';
  const absSec = Math.abs(deltaMs) / 1000;
  return `${sign}${absSec.toFixed(1)}s`;
}

function formatSteps(events: TimelineEvent[], baseTs: number): string[] {
  const steps = events.filter((e) => e.category === 'action' || e.category === 'navigation');
  if (steps.length === 0) return ['_No user actions or route changes recorded._'];

  return steps.map((step, i) => {
    const localTime = formatLocalTime(step.timestamp);
    const offset = formatTimeOffset(step.timestamp, baseTs);
    if (step.category === 'navigation') {
      return `${i + 1}. \`[${localTime} · ${offset}]\` Navigated (${step.trigger}): \`${step.fromUrl}\` → \`${step.toUrl}\``;
    }
    if (step.actionType === 'input') {
      return `${i + 1}. \`[${localTime} · ${offset}]\` Input on \`${step.selector}\` (${step.valueLength ?? 0} chars, value redacted)`;
    }
    const label = step.label ? ` "${step.label}"` : '';
    return `${i + 1}. \`[${localTime} · ${offset}]\` ${step.actionType === 'submit' ? 'Submitted' : 'Clicked'} \`${step.selector}\`${label}`;
  });
}

function formatErrors(events: TimelineEvent[]): string[] {
  const runtimeErrors = events.filter((e): e is RuntimeErrorEvent => e.category === 'error');
  const consoleErrors = events.filter(
    (e): e is ConsoleEvent => e.category === 'console' && e.level === 'error',
  );

  if (runtimeErrors.length === 0 && consoleErrors.length === 0) {
    return ['_No runtime or console errors recorded._'];
  }

  const lines: string[] = [];
  for (const err of runtimeErrors) {
    lines.push(`### ${err.name}: ${err.message}`);
    lines.push(`- Source: \`${err.source}\``);
    if (err.filename) {
      lines.push(`- Location: \`${err.filename}:${err.lineno ?? 0}:${err.colno ?? 0}\``);
    }
    if (err.stack) {
      lines.push('```text');
      lines.push(err.stack.trim());
      lines.push('```');
    }
    lines.push('');
  }

  for (const c of consoleErrors) {
    lines.push(`- \`console.error\`: ${c.args.join(' ')}`);
  }

  return lines;
}

function formatFailedNetwork(events: TimelineEvent[]): string[] {
  const failed = events.filter((e): e is NetworkEvent => e.category === 'network' && e.isFailure);
  if (failed.length === 0) {
    return ['_No failed network requests recorded._'];
  }

  const lines: string[] = [];
  for (const req of failed) {
    const statusLabel = req.status === 0 ? 'NETWORK_ERROR' : `${req.status} ${req.statusText ?? ''}`.trim();
    lines.push(`### \`${req.method.toUpperCase()} ${req.url}\` — **${statusLabel}** (${Math.round(req.durationMs)}ms · \`${formatLocalTime(req.timestamp)}\`)`);
    if (req.error) {
      lines.push(`- Error: \`${req.error}\``);
    }
    if (req.graphqlErrors && req.graphqlErrors.length > 0) {
      lines.push(`- GraphQL Errors: ${req.graphqlErrors.map((e) => `\`${e}\``).join(', ')}`);
    }
    lines.push('');
    lines.push('**Clean cURL**');
    lines.push('```bash');
    lines.push(toCleanCurl(req));
    lines.push('```');
    if (req.responseBody) {
      lines.push('**Response Body (Masked)**');
      lines.push('```json');
      lines.push(req.responseBody);
      lines.push('```');
    }
    lines.push('');
  }
  return lines;
}

export function toMarkdownReport(capture: Capture): string {
  const baseTs = capture.events.length > 0 ? capture.events[0].timestamp : capture.capturedAt;
  const isoTime = new Date(capture.capturedAt).toISOString();
  const maskedHeaders = capture.redaction.maskedHeaders.length
    ? capture.redaction.maskedHeaders.join(', ')
    : 'none';
  const maskedKeys = capture.redaction.maskedKeys.length
    ? capture.redaction.maskedKeys.join(', ')
    : 'none';

  const aiSection: string[] = capture.aiTriage
    ? [
        '## AI Error Triage',
        `- **Scope:** \`${capture.aiTriage.scope}\` · **Confidence:** \`${capture.aiTriage.confidence}\` · **Model:** \`${capture.aiTriage.provider}/${capture.aiTriage.model}\``,
        `- **Root Cause:** ${capture.aiTriage.rootCause}`,
        '- **Suggested Fix:**',
        ...capture.aiTriage.suggestedFix.map((fix) => `  - ${fix}`),
        '',
      ]
    : [];

  return [
    `# Bug Report — TraceBox`,
    '',
    `- **Capture ID:** \`${capture.id}\``,
    `- **Trigger:** \`${capture.trigger}\``,
    `- **Captured At:** ${formatLocalDateTime(capture.capturedAt)} (\`${isoTime}\`)`,
    `- **Window:** ${(capture.windowMs / 1000).toFixed(0)}s rolling buffer`,
    `- **Summary:** ${capture.summary.totalEvents} events · ${capture.summary.errorCount} errors · ${capture.summary.failedRequestCount} failed requests · ${capture.summary.consoleErrorCount} console errors`,
    '',
    ...aiSection,
    '## Environment',
    '| Field | Value |',
    '| :--- | :--- |',
    `| URL | \`${capture.environment.url}\` |`,
    `| Page Title | ${capture.environment.title || '—'} |`,
    `| Viewport | ${capture.environment.viewport.width}×${capture.environment.viewport.height} (@${capture.environment.devicePixelRatio}x) |`,
    `| Language | ${capture.environment.language} |`,
    `| User-Agent | ${capture.environment.userAgent} |`,
    '',
    '## Steps to Reproduce',
    ...formatSteps(capture.events, baseTs),
    '',
    '## Errors & Console Errors',
    ...formatErrors(capture.events),
    '',
    '## Failed Network Requests',
    ...formatFailedNetwork(capture.events),
    '---',
    `> **Privacy & Redaction:** ${capture.redaction.totalMaskedItems} sensitive item(s) masked at ingestion (Headers: \`${maskedHeaders}\` · Keys/Patterns: \`${maskedKeys}\`).`,
    '',
  ].join('\n');
}
