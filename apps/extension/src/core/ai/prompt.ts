import type { AIConfidence, AIProviderId, AIScope, AITriageResult } from '../types/ai';
import type { Capture } from '../types/capture';
import { buildTriageContext } from './context-builder';

export interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

const SYSTEM_PROMPT = `You are a senior debugging assistant embedded in a browser Flight Recorder extension.
Analyze the masked debugging Capture and respond ONLY with a valid JSON object matching this exact schema:
{
  "rootCause": "Concise 1-2 sentence explanation of what most likely broke and why.",
  "scope": "frontend" | "backend" | "network" | "unknown",
  "confidence": "high" | "medium" | "low",
  "suggestedFix": ["Actionable step 1", "Actionable step 2", "Actionable step 3"]
}
Rules:
- Never fabricate stack traces or endpoints not present in the Capture.
- Keep rootCause concise and factual.
- Provide 2 to 4 concrete suggestedFix items.
- Do not include markdown outside the JSON object.`;

export function buildTriageMessages(capture: Capture): ChatMessage[] {
  const context = buildTriageContext(capture);
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `Analyze this masked bug Capture:\n\n${context}` },
  ];
}

export function buildCopyableAIPrompt(capture: Capture): string {
  const context = buildTriageContext(capture);
  return [
    'You are a senior debugging assistant. Analyze this masked bug Capture recorded by TraceBox and respond in concise Markdown with:',
    '',
    '1. **Root Cause**: 1–2 sentences on what most likely broke and why.',
    '2. **Scope**: `frontend`, `backend`, `network`, or `unknown` (with brief reasoning).',
    '3. **Suggested Fix**: 2–4 concrete, actionable steps to reproduce, verify, and fix.',
    '',
    'Rules: Do not fabricate endpoints, payloads, or stack traces not present in the Capture below.',
    '',
    '---',
    '',
    context,
  ].join('\n');
}

const VALID_SCOPES = new Set<AIScope>(['frontend', 'backend', 'network', 'unknown']);
const VALID_CONFIDENCES = new Set<AIConfidence>(['high', 'medium', 'low']);

function extractJsonCandidate(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch) return fencedMatch[1].trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function parseTriageResponse(
  rawText: string,
  provider: AIProviderId,
  model: string,
): AITriageResult {
  const candidate = extractJsonCandidate(rawText);
  try {
    const parsed = JSON.parse(candidate) as Partial<{
      rootCause: unknown;
      scope: unknown;
      confidence: unknown;
      suggestedFix: unknown;
    }>;

    const rootCause =
      typeof parsed.rootCause === 'string' && parsed.rootCause.trim()
        ? parsed.rootCause.trim()
        : rawText.trim().slice(0, 400);

    const rawScope = typeof parsed.scope === 'string' ? parsed.scope.toLowerCase() : '';
    const scope: AIScope = VALID_SCOPES.has(rawScope as AIScope)
      ? (rawScope as AIScope)
      : 'unknown';

    const rawConfidence =
      typeof parsed.confidence === 'string' ? parsed.confidence.toLowerCase() : '';
    const confidence: AIConfidence = VALID_CONFIDENCES.has(rawConfidence as AIConfidence)
      ? (rawConfidence as AIConfidence)
      : 'medium';

    const suggestedFix = Array.isArray(parsed.suggestedFix)
      ? parsed.suggestedFix
          .map((item) => (typeof item === 'string' ? item.trim() : String(item)))
          .filter(Boolean)
          .slice(0, 5)
      : [];

    return {
      rootCause,
      scope,
      confidence,
      suggestedFix: suggestedFix.length > 0 ? suggestedFix : ['Review the failing network request and stack trace.'],
      provider,
      model,
      generatedAt: Date.now(),
    };
  } catch {
    return {
      rootCause: rawText.trim().slice(0, 500) || 'Unable to parse structured triage output.',
      scope: 'unknown',
      confidence: 'low',
      suggestedFix: ['Inspect the captured errors and failed requests manually.'],
      provider,
      model,
      generatedAt: Date.now(),
    };
  }
}
