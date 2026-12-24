import { ArrowLeft, Lock, ShieldCheck, Server, KeyRound } from 'lucide-react';
import type { Locale } from '../i18n/translations';

interface PrivacyPolicyPageProps {
  locale: Locale;
  onBack: () => void;
}

export function PrivacyPolicyPage({ locale, onBack }: PrivacyPolicyPageProps) {
  const isTh = locale === 'th';

  return (
    <main className="mx-auto max-w-4xl px-6 py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {isTh ? 'กลับหน้าหลัก' : 'Back to Home'}
      </button>

      <header className="mt-8 border-b border-zinc-800 pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
          <Lock className="h-3.5 w-3.5" />
          Privacy Policy
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {isTh
            ? 'นโยบายความเป็นส่วนตัว — AI Blackbox Debugger'
            : 'Privacy Policy — AI Blackbox Debugger'}
        </h1>
        <p className="mt-2 font-mono text-xs text-zinc-500">
          {isTh ? 'อัปเดตล่าสุด: 24 ธันวาคม 2026 · เวอร์ชัน 0.2.0' : 'Last updated: December 24, 2026 · Version 0.2.0'}
        </p>
      </header>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-zinc-300">
        <section className="rounded-xl border border-zinc-800 bg-[#0E0E12] p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            {isTh ? '1. หลักการทำงานแบบ Local-First' : '1. Local-First Architecture'}
          </h2>
          <p className="mt-2 text-zinc-400">
            {isTh
              ? 'AI Blackbox Debugger ไม่มีเซิร์ฟเวอร์กลางของผู้พัฒนา ไม่เก็บ Telemetry ไม่ฝัง Analytics และไม่ส่งหรือขายข้อมูลการใช้งานของคุณให้บุคคลที่สาม ข้อมูล Captures ทั้งหมดถูกเก็บไว้ชั่วคราวใน chrome.storage.session ภายในเบราว์เซอร์ของคุณเท่านั้น และจะถูกลบทิ้งเมื่อปิดเบราว์เซอร์'
              : 'AI Blackbox Debugger operates no developer-hosted backend servers, no telemetry, and no analytics. All captured debugging timelines stay inside your browser’s chrome.storage.session and are cleared when the browser closes.'}
          </p>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-[#0E0E12] p-6">
          <h2 className="text-base font-semibold text-white">
            {isTh ? '2. ขอบเขตการบันทึก (Opt-In Monitored Origins)' : '2. Opt-In Monitored Origins'}
          </h2>
          <p className="mt-2 text-zinc-400">
            {isTh
              ? 'โดยค่าเริ่มต้น Extension จะทำงานเฉพาะบน http://localhost/* และ http://127.0.0.1/* เท่านั้น เว็บไซต์อื่น (เช่น ธนาคาร อีเมล หรือเว็บทั่วไป) จะไม่มีการฉีดสคริปต์แม้แต่บรรทัดเดียว จนกว่าผู้ใช้จะกด "Enable on this site" และอนุญาตสิทธิ์ผ่านหน้าต่างของ Chrome ด้วยตัวเอง'
              : 'By default, the Flight Recorder runs only on http://localhost/* and http://127.0.0.1/*. Other websites receive zero injected code until you explicitly click "Enable on this site" and grant Chrome host permissions.'}
          </p>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-[#0E0E12] p-6">
          <h2 className="text-base font-semibold text-white">
            {isTh ? '3. การ Mask ข้อมูลลับตั้งแต่ต้นทาง (Mask-at-Ingestion)' : '3. Strict PII Mask-at-Ingestion'}
          </h2>
          <p className="mt-2 text-zinc-400">
            {isTh
              ? 'ก่อนที่เหตุการณ์ใดจะเข้าสู่ Rolling Buffer ระบบจะทำการ Redact ข้อมูลสำคัญโดยอัตโนมัติ ได้แก่:'
              : 'Before any Timeline Event enters the Rolling Buffer, sensitive data is automatically redacted:'}
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-zinc-400">
            <li>
              <strong className="text-zinc-200">Headers:</strong>{' '}
              <code>Authorization</code>, <code>Cookie</code>, <code>Set-Cookie</code>,{' '}
              <code>X-API-Key</code>, <code>X-Auth-Token</code>, <code>Proxy-Authorization</code>
            </li>
            <li>
              <strong className="text-zinc-200">Payload &amp; Query Keys:</strong>{' '}
              <code>password</code>, <code>token</code>, <code>secret</code>,{' '}
              <code>credit_card</code>, <code>cvv</code>, <code>otp</code>, <code>ssn</code>{' '}
              {isTh ? 'รวมถึงคีย์เพิ่มเติมที่คุณตั้งเอง' : 'plus any custom keys you define'}
            </li>
            <li>
              <strong className="text-zinc-200">Patterns &amp; Inputs:</strong>{' '}
              {isTh
                ? 'JWT / Bearer tokens ในข้อความ และไม่เก็บค่าที่พิมพ์จริงของช่อง input/textarea (เก็บเฉพาะ selector และความยาวตัวอักษร)'
                : 'JWT and Bearer token patterns in free text, and metadata-only capture for all form inputs (selector and value length only).'}
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-[#0E0E12] p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <KeyRound className="h-4 w-4 text-amber-400" />
            {isTh
              ? '4. ฟีเจอร์ AI Error Triage (BYOK — ทางเลือก)'
              : '4. Optional AI Error Triage (Bring Your Own Key)'}
          </h2>
          <p className="mt-2 text-zinc-400">
            {isTh
              ? 'เมื่อคุณตั้งค่า AI Provider (OpenAI, Gemini, Ollama หรือ Custom Endpoint) และกดปุ่ม "Analyze with AI" เท่านั้น ระบบจึงจะส่ง Masked Context (ที่ผ่านการ Mask PII แล้ว) จากเบราว์เซอร์ของคุณไปยัง Endpoint ที่คุณระบุโดยตรง API Key จะถูกเก็บไว้ใน chrome.storage.local และไม่ถูกส่งเข้า Content Script หรือหน้าเว็บเด็ดขาด'
              : 'Only when you configure an AI provider (OpenAI, Gemini, Ollama, or a custom endpoint) and explicitly click "Analyze with AI", the masked Capture summary is sent directly from your browser to that endpoint. API keys are stored solely in chrome.storage.local and are never exposed to web pages or content scripts.'}
          </p>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-[#0E0E12] p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Server className="h-4 w-4 text-sky-400" />
            {isTh ? '5. สิทธิ์ที่ขอใช้งาน (Chrome Permissions)' : '5. Chrome Permissions Used'}
          </h2>
          <ul className="mt-3 space-y-2 text-zinc-400">
            <li>
              <code className="text-zinc-200">sidePanel</code> —{' '}
              {isTh
                ? 'เปิดหน้าต่าง UI ของ Extension ข้างหน้าเว็บที่กำลังทดสอบ'
                : 'Displays the debugging UI alongside the active tab.'}
            </li>
            <li>
              <code className="text-zinc-200">activeTab</code> —{' '}
              {isTh
                ? 'อ่าน URL ของแท็บปัจจุบันเมื่อผู้ใช้เปิด Side Panel หรือกด Capture'
                : 'Reads the current tab URL when interacting with the Side Panel or capturing.'}
            </li>
            <li>
              <code className="text-zinc-200">scripting</code> —{' '}
              {isTh
                ? 'ลงทะเบียนสคริปต์บันทึกเหตุการณ์แบบ dynamic เฉพาะ Monitored Origins ที่ผู้ใช้อนุญาต'
                : 'Dynamically registers recorder scripts only on user-approved Monitored Origins.'}
            </li>
            <li>
              <code className="text-zinc-200">storage</code> —{' '}
              {isTh
                ? 'บันทึก Monitored Origins และค่า AI Settings (`local`) รวมถึง Captures ชั่วคราว (`session`)'
                : 'Stores Monitored Origins and AI settings (local) plus temporary Captures (session).'}
            </li>
          </ul>
        </section>

        <section className="border-t border-zinc-800 pt-6 text-xs text-zinc-500">
          {isTh
            ? 'คุณสามารถลบข้อมูลทั้งหมดได้ทุกเมื่อผ่านปุ่ม Clear ใน Side Panel หรือโดยการถอนการติดตั้ง Extension'
            : 'You can erase all stored data at any time via the Clear button in the Side Panel or by uninstalling the extension.'}
        </section>
      </div>
    </main>
  );
}
