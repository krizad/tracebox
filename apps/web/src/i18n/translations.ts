export type Locale = 'th' | 'en';

export interface Translations {
  nav: {
    features: string;
    preview: string;
    install: string;
    privacy: string;
    download: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleAccent: string;
    subtitle: string;
    downloadCta: string;
    webStoreSoon: string;
    metaVersion: string;
    metaSize: string;
    viewPreview: string;
  };
  features: {
    heading: string;
    subheading: string;
    items: Array<{
      title: string;
      badge: string;
      description: string;
    }>;
  };
  preview: {
    heading: string;
    subheading: string;
    tabs: {
      timeline: string;
      curl: string;
      markdown: string;
      ai: string;
    };
    copyCurl: string;
    copyMarkdown: string;
    copied: string;
    maskedNote: string;
  };
  install: {
    heading: string;
    subheading: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
      hint: string;
    }>;
  };
  privacy: {
    heading: string;
    subheading: string;
    pillars: Array<{
      title: string;
      description: string;
    }>;
  };
  footer: {
    tagline: string;
    note: string;
    privacyLink: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  th: {
    nav: {
      features: 'ความสามารถ',
      preview: 'ลองเล่นตัวอย่าง',
      install: 'วิธีติดตั้ง',
      privacy: 'ความปลอดภัย',
      download: 'ดาวน์โหลด',
    },
    hero: {
      eyebrow: 'Manifest V3 Chrome Extension · Local-First',
      titleLine1: 'กล้องหน้ารถสำหรับ',
      titleAccent: 'Debug เว็บแอปของคุณ',
      subtitle:
        'แอบบันทึกเหตุการณ์ย้อนหลัง 60 วินาที (Console, Network, User Actions) Mask ข้อมูลลับอัตโนมัติตั้งแต่ต้นทาง แล้วส่งออกเป็น Clean cURL หรือ Markdown Report ครบชุดในคลิกเดียว',
      downloadCta: 'ดาวน์โหลด Extension (.zip)',
      webStoreSoon: 'Chrome Web Store (เร็วๆ นี้)',
      metaVersion: 'เวอร์ชัน',
      metaSize: 'ขนาดไฟล์',
      viewPreview: 'ดูตัวอย่าง Side Panel',
    },
    features: {
      heading: 'ครบเครื่องสำหรับ Developer และ QA',
      subheading: 'ออกแบบมาเพื่อลดเวลา "ทำซ้ำบั๊กไม่ได้" และตัดข้อมูลลับออกก่อนแชร์ Report เสมอ',
      items: [
        {
          badge: '60s Buffer',
          title: 'Rolling Flight Recorder',
          description:
            'เก็บ Console Logs, Uncaught Errors, Fetch/XHR, Click/Input metadata และ SPA route changes ย้อนหลัง 60 วินาทีในหน่วยความจำของ Tab โดยไม่กินทรัพยากร',
        },
        {
          badge: 'Auto',
          title: 'Auto-Detect & Auto-Snapshot',
          description:
            'ขึ้น Badge สีแดงทันทีเมื่อเกิด Error, 4xx/5xx หรือ GraphQL errors พร้อม Auto-Freeze หลักฐานลง Session Storage กันข้อมูลหลุดแม้กด Capture ช้าหรือเว็บ Redirect',
        },
        {
          badge: 'Strict PII',
          title: 'Mask-at-Ingestion',
          description:
            'Redact headers (Authorization, Cookie, X-API-Key), JSON keys, query params, JWT/Bearer และไม่เก็บค่าจริงของทุก input ก่อนเข้า Rolling Buffer',
        },
        {
          badge: 'cURL',
          title: 'Clean cURL Exporter',
          description:
            'แปลง Network Request ที่พังเป็นคำสั่ง cURL สะอาดๆ โดยตัด header ขยะของเบราว์เซอร์ (sec-ch-ua, sec-fetch-*, user-agent) ออกให้พร้อมรันทดสอบทันที',
        },
        {
          badge: '1-Click',
          title: 'Markdown Issue Report',
          description:
            'สร้าง Report ครบทั้ง Environment, Steps to Reproduce, Errors และ Failed Network Requests พร้อมแปะลง Jira หรือ GitHub Issue ได้ทันที',
        },
        {
          badge: 'BYOK AI',
          title: 'AI Error Triage',
          description:
            'ส่ง Masked Context เข้า OpenAI, Gemini หรือ Ollama/Local LLM เพื่อสรุป Root Cause, Scope (FE/BE) และแนวทางแก้ได้ทันที พร้อม Custom Redaction Keys',
        },
      ],
    },
    preview: {
      heading: 'ตัวอย่าง Side Panel แบบ Interactive',
      subheading: 'ลองกด Filter, คลิกดู Request ที่พัง (POST /api/v1/checkout) หรือสลับดู Clean cURL และ Markdown Report จริงด้านล่าง',
      tabs: {
        timeline: 'Timeline',
        curl: 'Clean cURL',
        markdown: 'Markdown Report',
        ai: 'AI Triage',
      },
      copyCurl: 'Copy Clean cURL',
      copyMarkdown: 'Copy Markdown',
      copied: 'คัดลอกแล้ว!',
      maskedNote: '5 รายการที่เป็นข้อมูลลับถูก Mask ตั้งแต่ต้นทาง',
    },
    install: {
      heading: 'ติดตั้งใช้งานใน 3 ขั้นตอน',
      subheading: 'ไม่ต้องรอผ่าน Store — โหลดไฟล์ .zip แล้วติดตั้งแบบ Unpacked บน Chrome ได้ทันที',
      steps: [
        {
          number: '01',
          title: 'ดาวน์โหลดและแตกไฟล์ .zip',
          description: 'กดปุ่มดาวน์โหลดด้านบนเพื่อรับไฟล์ ai-blackbox-debugger-chrome.zip จากนั้นแตกไฟล์ไว้ในโฟลเดอร์ถาวร',
          hint: 'unzip ai-blackbox-debugger-chrome.zip',
        },
        {
          number: '02',
          title: 'เปิด Developer Mode ใน Chrome',
          description: 'เปิดแท็บใหม่แล้วไปที่หน้าจัดการ Extensions จากนั้นเปิดสวิตช์ Developer Mode ที่มุมขวาบน',
          hint: 'chrome://extensions',
        },
        {
          number: '03',
          title: 'กด Load unpacked และปักหมุด',
          description: 'กดปุ่ม Load unpacked เลือกโฟลเดอร์ที่แตกไฟล์ไว้ แล้วกด Pin ไอคอนไว้ที่แถบ Toolbar เพื่อเปิด Side Panel ได้สะดวก',
          hint: 'Shortcut: ⌘⇧B / Ctrl+Shift+B',
        },
      ],
    },
    privacy: {
      heading: 'Privacy & Architecture Guarantees',
      subheading: 'ออกแบบตามหลัก Least-Privilege และ Local-First เพื่อความปลอดภัยของทีมและลูกค้า',
      pillars: [
        {
          title: 'Monitored Origins เท่านั้น',
          description:
            'เปิดอัดอัตโนมัติเฉพาะ localhost / 127.0.0.1 เว็บอื่นอย่างธนาคารหรืออีเมลจะไม่มีการฉีดสคริปต์แม้แต่บรรทัดเดียว จนกว่าคุณจะกด "Enable on this site"',
        },
        {
          title: 'ไม่มี Secret หลุดเข้า Memory',
          description:
            'Redaction Rules ทำงานทันทีก่อนเก็บลง Flight Recorder ทำให้ token, password และ cookie จริงไม่เคยถูกเก็บไว้ใน Session Storage, UI หรือไฟล์ Export',
        },
        {
          title: 'ข้อมูลไม่ออกนอกเครื่อง',
          description:
            'ใน Phase 1 ข้อมูลทั้งหมดอยู่แค่ในแท็บและ Session Storage ของเบราว์เซอร์คุณเอง ไม่มี telemetry หรือการส่ง log ขึ้นเซิร์ฟเวอร์ภายนอก',
        },
      ],
    },
    footer: {
      tagline: 'AI Blackbox Debugger — Passive Bug Flight Recorder for Chrome (Manifest V3)',
      note: 'Built with WXT, React, TypeScript & Tailwind CSS · v0.2.0',
      privacyLink: 'นโยบายความเป็นส่วนตัว (Privacy Policy)',
    },
  },
  en: {
    nav: {
      features: 'Features',
      preview: 'Live Preview',
      install: 'Install',
      privacy: 'Privacy',
      download: 'Download',
    },
    hero: {
      eyebrow: 'Manifest V3 Chrome Extension · Local-First',
      titleLine1: 'A Dashcam for',
      titleAccent: 'Debugging Your Web Apps',
      subtitle:
        'Silently record the last 60 seconds of console logs, network requests, and user actions. Sensitive data is masked at ingestion before exporting as clean cURL or a ready-to-paste Markdown report.',
      downloadCta: 'Download Extension (.zip)',
      webStoreSoon: 'Chrome Web Store (Coming Soon)',
      metaVersion: 'Version',
      metaSize: 'Size',
      viewPreview: 'Try Live Preview',
    },
    features: {
      heading: 'Built for Developers & QA',
      subheading: 'Eliminate "cannot reproduce" tickets without ever leaking secrets in bug reports.',
      items: [
        {
          badge: '60s Buffer',
          title: 'Rolling Flight Recorder',
          description:
            'Keeps console logs, uncaught errors, fetch/XHR calls, metadata-only user actions, and SPA route changes from the last 60 seconds inside tab memory.',
        },
        {
          badge: 'Auto',
          title: 'Auto-Detect & Auto-Snapshot',
          description:
            'Displays a badge instantly on uncaught errors, 4xx/5xx responses, or GraphQL errors—and auto-freezes evidence into session storage so redirects never wipe it.',
        },
        {
          badge: 'Strict PII',
          title: 'Mask-at-Ingestion',
          description:
            'Redacts Authorization, Cookie, X-API-Key headers, sensitive JSON keys, query params, JWT/Bearer tokens, and all form input values before buffering.',
        },
        {
          badge: 'cURL',
          title: 'Clean cURL Exporter',
          description:
            'Turns any failed request into a crisp cURL command by stripping browser noise headers like sec-ch-ua, sec-fetch-*, and accept-encoding.',
        },
        {
          badge: '1-Click',
          title: 'Markdown Issue Report',
          description:
            'Generates a complete Jira/GitHub-ready report containing Environment, Steps to Reproduce, Errors, and Failed Network Requests in one click.',
        },
        {
          badge: 'BYOK AI',
          title: 'AI Error Triage',
          description:
            'Send masked context straight to OpenAI, Gemini, or local Ollama to summarize root cause, scope (FE/BE), and suggested fixes with custom redaction keys.',
        },
      ],
    },
    preview: {
      heading: 'Interactive Side Panel Preview',
      subheading: 'Filter events, inspect the failing POST /api/v1/checkout call, or switch to Clean cURL and Markdown Report below.',
      tabs: {
        timeline: 'Timeline',
        curl: 'Clean cURL',
        markdown: 'Markdown Report',
        ai: 'AI Triage',
      },
      copyCurl: 'Copy Clean cURL',
      copyMarkdown: 'Copy Markdown',
      copied: 'Copied!',
      maskedNote: '5 sensitive item(s) masked at ingestion',
    },
    install: {
      heading: 'Install in 3 Steps',
      subheading: 'Skip the store wait — download the built .zip and load it unpacked in Chrome.',
      steps: [
        {
          number: '01',
          title: 'Download & Unzip',
          description: 'Grab ai-blackbox-debugger-chrome.zip from the button above and extract it to a permanent folder.',
          hint: 'unzip ai-blackbox-debugger-chrome.zip',
        },
        {
          number: '02',
          title: 'Enable Developer Mode',
          description: 'Open Chrome Extensions management page and toggle Developer Mode in the top-right corner.',
          hint: 'chrome://extensions',
        },
        {
          number: '03',
          title: 'Load Unpacked & Pin',
          description: 'Click Load unpacked, select the extracted folder, and pin the icon to your toolbar for instant Side Panel access.',
          hint: 'Shortcut: ⌘⇧B / Ctrl+Shift+B',
        },
      ],
    },
    privacy: {
      heading: 'Privacy & Architecture Guarantees',
      subheading: 'Engineered with least-privilege permissions and local-first storage by default.',
      pillars: [
        {
          title: 'Opt-In Monitored Origins',
          description:
            'Only localhost and 127.0.0.1 are monitored by default. Banking, email, and other sites receive zero injected scripts until you click "Enable on this site".',
        },
        {
          title: 'Zero Raw Secrets Buffered',
          description:
            'Redaction Rules execute before events enter the Flight Recorder. Real tokens, cookies, and passwords never touch session storage, the UI, or exports.',
        },
        {
          title: '100% Local in Phase 1',
          description:
            'All captured evidence stays inside your browser session storage. There is no telemetry and no external backend receiving your logs.',
        },
      ],
    },
    footer: {
      tagline: 'AI Blackbox Debugger — Passive Bug Flight Recorder for Chrome (Manifest V3)',
      note: 'Built with WXT, React, TypeScript & Tailwind CSS · v0.2.0',
      privacyLink: 'Privacy Policy',
    },
  },
};
