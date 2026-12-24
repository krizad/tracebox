# Chrome Web Store Submission Pack — TraceBox (v0.2.0)

Copy-paste-ready metadata, permission justifications, and checklist for submitting `tracebox-chrome.zip` to the Chrome Web Store Developer Console.

---

## 1. Single Purpose Statement

> Passive bug flight recorder that captures the last 60 seconds of developer debugging context on user-approved origins, redacts sensitive values at ingestion, and exports clean cURL commands, Markdown bug reports, and optional BYOK AI root-cause triage.

---

## 2. Permission Justifications

| Permission | Justification (Paste into CWS Dashboard) |
| :--- | :--- |
| `sidePanel` | Displays the Flight Recorder timeline, network inspector, AI Triage card, and export controls alongside the active web page without obstructing the viewport. |
| `activeTab` | Reads the active tab's URL and ID when the user opens the Side Panel, enables monitoring on an origin, or triggers a manual bug Capture. |
| `tabs` | Reads the active tab's URL after switching tabs while the Side Panel remains open so TraceBox can show whether the current origin is monitored and display the **Enable on this site** button. |
| `scripting` | Dynamically registers the `MAIN` and `ISOLATED` recorder scripts solely on Monitored Origins approved by the user (`allFrames: false`). Non-approved sites receive zero injected code. |
| `storage` | Stores the user's Monitored Origins list and optional BYOK AI provider settings in `chrome.storage.local`, and stores temporary masked Captures for the current browser session in `chrome.storage.session`. |
| `host_permissions` (`http://localhost/*`, `http://127.0.0.1/*`) | Enables the Flight Recorder out of the box for local web development servers and local Ollama endpoints (`http://localhost:11434/v1`). |
| `optional_host_permissions` (`https://*/*`, `http://*/*`) | Requested only on explicit user gesture when a developer clicks **Enable on this site** for a staging/production origin or configures a remote BYOK AI endpoint URL. |

**Are you using remote code?** → **No.** All extension JavaScript and UI assets are bundled inside the `.zip` package.

---

## 3. Data Usage Disclosures

- **Locally processed / session-only:** Console logs, network metadata/truncated text bodies, uncaught errors, metadata-only DOM actions (no form input values), and SPA route changes on Monitored Origins. All sensitive headers, JSON keys, query params, JWTs, and Bearer tokens are masked **at ingestion** before storage.
- **No developer-operated servers or analytics:** We do not collect telemetry, sell data, or operate any backend receiving captured logs.
- **Optional BYOK AI Triage:** Only when the user explicitly configures an LLM endpoint (OpenAI, Gemini, Ollama, or custom) and clicks **Analyze with AI**, the masked Capture summary is sent directly from the user's browser to that user-chosen endpoint.
- **Privacy Policy URL:** Point to your deployed `apps/web` `/privacy` page (e.g. `https://<your-domain>/privacy`).

---

## 4. Store Listing Copy

### Short Description (≤ 132 chars)
- **EN:** `60s bug flight recorder for Chrome: auto-mask PII, clean cURL, Markdown bug reports, and BYOK AI error triage.`
- **TH:** `กล่องดำบันทึกบั๊กย้อนหลัง 60 วิ: Mask PII อัตโนมัติ แปลง Clean cURL สร้าง Markdown Report และวิเคราะห์ด้วย AI (BYOK)`

### Screenshot Shot-List (`1280×800` PNG)
1. **Live Flight Recorder + Auto-Detect Badge**: Split view showing a web app returning HTTP `500` alongside the Side Panel timeline and red badge count.
2. **Mask-at-Ingestion Network Inspector**: Detail view highlighting `authorization: Bearer <REDACTED>` and `x-api-key: <REDACTED>` plus the **Copy Clean cURL** button.
3. **AI Error Triage Report (BYOK)**: Side Panel displaying Root Cause, Scope (`backend`), Confidence (`high`), and actionable Suggested Fix items.
4. **Settings Drawer**: Provider presets (`OpenAI`, `Gemini`, `Ollama`, `Custom`) + Custom Redaction Keys + Test Connection.

---

## 5. Pre-Submission Checklist

- [ ] Register Chrome Web Store Developer account (\$5 one-time fee)
- [ ] Deploy `apps/web` and verify `https://<your-domain>/privacy` loads publicly
- [ ] Run `pnpm test && pnpm typecheck && pnpm build`
- [ ] Upload `apps/extension/.output/tracebox-chrome.zip` (v0.2.0)
- [ ] Upload `128×128` icon and 2–4 screenshots (`1280×800`)
- [ ] Paste Single Purpose, Permission Justifications, and Privacy Policy URL
- [ ] Verify Remote Code is set to **No**
- [ ] Start with **Unlisted** (team QA smoke test) or submit directly to **Public**
