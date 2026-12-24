# TraceBox

A privacy-first **Chrome Extension (Manifest V3)** that acts as a **Bug Flight Recorder** for developers and QA—paired with a bilingual (TH/EN) landing, docs, and download website.

It silently records the last **60 seconds** of debugging context on origins you approve, redacts sensitive data **at ingestion**, and exports **Clean cURL**, **Markdown bug reports**, and optional **BYOK AI Error Triage** (OpenAI, Gemini, Ollama, or any OpenAI-compatible endpoint).

---

## Features

| Feature | Description |
| :--- | :--- |
| **60s Rolling Flight Recorder** | Captures `console.*`, uncaught errors, unhandled rejections, `fetch`/`XHR`, metadata-only user actions, and SPA route changes per tab (`500 events` / `2 MB` cap). |
| **Auto-Detect & Auto-Snapshot** | Shows a per-tab red badge on uncaught errors, `4xx/5xx`, or GraphQL `errors` and auto-freezes evidence (debounced 3s, capped per tab) to survive hard reloads and redirects (`pagehide` flush). |
| **Strict PII Mask-at-Ingestion** | Redacts `Authorization`, `Cookie`, `Set-Cookie`, `X-API-Key`, sensitive JSON keys, query params, JWT/Bearer tokens, custom user-defined keys, and all form input values **before** events enter the buffer. |
| **Opt-In Monitored Origins** | Only monitors `localhost` / `127.0.0.1` by default via dynamic `chrome.scripting.registerContentScripts` (`allFrames: false`). Zero script injection on unapproved sites. |
| **AI Error Triage (BYOK)** | Optional root-cause analysis sending masked context directly from the Background Service Worker to OpenAI, Gemini, local Ollama, or a custom OpenAI-compatible endpoint. API keys stay in `chrome.storage.local` and never enter content scripts. |
| **Clean cURL & Markdown Export** | Strips browser noise headers (`sec-ch-*`, `sec-fetch-*`, `user-agent`, etc.) for clean cURL replay and generates Jira/GitHub-ready Markdown reports in one click. |
| **Landing & Download Web (`apps/web`)** | Bilingual TH/EN static site with an interactive Side Panel preview, 3-step install guide, `/privacy` policy page, and live `.zip` download wired directly to the extension build. |

---

## Monorepo Structure

```text
.
├── apps/
│   ├── extension/        # Chrome MV3 extension (WXT + React + TypeScript + Tailwind v4 + Vitest)
│   └── web/              # Landing, docs, /privacy & .zip download site (Vite + React + Tailwind v4)
├── docs/
│   ├── adr/              # Architecture Decision Records (0001–0005)
│   └── CHROME_WEB_STORE.md  # Store submission pack (permissions, copy, checklist)
├── scripts/
│   ├── generate-icons.mjs      # Zero-dependency PNG icon generator
│   └── sync-extension-zip.mjs  # Copies built .zip + manifest-meta.json into apps/web
├── .github/workflows/ci.yml    # GitHub Actions CI (test, typecheck, build)
├── CONTEXT.md                  # Canonical domain glossary
└── vercel.json                 # Zero-config Vercel monorepo deployment
```

---

## Quick Start

**Prerequisites:** Node.js `>= 22` and `pnpm@10`

```bash
pnpm install
pnpm test         # Run Vitest unit tests (RollingBuffer, PII Masker, cURL, Markdown, AI Triage)
pnpm typecheck    # TypeScript check across both apps
pnpm build        # Build & zip extension -> sync to apps/web/public/downloads -> build web
```

### Development

```bash
pnpm dev:extension   # WXT dev server for Chrome extension
pnpm dev:web         # Vite dev server for landing & download website
```

### Load the Extension Locally in Chrome

1. Run `pnpm build` (or `pnpm build:extension`).
2. Open `chrome://extensions` and toggle **Developer mode** ON.
3. Click **Load unpacked** and select `apps/extension/.output/chrome-mv3`.
4. Pin **TraceBox** and press `⌘⇧B` (`Ctrl+Shift+B`) to capture a bug anytime.

### Updating the Extension (Unpacked)

1. Download the new `tracebox-vX.Y.Z-chrome.zip` and extract it **overwriting your existing folder** (avoid removing and re-adding so your API key, Recording Window, and Monitored Origins stay intact).
2. Open `chrome://extensions` and click the **Reload** icon on the TraceBox card.
3. Refresh any open tabs (or click **Re-inject & Capture** inside the Side Panel).

---

## Releasing a New Version

1. Bump `"version"` in `apps/extension/package.json` (source of truth read by WXT and `scripts/sync-extension-zip.mjs`).
2. Update the fallback version strings in `apps/web/src/App.tsx` and `apps/web/src/components/PrivacyPolicyPage.tsx`.
3. Run:
   ```bash
   pnpm test && pnpm typecheck && pnpm build
   ```
   This builds the extension `.zip`, removes old zips from `apps/web/public/downloads/`, updates `manifest-meta.json`, and builds `apps/web`.
4. Commit and push to `main` (Vercel automatically deploys the updated site and `.zip` artifact).

---

## Deploying `apps/web` to Vercel

This repo is pre-configured with a root [vercel.json](./vercel.json):

1. Import the repository in Vercel with **Root Directory** set to `.` (default).
2. Vercel automatically runs:
   - **Install:** `pnpm install --frozen-lockfile`
   - **Build:** `pnpm build` (builds extension `.zip`, syncs it + `manifest-meta.json`, then builds `apps/web`)
   - **Output:** `apps/web/dist`
3. Your live site serves:
   - `/` — Product showcase, interactive Side Panel preview, install guide, and `.zip` download
   - `/privacy` — Bilingual Privacy Policy (ready for Chrome Web Store listing)
   - `/downloads/tracebox-chrome.zip` — Always matches the latest commit build

---

## Documentation

- [CONTEXT.md](./CONTEXT.md) — Canonical domain glossary
- [docs/adr/](./docs/adr/) — Architectural Decision Records
- [docs/CHROME_WEB_STORE.md](./docs/CHROME_WEB_STORE.md) — Chrome Web Store submission pack & checklist

---

## License

[MIT](./LICENSE)
