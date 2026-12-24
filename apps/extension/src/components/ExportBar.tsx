import { Camera, Check, Download, FileText, Shield, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { buildCopyableAIPrompt } from '../core/ai/prompt';
import { toMarkdownReport } from '../core/exporters/markdown-exporter';
import type { Capture } from '../core/types/capture';

interface ExportBarProps {
  capture: Capture;
}

export function ExportBar({ capture }: ExportBarProps) {
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showScreenshot, setShowScreenshot] = useState(false);

  async function handleCopyMarkdown() {
    const md = toMarkdownReport(capture);
    await navigator.clipboard.writeText(md);
    setCopiedMd(true);
    window.setTimeout(() => setCopiedMd(false), 1800);
  }

  async function handleCopyPrompt() {
    const prompt = buildCopyableAIPrompt(capture);
    await navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 1800);
  }

  function handleDownloadMarkdown() {
    const md = toMarkdownReport(capture);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tracebox-${capture.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadScreenshot() {
    if (!capture.screenshotDataUrl) return;
    const a = document.createElement('a');
    a.href = capture.screenshotDataUrl;
    a.download = `tracebox-${capture.id}.jpg`;
    a.click();
  }

  return (
    <footer className="border-t border-zinc-800/80 bg-[#0C0C0F] px-3 py-2">
      {showScreenshot && capture.screenshotDataUrl && (
        <div className="mb-2 overflow-hidden rounded-md border border-zinc-800 bg-zinc-950 p-1.5">
          <img
            src={capture.screenshotDataUrl}
            alt="Captured tab screenshot"
            className="max-h-36 w-full rounded object-contain"
          />
          <button
            type="button"
            onClick={handleDownloadScreenshot}
            className="mt-1.5 inline-flex w-full items-center justify-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[10px] font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-200"
          >
            <Download className="h-3 w-3" />
            Download Screenshot (.jpg)
          </button>
        </div>
      )}

      <div className="mb-1.5 flex items-center justify-between text-[10px] text-zinc-500">
        <span className="inline-flex items-center gap-1 text-emerald-400/90">
          <Shield className="h-3 w-3" />
          {capture.redaction.totalMaskedItems} secret(s) masked at ingestion
        </span>
        <div className="flex items-center gap-2">
          {capture.screenshotDataUrl && (
            <button
              type="button"
              onClick={() => setShowScreenshot((v) => !v)}
              className={`inline-flex items-center gap-1 rounded px-1 py-px text-[10px] transition ${
                showScreenshot
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-sky-400/90 hover:bg-zinc-800 hover:text-sky-300'
              }`}
            >
              <Camera className="h-3 w-3" />
              {showScreenshot ? 'Hide' : 'Shot'}
            </button>
          )}
          <span className="font-mono">{capture.summary.totalEvents} events</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleCopyMarkdown()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-[11px] font-medium text-zinc-100 transition hover:border-amber-500/50 hover:text-amber-200"
        >
          {copiedMd ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <FileText className="h-3.5 w-3.5" />}
          {copiedMd ? 'Copied!' : 'Copy Markdown'}
        </button>

        <button
          type="button"
          onClick={() => void handleCopyPrompt()}
          title="Copy structured AI prompt for ChatGPT, Claude, or Cursor"
          className="inline-flex items-center justify-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-[11px] font-medium text-amber-200 transition hover:border-amber-500/50 hover:bg-amber-500/10"
        >
          {copiedPrompt ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {copiedPrompt ? 'Copied!' : 'AI Prompt'}
        </button>

        <button
          type="button"
          onClick={handleDownloadMarkdown}
          title="Download .md report"
          className="inline-flex items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-zinc-300 transition hover:border-zinc-500 hover:text-white"
        >
          <Download className="h-3.5 w-3.5" />
        </button>
      </div>
    </footer>
  );
}
