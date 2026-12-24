export type Locale = 'th' | 'en';

export interface Translations {
  nav: {
    preview: string;
    capabilities: string;
    install: string;
    privacy: string;
    github: string;
  };
  hero: {
    title: string;
    titleAccent: string;
    subtitle: string;
    downloadCta: string;
    viewPreview: string;
    specHeading: string;
    specs: Array<{
      label: string;
      value: string;
    }>;
  };
  preview: {
    heading: string;
    subheading: string;
    sampleLabel: string;
    tabs: {
      timeline: string;
      ai: string;
      curl: string;
      markdown: string;
    };
    filters: {
      all: string;
      errors: string;
      network: string;
      actions: string;
    };
    copyCurl: string;
    copyMarkdown: string;
    copied: string;
    maskedNote: string;
    headersLabel: string;
    requestBodyLabel: string;
    responseBodyLabel: string;
    noiseNote: string;
    markdownNote: string;
    rootCauseLabel: string;
    suggestedFixLabel: string;
    confidenceSuffix: string;
  };
  capabilities: {
    heading: string;
    subheading: string;
    items: Array<{
      tag: string;
      title: string;
      description: string;
    }>;
  };
  install: {
    heading: string;
    subheading: string;
    copyUrl: string;
    copiedUrl: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
      code?: string;
      copyable?: boolean;
    }>;
  };
  privacy: {
    heading: string;
    subheading: string;
    readPolicy: string;
    pillars: Array<{
      title: string;
      description: string;
    }>;
  };
  footer: {
    tagline: string;
    privacyLink: string;
    githubLink: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  th: {
    nav: {
      preview: 'ตัวอย่างการใช้งาน',
      capabilities: 'ความสามารถ',
      install: 'วิธีติดตั้ง',
      privacy: 'ความปลอดภัย',
      github: 'GitHub',
    },
    hero: {
      title: 'กล่องดำบันทึกบั๊กย้อนหลัง 1\u201310\u00A0นาที',
      titleAccent: 'สำหรับเว็บแอปที่กำลังพัฒนา',
      subtitle:
        'TraceBox คือ Chrome Extension (Manifest V3) ที่เก็บ Console, Network และลำดับการคลิกย้อนหลังไว้ในหน่วยความจำของแท็บ (ปรับได้ 1 / 3 / 5 / 10\u00A0นาที) Redact ข้อมูลลับทันทีก่อนบันทึก แล้วส่งออกเป็น Clean cURL หรือ Markdown Report พร้อมใช้งาน',
      downloadCta: 'ดาวน์โหลด Extension (.zip)',
      viewPreview: 'ดูตัวอย่าง Side Panel',
      specHeading: 'ข้อมูลจำเพาะของบิลด์',
      specs: [
        { label: 'แพลตฟอร์ม', value: 'Chrome Manifest V3' },
        { label: 'ระยะเวลาย้อนหลัง', value: '1 / 3 / 5 / 10 นาที (ปรับได้)' },
        { label: 'เพดานต่อแท็บ', value: '500–2,500 events / 2–8 MB' },
        { label: 'โดเมนเริ่มต้น', value: 'localhost, 127.0.0.1' },
        { label: 'การ Mask ข้อมูล', value: 'Redact ก่อนเข้า Buffer' },
        { label: 'AI Triage (BYOK)', value: 'OpenAI, Gemini, Ollama' },
        { label: 'คีย์ลัด Capture', value: 'Cmd+Shift+B / Ctrl+Shift+B' },
      ],
    },
    preview: {
      heading: 'หน้าตาจริงของ Side Panel',
      subheading:
        'ตัวอย่างเหตุการณ์ที่ผ่านการ Mask แล้วเมื่อหน้า Checkout ยิง API ล้มเหลว (HTTP 500) ลองคลิกกรองเหตุการณ์ สลับดูแท็บ AI Triage, Clean cURL หรือกดคัดลอก Markdown Report ได้ทันที',
      sampleLabel: 'ข้อมูลตัวอย่าง (Masked)',
      tabs: {
        timeline: 'Timeline',
        ai: 'AI Triage',
        curl: 'Clean cURL',
        markdown: 'Markdown Report',
      },
      filters: {
        all: 'ทั้งหมด',
        errors: 'เฉพาะ Error',
        network: 'Network',
        actions: 'การคลิก',
      },
      copyCurl: 'คัดลอก Clean cURL',
      copyMarkdown: 'คัดลอก Markdown',
      copied: 'คัดลอกแล้ว',
      maskedNote: 'Mask ข้อมูลลับแล้ว 5 รายการตั้งแต่ต้นทาง',
      headersLabel: 'Headers (Masked)',
      requestBodyLabel: 'Request Body',
      responseBodyLabel: 'Response Body',
      noiseNote: 'ตัด header ของเบราว์เซอร์ออกแล้ว (sec-ch-ua, sec-fetch-*, user-agent)',
      markdownNote: 'พร้อมวางลง GitHub Issues หรือ Jira',
      rootCauseLabel: 'สาเหตุหลัก',
      suggestedFixLabel: 'แนวทางตรวจสอบและแก้ไข',
      confidenceSuffix: 'confidence',
    },
    capabilities: {
      heading: 'ทำไมต้องเก็บหลักฐานแบบกล่องดำ',
      subheading:
        'ลดปัญหาบั๊กที่ "กดซ้ำให้ดูไม่ได้" โดยไม่ทำให้เว็บช้าและไม่เผลอแปะ token จริงลงตั๋วงาน',
      items: [
        {
          tag: 'Buffer',
          title: 'ปรับระยะเวลาย้อนหลังได้ 1, 3, 5 หรือ 10 นาที',
          description:
            'เก็บ console logs, uncaught errors, fetch/XHR, metadata การคลิกและพิมพ์ รวมถึงการเปลี่ยนหน้าแบบ SPA ไว้ใน ISOLATED content script (เปลี่ยนค่าใน Settings ได้ทันทีไม่ต้องรีเฟรชแท็บ) พร้อมเพดานหน่วยความจำ 2–8 MB ต่อแท็บ และ AI Triage ยังคุมงบส่งเฉพาะ Errors และขั้นตอนล่าสุดไม่ให้เปลือง token',
        },
        {
          tag: 'Auto',
          title: 'จับ Error และ Auto-Snapshot กันข้อมูลหลุด',
          description:
            'ขึ้น Badge สีแดงทันทีเมื่อเจอ exception, สถานะ 4xx/5xx หรือ GraphQL errors พร้อมบันทึก snapshot ชั่วคราวลง session storage และ flush ก่อนหน้าเปลี่ยนผ่าน pagehide',
        },
        {
          tag: 'Redaction',
          title: 'Mask PII ตั้งแต่ต้นทาง (Mask-at-Ingestion)',
          description:
            'ปิดทับ Authorization, Cookie, Set-Cookie, X-API-Key, JSON keys และ query params ที่อ่อนไหว รวมถึง JWT/Bearer tokens และไม่เก็บค่าที่พิมพ์จริงในช่อง input ตั้งแต่ก่อนเข้า Rolling Buffer',
        },
        {
          tag: 'Export',
          title: 'Clean cURL และ Markdown ในคลิกเดียว',
          description:
            'แปลง request ที่พังเป็นคำสั่ง cURL สั้นๆ ที่ตัด browser noise headers ออกหมด พร้อมรายงาน Markdown ที่มี Environment, Steps to Reproduce, Errors และ cURL ครบชุด',
        },
        {
          tag: 'BYOK AI',
          title: 'วิเคราะห์ Root Cause ด้วย LLM ที่คุณเลือกเอง',
          description:
            'ส่งเฉพาะ Masked Context จาก Background Service Worker ตรงไปยัง OpenAI, Gemini, Ollama บนเครื่อง หรือ endpoint แบบ OpenAI-compatible โดยไม่เปิดเผย API key ให้หน้าเว็บ',
        },
        {
          tag: 'Scope',
          title: 'เปิดอัดเฉพาะโดเมนที่คุณอนุญาต',
          description:
            'ทำงานอัตโนมัติแค่ localhost และ 127.0.0.1 เท่านั้น เว็บอื่นจะไม่ถูกฉีดสคริปต์แม้แต่บรรทัดเดียว จนกว่าคุณจะกด "Enable on this site" เอง',
        },
      ],
    },
    install: {
      heading: 'วิธีติดตั้งบน Chrome',
      subheading:
        'ดาวน์โหลดไฟล์ .zip จากบิลด์ล่าสุดแล้วโหลดแบบ Unpacked ได้ทันทีในไม่กี่ขั้นตอน (และมีคู่มือพร้อมขึ้น Chrome Web Store ใน repo)',
      copyUrl: 'คัดลอก',
      copiedUrl: 'คัดลอกแล้ว',
      steps: [
        {
          number: '01',
          title: 'ดาวน์โหลดและแตกไฟล์ .zip',
          description:
            'กดปุ่มดาวน์โหลดด้านบนเพื่อรับไฟล์ tracebox-chrome.zip แล้วแตกไฟล์ไว้ในโฟลเดอร์ที่คุณจะไม่ลบทิ้ง',
          code: 'unzip tracebox-chrome.zip',
          copyable: true,
        },
        {
          number: '02',
          title: 'เปิด Developer Mode ในหน้า Extensions',
          description:
            'คัดลอกลิงก์ด้านล่างไปเปิดในแท็บใหม่ของ Chrome แล้วเปิดสวิตช์ Developer Mode มุมขวาบน',
          code: 'chrome://extensions',
          copyable: true,
        },
        {
          number: '03',
          title: 'กด Load unpacked และปักหมุดไอคอน',
          description:
            'เลือกโฟลเดอร์ที่แตกไฟล์ไว้ จากนั้นกด Pin ไอคอน TraceBox เพื่อเปิด Side Panel ข้างหน้าเว็บที่กำลังทดสอบ',
          code: 'Cmd+Shift+B / Ctrl+Shift+B',
          copyable: false,
        },
      ],
    },
    privacy: {
      heading: 'ข้อมูลของคุณอยู่ในเครื่องเป็นค่าเริ่มต้น',
      subheading:
        'TraceBox ไม่มีเซิร์ฟเวอร์กลาง ไม่ฝัง analytics และไม่เก็บ raw secrets ลงใน session storage',
      readPolicy: 'อ่านนโยบายความเป็นส่วนตัวฉบับเต็ม',
      pillars: [
        {
          title: 'Zero injection บนเว็บที่ไม่ได้อนุญาต',
          description:
            'ใช้ dynamic chrome.scripting.registerContentScripts (allFrames: false) เฉพาะ Monitored Origins เท่านั้น เว็บธนาคารและอีเมลจะไม่ถูกแตะต้อง',
        },
        {
          title: 'ไม่มี API key ใน Content Script',
          description:
            'คีย์สำหรับ AI Triage ถูกเก็บไว้ใน chrome.storage.local และถูกเรียกใช้เฉพาะจาก Background Service Worker เมื่อคุณกด Analyze เท่านั้น',
        },
        {
          title: 'ล้างได้ทันทีเมื่อปิดเบราว์เซอร์',
          description:
            'ข้อมูล Captures ถูกเก็บไว้ใน chrome.storage.session เท่านั้น และคุณสามารถกด Clear เพื่อล้างทั้ง buffer และ snapshot ของแท็บนั้นได้ตลอดเวลา',
        },
      ],
    },
    footer: {
      tagline: 'TraceBox (Manifest V3) สร้างด้วย WXT, React, TypeScript และ Tailwind CSS',
      privacyLink: 'นโยบายความเป็นส่วนตัว',
      githubLink: 'GitHub Repository',
    },
  },
  en: {
    nav: {
      preview: 'Workbench',
      capabilities: 'Capabilities',
      install: 'Install',
      privacy: 'Privacy',
      github: 'GitHub',
    },
    hero: {
      title: 'A 1\u201310\u00A0minute flight recorder',
      titleAccent: 'for debugging web apps',
      subtitle:
        'TraceBox is a Manifest V3 Chrome extension that keeps recent console logs, network calls, and user actions in tab memory (configurable 1 / 3 / 5 / 10\u00A0min). Secrets are redacted at ingestion before exporting clean cURL commands or Markdown bug reports.',
      downloadCta: 'Download Extension (.zip)',
      viewPreview: 'Open Side Panel preview',
      specHeading: 'Build specification',
      specs: [
        { label: 'Platform', value: 'Chrome Manifest V3' },
        { label: 'Recording window', value: '1 / 3 / 5 / 10 min (configurable)' },
        { label: 'Per-tab cap', value: '500–2,500 events / 2–8 MB' },
        { label: 'Default origins', value: 'localhost, 127.0.0.1' },
        { label: 'PII protection', value: 'Masked at ingestion' },
        { label: 'AI triage (BYOK)', value: 'OpenAI, Gemini, Ollama' },
        { label: 'Capture shortcut', value: 'Cmd+Shift+B / Ctrl+Shift+B' },
      ],
    },
    preview: {
      heading: 'Inside the Side Panel',
      subheading:
        'Inspect a masked checkout failure (HTTP 500). Filter events, review the AI Triage tab, switch to Clean cURL, or copy the ready-to-paste Markdown report.',
      sampleLabel: 'Sample capture (masked)',
      tabs: {
        timeline: 'Timeline',
        ai: 'AI Triage',
        curl: 'Clean cURL',
        markdown: 'Markdown Report',
      },
      filters: {
        all: 'All',
        errors: 'Errors',
        network: 'Network',
        actions: 'Actions',
      },
      copyCurl: 'Copy clean cURL',
      copyMarkdown: 'Copy Markdown',
      copied: 'Copied',
      maskedNote: '5 sensitive items masked at ingestion',
      headersLabel: 'Headers (masked)',
      requestBodyLabel: 'Request body',
      responseBodyLabel: 'Response body',
      noiseNote: 'Browser noise stripped (sec-ch-ua, sec-fetch-*, user-agent)',
      markdownNote: 'Ready to paste into GitHub Issues or Jira',
      rootCauseLabel: 'Root cause',
      suggestedFixLabel: 'Suggested next steps',
      confidenceSuffix: 'confidence',
    },
    capabilities: {
      heading: 'Built around real debugging failures',
      subheading:
        'Stop chasing bugs nobody can reproduce, and stop pasting live tokens into issue trackers.',
      items: [
        {
          tag: 'Buffer',
          title: 'Configurable 1, 3, 5, or 10 minute window',
          description:
            'Captures console logs, uncaught errors, fetch/XHR calls, metadata-only actions, and SPA route changes inside the ISOLATED content script (updates live in Settings without reloading tabs). Capped at 2–8 MB per tab while AI Triage stays token-bounded to recent errors and steps.',
        },
        {
          tag: 'Auto',
          title: 'Error detection and auto-snapshot',
          description:
            'Sets a tab badge on uncaught exceptions, 4xx/5xx responses, and GraphQL errors. Auto-freezes snapshots into session storage and flushes before navigation on pagehide.',
        },
        {
          tag: 'Redaction',
          title: 'Mask PII before buffering',
          description:
            'Redacts Authorization, Cookie, Set-Cookie, X-API-Key, sensitive JSON keys, query params, and JWT/Bearer strings. Form inputs store selector and length only, never the typed value.',
        },
        {
          tag: 'Export',
          title: 'Clean cURL and Markdown reports',
          description:
            'Converts failed requests into minimal shell-safe cURL commands and builds Markdown reports containing Environment, Steps to Reproduce, Errors, and cURL blocks.',
        },
        {
          tag: 'BYOK AI',
          title: 'Root-cause triage with your own model',
          description:
            'Sends masked context directly from the Background Service Worker to OpenAI, Gemini, local Ollama, or any OpenAI-compatible endpoint. API keys never enter content scripts.',
        },
        {
          tag: 'Scope',
          title: 'Opt-in origin monitoring',
          description:
            'Only localhost and 127.0.0.1 are monitored out of the box. Every other site receives zero injected code until you click "Enable on this site".',
        },
      ],
    },
    install: {
      heading: 'Install in Chrome',
      subheading:
        'Download the latest built .zip and load it unpacked directly. Store submission docs are included in the repository.',
      copyUrl: 'Copy',
      copiedUrl: 'Copied',
      steps: [
        {
          number: '01',
          title: 'Download and extract the zip',
          description:
            'Download tracebox-chrome.zip from above and extract it into a folder you plan to keep.',
          code: 'unzip tracebox-chrome.zip',
          copyable: true,
        },
        {
          number: '02',
          title: 'Turn on Developer Mode',
          description:
            'Open the Chrome Extensions page in a new tab and switch on Developer Mode in the top-right corner.',
          code: 'chrome://extensions',
          copyable: true,
        },
        {
          number: '03',
          title: 'Load unpacked and pin the icon',
          description:
            'Select the extracted folder and pin TraceBox to your toolbar to open the Side Panel beside your app.',
          code: 'Cmd+Shift+B / Ctrl+Shift+B',
          copyable: false,
        },
      ],
    },
    privacy: {
      heading: 'Local-first by default',
      subheading:
        'TraceBox runs no developer-hosted backend, no analytics, and stores zero raw secrets in session storage.',
      readPolicy: 'Read full Privacy Policy',
      pillars: [
        {
          title: 'Zero injection on unapproved sites',
          description:
            'Uses dynamic chrome.scripting.registerContentScripts (allFrames: false) strictly on Monitored Origins. Banking and email tabs remain untouched.',
        },
        {
          title: 'API keys isolated from web pages',
          description:
            'BYOK credentials remain in chrome.storage.local and are read only by the Background Service Worker when you explicitly click Analyze.',
        },
        {
          title: 'Cleared when the browser closes',
          description:
            'Captures live inside chrome.storage.session only. Use the Clear action anytime to wipe a tab buffer and saved snapshots.',
        },
      ],
    },
    footer: {
      tagline: 'TraceBox (Manifest V3) built with WXT, React, TypeScript, and Tailwind CSS',
      privacyLink: 'Privacy Policy',
      githubLink: 'GitHub Repository',
    },
  },
};
