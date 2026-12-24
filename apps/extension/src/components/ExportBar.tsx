import { Check, Download, FileText, Shield } from 'lucide-react';
import { useState } from 'react';
import { toMarkdownReport } from '../core/exporters/markdown-exporter';
import type { Capture } from '../core/types/capture';

interface ExportBarProps {
  capture: Capture;
}

export function ExportBar({ capture }: ExportBarProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyMarkdown() {
    const md = toMarkdownReport(capture);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function handleDownloadMarkdown() {
    const md = toMarkdownReport(capture);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blackbox-${capture.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <footer className="border-t border-zinc-800/80 bg-[#0C0C0F] px-3 py-2">
      <div className="mb-1.5 flex items-center justify-between text-[10px] text-zinc-500">
        <span className="inline-flex items-center gap-1 text-emerald-400/90">
          <Shield className="h-3 w-3" />
          {capture.redaction.totalMaskedItems} secret(s) masked at ingestion
        </span>
        <span className="font-mono">{capture.summary.totalEvents} events</span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleCopyMarkdown()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-100 transition hover:border-amber-500/50 hover:text-amber-200"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <FileText className="h-3.5 w-3.5" />}
          {copied ? 'Markdown Copied!' : 'Copy Markdown Report'}
        </button>

        <button
          type="button"
          onClick={handleDownloadMarkdown}
          title="Download .md report"
          className="inline-flex items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-zinc-300 transition hover:border-zinc-500 hover:text-white"
        >
          <Download className="h-3.5 w-3.5" />
        </button>
      </div>
    </footer>
  );
}
