import type { Locale } from '../i18n/translations';

interface PrivacyPolicyPageProps {
  locale: Locale;
  onBack: () => void;
}

export function PrivacyPolicyPage({ locale, onBack }: PrivacyPolicyPageProps) {
  const isTh = locale === 'th';

  return (
    <main className="mx-auto max-w-3xl px-6 py-14 lg:py-20">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[40px] rounded border border-[#DFDDD5] bg-white px-4 py-2 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413]"
      >
        {isTh ? 'กลับหน้าหลัก' : 'Back to home'}
      </button>

      <header className="mt-8 border-b border-[#DFDDD5] pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
          {isTh ? 'นโยบายความเป็นส่วนตัว: TraceBox' : 'Privacy Policy: TraceBox'}
        </h1>
        <p className="mt-2 font-mono text-xs text-[#57534E]">
          {isTh
            ? 'อัปเดตล่าสุด: 24 ธันวาคม 2026 · เวอร์ชัน 0.2.4'
            : 'Last updated: December 24, 2026 · Version 0.2.4'}
        </p>
      </header>

      <div className="divide-y divide-[#DFDDD5] text-[15px] leading-[1.75] text-[#292524]">
        <section className="py-7">
          <h2 className="text-lg font-semibold text-[#141413]">
            {isTh ? '1. หลักการทำงานแบบ Local-First' : '1. Local-first architecture'}
          </h2>
          <p className="mt-2 text-[#57534E]">
            {isTh
              ? 'TraceBox ไม่มีเซิร์ฟเวอร์กลางของผู้พัฒนา ไม่เก็บ telemetry ไม่ฝัง analytics และไม่ส่งหรือขายข้อมูลการใช้งานของคุณให้บุคคลที่สาม ข้อมูล Captures ทั้งหมดถูกเก็บไว้ชั่วคราวใน chrome.storage.session ภายในเบราว์เซอร์ของคุณเท่านั้น และจะถูกลบทิ้งเมื่อปิดเบราว์เซอร์'
              : 'TraceBox operates no developer-hosted backend servers, no telemetry, and no analytics. All captured debugging timelines stay inside chrome.storage.session in your browser and are cleared when the browser closes.'}
          </p>
        </section>

        <section className="py-7">
          <h2 className="text-lg font-semibold text-[#141413]">
            {isTh ? '2. ขอบเขตการบันทึก (Opt-In Monitored Origins)' : '2. Opt-in monitored origins'}
          </h2>
          <p className="mt-2 text-[#57534E]">
            {isTh
              ? 'โดยค่าเริ่มต้น Extension จะทำงานเฉพาะบน http://localhost/* และ http://127.0.0.1/* เท่านั้น เว็บไซต์อื่น (เช่น ธนาคาร อีเมล หรือเว็บทั่วไป) จะไม่มีการฉีดสคริปต์แม้แต่บรรทัดเดียว จนกว่าผู้ใช้จะกด "Enable on this site" และอนุญาตสิทธิ์ผ่านหน้าต่างของ Chrome ด้วยตัวเอง'
              : 'By default, the Flight Recorder runs only on http://localhost/* and http://127.0.0.1/*. Other websites receive zero injected code until you explicitly click "Enable on this site" and grant Chrome host permissions.'}
          </p>
        </section>

        <section className="py-7">
          <h2 className="text-lg font-semibold text-[#141413]">
            {isTh ? '3. การ Mask ข้อมูลลับตั้งแต่ต้นทาง' : '3. Strict PII mask-at-ingestion'}
          </h2>
          <p className="mt-2 text-[#57534E]">
            {isTh
              ? 'ก่อนที่เหตุการณ์ใดจะเข้าสู่ Rolling Buffer ระบบจะทำการ Redact ข้อมูลสำคัญโดยอัตโนมัติ ได้แก่:'
              : 'Before any Timeline Event enters the Rolling Buffer, sensitive data is automatically redacted:'}
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[#57534E]">
            <li>
              <strong className="text-[#141413]">Headers:</strong>{' '}
              <code className="font-mono text-xs text-[#141413]">Authorization</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">Cookie</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">Set-Cookie</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">X-API-Key</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">X-Auth-Token</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">Proxy-Authorization</code>
            </li>
            <li>
              <strong className="text-[#141413]">Payload &amp; Query Keys:</strong>{' '}
              <code className="font-mono text-xs text-[#141413]">password</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">token</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">secret</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">credit_card</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">cvv</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">otp</code>,{' '}
              <code className="font-mono text-xs text-[#141413]">ssn</code>{' '}
              {isTh ? 'รวมถึงคีย์เพิ่มเติมที่คุณตั้งเอง' : 'plus any custom keys you define'}
            </li>
            <li>
              <strong className="text-[#141413]">Patterns &amp; Inputs:</strong>{' '}
              {isTh
                ? 'JWT / Bearer tokens และ API key prefixes (sk-, ghp_, AIza, AKIA) ในข้อความโดยอัตโนมัติ พร้อมตัวเลือกเปิด Mask อีเมลและเลขบัตรเครดิตที่ผ่าน Luhn check และไม่เก็บค่าที่พิมพ์จริงของช่อง input/textarea (เก็บเฉพาะ selector และความยาวตัวอักษร)'
                : 'JWT, Bearer tokens, and common API key prefixes (sk-, ghp_, AIza, AKIA) by default, an opt-in toggle for email addresses and Luhn-valid credit card numbers, and metadata-only capture for all form inputs (selector and value length only).'}
            </li>
          </ul>
        </section>

        <section className="py-7">
          <h2 className="text-lg font-semibold text-[#141413]">
            {isTh ? '4. ฟีเจอร์ AI Error Triage (BYOK)' : '4. Optional AI error triage (BYOK)'}
          </h2>
          <p className="mt-2 text-[#57534E]">
            {isTh
              ? 'เมื่อคุณตั้งค่า AI Provider (OpenAI, Gemini, Ollama หรือ Custom Endpoint) และกดปุ่ม "Analyze with AI" เท่านั้น ระบบจึงจะส่ง Masked Context จากเบราว์เซอร์ของคุณไปยัง Endpoint ที่คุณระบุโดยตรง API Key จะถูกเก็บไว้ใน chrome.storage.local และไม่ถูกส่งเข้า Content Script หรือหน้าเว็บเด็ดขาด'
              : 'Only when you configure an AI provider (OpenAI, Gemini, Ollama, or a custom endpoint) and explicitly click "Analyze with AI", the masked Capture summary is sent directly from your browser to that endpoint. API keys are stored solely in chrome.storage.local and are never exposed to web pages or content scripts.'}
          </p>
        </section>

        <section className="py-7">
          <h2 className="text-lg font-semibold text-[#141413]">
            {isTh ? '5. สิทธิ์ที่ขอใช้งาน (Chrome Permissions)' : '5. Chrome permissions used'}
          </h2>
          <ul className="mt-3 space-y-2 text-[#57534E]">
            <li>
              <code className="font-mono text-xs font-medium text-[#141413]">sidePanel</code>:{' '}
              {isTh
                ? 'เปิดหน้าต่าง UI ของ Extension ข้างหน้าเว็บที่กำลังทดสอบ'
                : 'Displays the debugging UI alongside the active tab.'}
            </li>
            <li>
              <code className="font-mono text-xs font-medium text-[#141413]">activeTab</code>:{' '}
              {isTh
                ? 'อ่าน URL ของแท็บปัจจุบันเมื่อผู้ใช้เปิด Side Panel หรือกด Capture และเก็บภาพหน้าจอชั่วคราว (captureVisibleTab) เฉพาะตอนกด Manual/Shortcut Capture เมื่อเปิดใช้งานใน Settings โดยเก็บไว้ใน chrome.storage.session เท่านั้น'
                : 'Reads the current tab URL when interacting with the Side Panel or capturing, and captures a visible-tab screenshot (captureVisibleTab) strictly on explicit manual/shortcut captures when enabled in Settings, stored only in chrome.storage.session.'}
            </li>
            <li>
              <code className="font-mono text-xs font-medium text-[#141413]">tabs</code>:{' '}
              {isTh
                ? 'อ่าน URL ของแท็บเมื่อผู้ใช้สลับแท็บขณะที่ Side Panel เปิดอยู่ เพื่อแสดงสถานะและปุ่ม Enable on this site ให้ถูกต้อง'
                : 'Reads the active tab URL when switching tabs while the Side Panel stays open so origin status and Enable on this site render accurately.'}
            </li>
            <li>
              <code className="font-mono text-xs font-medium text-[#141413]">scripting</code>:{' '}
              {isTh
                ? 'ลงทะเบียนสคริปต์บันทึกเหตุการณ์แบบ dynamic เฉพาะ Monitored Origins ที่ผู้ใช้อนุญาต'
                : 'Dynamically registers recorder scripts only on user-approved Monitored Origins.'}
            </li>
            <li>
              <code className="font-mono text-xs font-medium text-[#141413]">storage</code>:{' '}
              {isTh
                ? 'บันทึก Monitored Origins และค่า AI Settings (local) รวมถึง Captures ชั่วคราว (session)'
                : 'Stores Monitored Origins and AI settings (local) plus temporary Captures (session).'}
            </li>
          </ul>
        </section>

        <section className="py-7 text-xs text-[#57534E]">
          {isTh
            ? 'คุณสามารถลบข้อมูลราย Capture ได้จากแถบ Capture ด้านบน ล้างข้อมูลทั้งหมดในแท็บผ่านปุ่ม Clear ถอนสิทธิ์ Monitored Origins ใน Settings หรือถอนการติดตั้ง Extension ได้ทุกเมื่อ'
            : 'You can delete individual captures from the Capture bar, erase all data for a tab via the Clear button, revoke Monitored Origins anytime in Settings, or uninstall the extension.'}
        </section>
      </div>
    </main>
  );
}
