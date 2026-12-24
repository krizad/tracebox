import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BellRing,
  Cpu,
  Download,
  FileCode2,
  FileText,
  Lock,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { InteractivePreview } from './components/InteractivePreview';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { TRANSLATIONS, type Locale } from './i18n/translations';

interface ZipMeta {
  version: string;
  filename: string;
  fileSizeBytes: number;
  builtAt: string;
}

const FEATURE_ICONS = [Activity, BellRing, ShieldCheck, Terminal, FileText, Cpu];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isPrivacyRoute(): boolean {
  return window.location.pathname === '/privacy' || window.location.hash === '#/privacy';
}

export function App() {
  const [locale, setLocale] = useState<Locale>('th');
  const [meta, setMeta] = useState<ZipMeta | null>(null);
  const [showPrivacy, setShowPrivacy] = useState<boolean>(() => isPrivacyRoute());
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    const syncRoute = () => setShowPrivacy(isPrivacyRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  function navigateTo(path: '/' | '/privacy') {
    window.history.pushState({}, '', path);
    setShowPrivacy(path === '/privacy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    fetch('/downloads/manifest-meta.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ZipMeta | null) => {
        if (data?.version) setMeta(data);
      })
      .catch(() => {
        // Fallback when running dev server before syncing zip
      });
  }, []);

  const downloadHref = meta
    ? `/downloads/${meta.filename}`
    : '/downloads/ai-blackbox-debugger-chrome.zip';

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090B]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">
              AI Blackbox Debugger
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-400 md:flex">
            <a href="#features" className="transition hover:text-white">
              {t.nav.features}
            </a>
            <a href="#preview" className="transition hover:text-white">
              {t.nav.preview}
            </a>
            <a href="#install" className="transition hover:text-white">
              {t.nav.install}
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/privacy');
              }}
              className="transition hover:text-white"
            >
              {t.nav.privacy}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center rounded-md border border-zinc-800 bg-zinc-950 p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setLocale('th')}
                className={`rounded px-2 py-1 transition ${
                  locale === 'th' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                TH
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`rounded px-2 py-1 transition ${
                  locale === 'en' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                EN
              </button>
            </div>

            <a
              href={downloadHref}
              download
              className="hidden items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              {t.nav.download}
            </a>
          </div>
        </div>
      </header>

      {showPrivacy ? (
        <PrivacyPolicyPage locale={locale} onBack={() => navigateTo('/')} />
      ) : (
        <>
          {/* Hero */}
      <section className="relative overflow-hidden border-b border-zinc-900">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.14),_transparent_62%)]"
        />
        <div className="relative mx-auto max-w-4xl px-6 py-20 text-center sm:py-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            {t.hero.eyebrow}
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl">
            {t.hero.titleLine1}
            <span className="mt-1 block bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              {t.hero.titleAccent}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={downloadHref}
              download
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 sm:w-auto"
            >
              <Download className="h-4 w-4" />
              {t.hero.downloadCta}
            </a>

            <button
              type="button"
              disabled
              className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-5 py-3 text-sm font-medium text-zinc-500 sm:w-auto"
            >
              {t.hero.webStoreSoon}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-500">
            <span className="font-mono">
              {t.hero.metaVersion}: <strong className="text-zinc-300">v{meta?.version ?? '0.2.0'}</strong>
            </span>
            {meta?.fileSizeBytes ? (
              <span className="font-mono">
                {t.hero.metaSize}: <strong className="text-zinc-300">{formatBytes(meta.fileSizeBytes)}</strong>
              </span>
            ) : null}
            <a
              href="#preview"
              className="inline-flex items-center gap-1 font-medium text-amber-400 hover:text-amber-300"
            >
              {t.hero.viewPreview}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t.features.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            {t.features.subheading}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((item, idx) => {
            const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
            return (
              <article
                key={item.title}
                className="rounded-xl border border-zinc-800/80 bg-[#0E0E12] p-5 transition hover:border-zinc-700"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-amber-400">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Side Panel Preview */}
      <InteractivePreview t={t.preview} />

      {/* 3-Step Install Guide */}
      <section id="install" className="border-y border-zinc-900 bg-[#0B0B0E]/70">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.install.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {t.install.subheading}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.install.steps.map((step) => (
              <div
                key={step.number}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 p-6"
              >
                <div>
                  <span className="font-mono text-2xl font-bold text-amber-400">{step.number}</span>
                  <h3 className="mt-3 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.description}</p>
                </div>
                <div className="mt-5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 font-mono text-xs text-zinc-300">
                  {step.hint}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy & Architecture */}
      <section id="privacy" className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.03] p-8 sm:p-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Lock className="h-3.5 w-3.5" />
              Security First
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t.privacy.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{t.privacy.subheading}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.privacy.pillars.map((pillar) => (
              <div key={pillar.title} className="border-t border-zinc-800 pt-4">
                <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{pillar.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/privacy');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 transition hover:text-emerald-300"
            >
              {t.footer.privacyLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
        </>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-900 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-zinc-200">
              <FileCode2 className="h-4 w-4 text-amber-400" />
              {t.footer.tagline}
            </p>
            <p className="mt-1 text-xs text-zinc-500">{t.footer.note}</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/privacy');
              }}
              className="transition hover:text-zinc-200"
            >
              {t.footer.privacyLink}
            </a>
            <span className="font-mono">v{meta?.version ?? '0.2.0'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
