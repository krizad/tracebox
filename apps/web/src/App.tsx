import { useEffect, useState } from 'react';
import { InteractivePreview } from './components/InteractivePreview';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { TraceBoxLogo } from './components/TraceBoxLogo';
import { UsageSection } from './components/UsageSection';
import { TRANSLATIONS, type Locale } from './i18n/translations';

interface ZipMeta {
  version: string;
  filename: string;
  fileSizeBytes: number;
  builtAt: string;
}

const GITHUB_URL = 'https://github.com/krizad/tracebox';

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
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const syncRoute = () => setShowPrivacy(isPrivacyRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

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

  function navigateTo(path: '/' | '/privacy') {
    window.history.pushState({}, '', path);
    setShowPrivacy(path === '/privacy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleCopySnippet(value: string) {
    await navigator.clipboard.writeText(value);
    setCopiedCode(value);
    window.setTimeout(() => setCopiedCode(null), 1600);
  }

  const downloadFilename = meta?.filename ?? 'tracebox-v0.2.4-chrome.zip';
  const downloadHref = `/downloads/${downloadFilename}`;

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#141413]">
      {/* Solid editorial navbar */}
      <header className="sticky top-0 z-40 border-b border-[#DFDDD5] bg-[#F6F5F0]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="flex min-h-[40px] items-center gap-2.5 text-sm font-semibold tracking-tight text-[#141413]"
          >
            <TraceBoxLogo size={26} />
            <span>TraceBox</span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-[13px] font-medium text-[#57534E] md:flex"
          >
            <a
              href="/#preview"
              onClick={(e) => {
                if (showPrivacy) {
                  e.preventDefault();
                  navigateTo('/');
                }
              }}
              className="transition-colors hover:text-[#141413]"
            >
              {t.nav.preview}
            </a>
            <a
              href="/#capabilities"
              onClick={(e) => {
                if (showPrivacy) {
                  e.preventDefault();
                  navigateTo('/');
                }
              }}
              className="transition-colors hover:text-[#141413]"
            >
              {t.nav.capabilities}
            </a>
            <a
              href="/#install"
              onClick={(e) => {
                if (showPrivacy) {
                  e.preventDefault();
                  navigateTo('/');
                }
              }}
              className="transition-colors hover:text-[#141413]"
            >
              {t.nav.install}
            </a>
            <a
              href="/#usage"
              onClick={(e) => {
                if (showPrivacy) {
                  e.preventDefault();
                  navigateTo('/');
                }
              }}
              className="transition-colors hover:text-[#141413]"
            >
              {t.nav.usage}
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/privacy');
              }}
              className="transition-colors hover:text-[#141413]"
            >
              {t.nav.privacy}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden text-[13px] font-medium text-[#57534E] transition-colors hover:text-[#141413] sm:inline"
            >
              {t.nav.github}
            </a>

            <div
              role="group"
              aria-label="Language"
              className="flex items-center rounded border border-[#DFDDD5] bg-white p-0.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setLocale('th')}
                className={`min-h-[32px] rounded-[3px] px-2.5 transition-colors ${
                  locale === 'th'
                    ? 'bg-[#141413] text-white'
                    : 'text-[#57534E] hover:text-[#141413]'
                }`}
              >
                TH
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`min-h-[32px] rounded-[3px] px-2.5 transition-colors ${
                  locale === 'en'
                    ? 'bg-[#141413] text-white'
                    : 'text-[#57534E] hover:text-[#141413]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      {showPrivacy ? (
        <PrivacyPolicyPage locale={locale} onBack={() => navigateTo('/')} />
      ) : (
        <main>
          {/* Asymmetric split hero + Flight Recorder specification ledger */}
          <section className="border-b border-[#DFDDD5]">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-16 lg:grid-cols-12 lg:items-end lg:py-24">
              <div className="lg:col-span-7">
                <h1 className="text-[2rem] font-semibold tracking-tight text-[#141413] sm:text-5xl sm:leading-[1.22]">
                  {t.hero.title}
                  <span className="mt-1 block text-[#D9480F]">{t.hero.titleAccent}</span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-[1.78] text-[#57534E]">
                  {t.hero.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href={downloadHref}
                    download={downloadFilename}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#D9480F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B83A0A]"
                  >
                    {t.hero.downloadCta}
                  </a>

                  <a
                    href="#preview"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-[#141413]/20 bg-white px-5 py-2.5 text-sm font-medium text-[#141413] transition-colors hover:border-[#141413]"
                  >
                    {t.hero.viewPreview}
                  </a>
                </div>

                <p className="mt-4 font-mono text-xs text-[#57534E]">
                  v{meta?.version ?? '0.2.4'}
                  {meta?.fileSizeBytes ? ` · ${formatBytes(meta.fileSizeBytes)}` : ''} ·{' '}
                  {downloadFilename}
                </p>
              </div>

              <aside className="rounded-md border border-[#DFDDD5] bg-white p-6 lg:col-span-5">
                <h2 className="border-b border-[#DFDDD5] pb-3 text-xs font-semibold text-[#141413]">
                  {t.hero.specHeading}
                </h2>
                <dl className="divide-y divide-[#ECEAE2]">
                  {t.hero.specs.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-baseline justify-between gap-4 py-3 text-sm"
                    >
                      <dt className="text-[#57534E]">{item.label}</dt>
                      <dd className="text-right font-mono text-xs font-medium text-[#141413]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </aside>
            </div>
          </section>

          {/* Interactive dark Side Panel workbench */}
          <InteractivePreview t={t.preview} />

          {/* Sticky 2-column ruled capability index */}
          <section id="capabilities" className="border-y border-[#DFDDD5] bg-white">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-20 lg:grid-cols-12 lg:py-24">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-24">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#141413] sm:text-3xl">
                    {t.capabilities.heading}
                  </h2>
                  <p className="mt-3 text-[15px] leading-[1.75] text-[#57534E]">
                    {t.capabilities.subheading}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E5E3DC] lg:col-span-8">
                {t.capabilities.items.map((item) => (
                  <article
                    key={item.title}
                    className="grid grid-cols-1 gap-2 py-6 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-6"
                  >
                    <div className="sm:col-span-3">
                      <span className="font-mono text-xs font-medium text-[#D9480F]">
                        {item.tag}
                      </span>
                    </div>
                    <div className="sm:col-span-9">
                      <h3 className="text-base font-semibold text-[#141413]">{item.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.75] text-[#57534E]">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Install guide */}
          <section id="install" className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-[#141413] sm:text-3xl">
                {t.install.heading}
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.75] text-[#57534E]">
                {t.install.subheading}
              </p>
            </div>

            <div className="mt-10 divide-y divide-[#DFDDD5] border-y border-[#DFDDD5]">
              {t.install.steps.map((step) => {
                const resolvedDescription = step.description.replace(
                  'tracebox-chrome.zip',
                  downloadFilename,
                );
                const resolvedCode = step.code?.replace('tracebox-chrome.zip', downloadFilename);
                return (
                  <div
                    key={step.number}
                    className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-center md:gap-6"
                  >
                    <div className="font-mono text-sm font-semibold text-[#D9480F] md:col-span-1">
                      {step.number}
                    </div>
                    <div className="md:col-span-6">
                      <h3 className="text-base font-semibold text-[#141413]">{step.title}</h3>
                      <p className="mt-1 text-sm leading-[1.7] text-[#57534E]">
                        {resolvedDescription}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-md border border-[#DFDDD5] bg-white px-3.5 py-2.5 md:col-span-5">
                      <code className="truncate font-mono text-xs text-[#141413]">
                        {resolvedCode}
                      </code>
                      {resolvedCode && step.copyable !== false && (
                        <button
                          type="button"
                          onClick={() => void handleCopySnippet(resolvedCode)}
                          className="min-h-[32px] shrink-0 rounded border border-[#DFDDD5] px-2.5 py-1 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413]"
                        >
                          {copiedCode === resolvedCode ? t.install.copiedUrl : t.install.copyUrl}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-md border border-[#DFDDD5] bg-white p-6">
              <h3 className="text-base font-semibold text-[#141413]">
                {t.install.update.heading}
              </h3>
              <p className="mt-1.5 text-sm leading-[1.7] text-[#57534E]">
                {t.install.update.note}
              </p>
              <ol className="mt-4 grid grid-cols-1 gap-4 border-t border-[#ECEAE2] pt-4 md:grid-cols-3 md:gap-6">
                {t.install.update.steps.map((text, idx) => (
                  <li key={idx} className="flex gap-2.5 text-sm leading-[1.65] text-[#292524]">
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#D9480F]">
                      0{idx + 1}
                    </span>
                    <span>{text.replace('tracebox-chrome.zip', downloadFilename)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* How to use & team use cases */}
          <UsageSection t={t.usage} />

          {/* Dark ink privacy guarantee band */}
          <section id="privacy" className="bg-[#121316] text-[#F4F4F5]">
            <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
              <div className="flex flex-col justify-between gap-6 border-b border-[#272A32] pb-8 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {t.privacy.heading}
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.75] text-[#D4D4D8]">
                    {t.privacy.subheading}
                  </p>
                </div>

                <a
                  href="/privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('/privacy');
                  }}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md border border-[#3F4350] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#D9480F]"
                >
                  {t.privacy.readPolicy}
                </a>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
                {t.privacy.pillars.map((pillar) => (
                  <div key={pillar.title}>
                    <h3 className="text-base font-semibold text-white">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-[1.75] text-[#D4D4D8]">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Minimal footer */}
      <footer className="border-t border-[#DFDDD5] bg-[#F6F5F0]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-[#57534E] sm:flex-row sm:items-center">
          <p className="flex items-center gap-2.5">
            <TraceBoxLogo size={18} />
            <span>{t.footer.tagline}</span>
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/privacy');
              }}
              className="transition-colors hover:text-[#141413]"
            >
              {t.footer.privacyLink}
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[#141413]"
            >
              {t.footer.githubLink}
            </a>
            <span className="font-mono">v{meta?.version ?? '0.2.4'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
