export type Locale = 'th' | 'en';

export interface Translations {
  nav: {
    preview: string;
    capabilities: string;
    install: string;
    usage: string;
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
    copyAiPrompt: string;
    copied: string;
    searchPlaceholder: string;
    stackTraceLabel: string;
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
    update: {
      heading: string;
      note: string;
      steps: string[];
    };
  };
  usage: {
    heading: string;
    subheading: string;
    workflowHeading: string;
    steps: Array<{
      number: string;
      title: string;
      detail: string;
    }>;
    useCasesHeading: string;
    scenarioLabel: string;
    resultLabel: string;
    cases: Array<{
      tag: string;
      title: string;
      scenario: string;
      result: string;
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
      usage: 'วิธีใช้จริง',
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
        { label: 'AI Triage (BYOK)', value: 'OpenAI, Gemini, Ollama / Copy AI Prompt' },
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
      copyAiPrompt: 'คัดลอก AI Prompt',
      copied: 'คัดลอกแล้ว',
      searchPlaceholder: 'ค้นหา URL, status, error, selector...',
      stackTraceLabel: 'Stack Trace',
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
          title: 'ปรับระยะเวลาย้อนหลังได้ 1, 3, 5 หรือ 10 นาที พร้อมค้นหาสด',
          description:
            'เก็บ console logs, uncaught errors, fetch/XHR (รวม Request object), metadata การคลิกและพิมพ์ รวมถึงการเปลี่ยนหน้าแบบ SPA ไว้ใน ISOLATED content script (เปลี่ยนค่าใน Settings ได้ทันทีไม่ต้องรีเฟรชแท็บ) พร้อมช่องค้นหาใน Timeline และคลิกดูรายละเอียด/Stack Trace ได้ครบทุกประเภท event',
        },
        {
          tag: 'Auto',
          title: 'จับ Error และ Auto-Snapshot กันข้อมูลหลุด',
          description:
            'ขึ้น Badge สีแดงทันทีเมื่อเจอ exception, สถานะ 4xx/5xx หรือ GraphQL errors พร้อมบันทึก snapshot ชั่วคราวลง session storage, ลบราย Capture ได้ และ flush ก่อนหน้าเปลี่ยนผ่าน pagehide',
        },
        {
          tag: 'Redaction',
          title: 'Mask PII ตั้งแต่ต้นทาง (Mask-at-Ingestion)',
          description:
            'ปิดทับ Authorization, Cookie, Set-Cookie, X-API-Key, JSON keys และ query params ที่อ่อนไหว รวมถึง JWT, Bearer และ API key prefixes (sk-, ghp_, AIza, AKIA) อัตโนมัติ พร้อมตัวเลือกเปิด Mask อีเมลและเลขบัตรเครดิต (Luhn check) และไม่เก็บค่าที่พิมพ์จริงในช่อง input',
        },
        {
          tag: 'Export',
          title: 'Clean cURL, Markdown, AI Prompt และ Screenshot',
          description:
            'แปลง request ที่พังเป็นคำสั่ง cURL สั้นๆ ที่ตัด browser noise headers ออกหมด พร้อมรายงาน Markdown, ปุ่ม Copy AI Prompt ที่นำไปวางใน ChatGPT/Claude/Cursor ได้โดยไม่ต้องตั้งค่า API key และตัวเลือกแนบ Screenshot ของแท็บตอนกด Capture เอง',
        },
        {
          tag: 'BYOK AI',
          title: 'วิเคราะห์ Root Cause ด้วย LLM ที่คุณเลือกเอง',
          description:
            'ส่งเฉพาะ Masked Context จาก Background Service Worker ตรงไปยัง OpenAI, Gemini, Ollama บนเครื่อง หรือ endpoint แบบ OpenAI-compatible (มี request timeout กันค้าง) โดยไม่เปิดเผย API key ให้หน้าเว็บ',
        },
        {
          tag: 'Scope',
          title: 'เปิดอัดเฉพาะโดเมนที่คุณอนุญาต',
          description:
            'ทำงานอัตโนมัติแค่ localhost และ 127.0.0.1 เท่านั้น เว็บอื่นจะไม่ถูกฉีดสคริปต์จนกว่าคุณจะกด "Enable on this site" เอง พร้อมหยุดบันทึกทันทีเมื่อกดปิด และจัดการหรือถอนสิทธิ์ Monitored Origins ได้จากหน้า Settings',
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
      update: {
        heading: 'วิธีอัปเดตเวอร์ชันใหม่ (ไม่ให้ค่าตั้งค่าหาย)',
        note: 'แนะนำให้แตกไฟล์ทับโฟลเดอร์เดิมแล้วกด Reload แทนการ Remove เพื่อเก็บ API Key, Recording Window และ Monitored Origins เดิมไว้ครบ',
        steps: [
          'ดาวน์โหลดไฟล์ tracebox-chrome.zip เวอร์ชันใหม่ แล้วแตกไฟล์ทับโฟลเดอร์เดิมที่เคยใช้โหลดใน Chrome',
          'เปิด chrome://extensions แล้วกดปุ่ม Reload (ลูกศรวน) บนการ์ด TraceBox',
          'รีเฟรชแท็บเว็บที่เปิดค้างอยู่ (หรือกด Re-inject & Capture ใน Side Panel)',
        ],
      },
    },
    usage: {
      heading: 'วิธีใช้งานประจำวันในทีม และตัวอย่าง Use Cases',
      subheading:
        'ติดตั้งเสร็จแล้วใช้งานได้ทันทีโดยไม่ต้องเปิด DevTools ทิ้งไว้ ดูขั้นตอนทำงานและสถานการณ์จริงที่ทีม Dev และ QA ใช้บ่อย',
      workflowHeading: 'ขั้นตอนใช้งาน 4 จังหวะ',
      steps: [
        {
          number: '01',
          title: 'เปิดใช้งานบนเว็บที่กำลังทดสอบ',
          detail:
            'localhost และ 127.0.0.1 เปิดอัดอัตโนมัติทันที สำหรับเว็บ staging หรือ dev ให้เปิด Side Panel แล้วกด "Enable on this site" หนึ่งครั้ง',
        },
        {
          number: '02',
          title: 'ตั้งค่า Recording Window, Privacy และ Monitored Origins',
          detail:
            'กดไอคอนฟันเฟืองมุมขวาบน เลือกเวลาย้อนหลัง (1m / 3m / 5m / 10m), ตั้งค่าแนบ Screenshot ตอน Capture, เปิดตัวเลือก Mask อีเมล/บัตรเครดิต, เพิ่ม Custom Redaction Keys, จัดการถอนสิทธิ์ Monitored Origins และตั้งค่า AI Provider (OpenAI, Gemini หรือ Ollama)',
        },
        {
          number: '03',
          title: 'ดึงหลักฐานเมื่อเจอปัญหา',
          detail:
            'หากเกิด Error, HTTP 4xx/5xx หรือ GraphQL errors ระบบขึ้น Badge สีแดงและ Auto-Snapshot ให้เอง ส่วนบั๊ก UI ที่ไม่มี error ให้กด "Capture Bug" หรือ Cmd+Shift+B / Ctrl+Shift+B',
        },
        {
          number: '04',
          title: 'ค้นหา ตรวจสอบ และส่งต่อให้ทีม',
          detail:
            'ค้นหา event ใน Timeline คลิกดูรายละเอียดครบทุกประเภท (รวม Stack Trace ของ error และ Clean cURL), กด Analyze with AI หรือ Copy AI Prompt (ใช้ได้โดยไม่ต้องใส่ API key) แล้วคัดลอก Markdown Report พร้อมดาวน์โหลด Screenshot (.jpg) ไปแปะใน Jira / GitHub Issue',
        },
      ],
      useCasesHeading: 'ตัวอย่าง Use Cases ที่ใช้บ่อย',
      scenarioLabel: 'สถานการณ์',
      resultLabel: 'ผลลัพธ์จาก TraceBox',
      cases: [
        {
          tag: 'QA · Staging',
          title: 'บั๊กโผล่เป็นครั้งคราวบน Staging ทำซ้ำให้ Dev ดูไม่ได้',
          scenario:
            'QA กดทดสอบหลายขั้นตอนแล้วเจอหน้าค้างหรือ API ตอบ 500 ครั้งเดียว พอกลับมากดซ้ำก็ปกติ ทำให้เปิดตั๋วได้แค่ภาพแคปหน้าจอ',
          result:
            'Auto-Snapshot เก็บทั้งลำดับการคลิก, payload และ error ไว้ตั้งแต่ตอนพัง กด Copy Markdown Report แปะลง Jira ได้ทันทีโดยไม่มี token หรือ password จริงหลุดออกไป',
        },
        {
          tag: 'FE / BE Triage',
          title: 'เถียงกันไม่จบว่าเป็นบั๊ก Frontend หรือ Backend',
          scenario:
            'หน้าเว็บแสดงข้อมูลผิดจาก GraphQL ที่ตอบ HTTP 200 แต่มี errors array ซ่อนอยู่ใน body หรือ API ตอบ 400/500 แบบไม่มีข้อความชัด',
          result:
            'TraceBox ตรวจจับ GraphQL errors ให้อัตโนมัติ พร้อมปุ่ม Copy Clean cURL ที่ตัด header ขยะของเบราว์เซอร์ออกแล้ว ให้ทีม Backend รันซ้ำได้ทันที และให้ AI Triage ช่วยชี้ scope',
        },
        {
          tag: 'Auth · Redirect',
          title: 'API พังแล้วเว็บเด้ง Redirect กลับหน้า /login ทันที',
          scenario:
            'เมื่อเกิด 401 หรือ session หมดอายุ แอปสั่ง hard redirect จน log ใน DevTools ถูกล้างเกลี้ยง ไม่เห็นว่า request ไหนพังก่อนหน้า',
          result:
            'ระบบ flush เหตุการณ์ล่าสุดลง session storage ตอน pagehide ก่อนหน้าเปลี่ยน ทำให้เปิด Side Panel ดูเหตุการณ์ก่อนโดนเด้งย้อนหลังได้ครบ',
        },
        {
          tag: 'UI · Logic',
          title: 'ยอดเงินหรือสถานะผิด แต่ไม่มี error เด้งเลย',
          scenario:
            'คำนวณส่วนลดผิดหรือปุ่มกดแล้วไม่ส่งข้อมูล ไม่มีทั้ง console.error และ HTTP error ทำให้ระบบจับอัตโนมัติทั่วไปไม่ทำงาน',
          result:
            'ตั้ง Recording Window เป็น 3m หรือ 5m แล้วกด Cmd+Shift+B / Ctrl+Shift+B เพื่อ freeze ลำดับการคลิก, เส้นทางหน้า และ response ของ request ทั้งหมดย้อนหลังได้ทันที',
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
      usage: 'How to use',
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
        { label: 'AI triage (BYOK)', value: 'OpenAI, Gemini, Ollama / Copy AI Prompt' },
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
      copyAiPrompt: 'Copy AI Prompt',
      copied: 'Copied',
      searchPlaceholder: 'Search URL, status, error, selector...',
      stackTraceLabel: 'Stack Trace',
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
          title: 'Configurable 1–10 min window with live search',
          description:
            'Captures console logs, uncaught errors, fetch/XHR calls (including Request object bodies), metadata-only actions, and SPA route changes inside the ISOLATED content script (updates live in Settings without reloading tabs). Search the timeline instantly and inspect full details or stack traces for every event type.',
        },
        {
          tag: 'Auto',
          title: 'Error detection and auto-snapshot',
          description:
            'Sets a tab badge on uncaught exceptions, 4xx/5xx responses, and GraphQL errors. Auto-freezes snapshots into session storage, lets you delete individual captures, and flushes before navigation on pagehide.',
        },
        {
          tag: 'Redaction',
          title: 'Mask PII before buffering',
          description:
            'Redacts Authorization, Cookie, Set-Cookie, X-API-Key, sensitive JSON keys, query params, JWT/Bearer strings, and common API key prefixes (sk-, ghp_, AIza, AKIA) by default. Optional toggle masks emails and Luhn-valid credit cards, and form inputs store selector and length only.',
        },
        {
          tag: 'Export',
          title: 'Clean cURL, Markdown, AI Prompt, and Screenshot',
          description:
            'Converts failed requests into minimal shell-safe cURL commands, builds complete Markdown reports, copies a structured AI Prompt for ChatGPT/Claude/Cursor with zero API key setup, and optionally attaches a visible-tab screenshot on manual or shortcut captures.',
        },
        {
          tag: 'BYOK AI',
          title: 'Root-cause triage with your own model',
          description:
            'Sends masked context directly from the Background Service Worker to OpenAI, Gemini, local Ollama, or any OpenAI-compatible endpoint (with request timeouts so stalled calls fail cleanly). API keys never enter content scripts.',
        },
        {
          tag: 'Scope',
          title: 'Opt-in origin monitoring',
          description:
            'Only localhost and 127.0.0.1 are monitored out of the box. Disabling an origin immediately pauses recording in the active tab, and you can review or revoke Monitored Origins anytime in Settings.',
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
      update: {
        heading: 'How to update to a new version (without losing settings)',
        note: 'Extract over your existing folder and click Reload instead of removing the extension so your API key, Recording Window, and Monitored Origins stay intact.',
        steps: [
          'Download the new tracebox-chrome.zip and extract it overwriting your existing extension folder.',
          'Open chrome://extensions and click the Reload icon on the TraceBox card.',
          'Refresh any open tabs (or click Re-inject & Capture inside the Side Panel).',
        ],
      },
    },
    usage: {
      heading: 'How to use it daily and real team use cases',
      subheading:
        'Once installed, you do not need DevTools open while testing. Follow this workflow and see where teams rely on TraceBox most.',
      workflowHeading: 'Four-step daily workflow',
      steps: [
        {
          number: '01',
          title: 'Enable on the origin you test',
          detail:
            'localhost and 127.0.0.1 are armed automatically. For staging or internal dev sites, open the Side Panel and click "Enable on this site" once.',
        },
        {
          number: '02',
          title: 'Configure window, privacy, and origins',
          detail:
            'Open the gear icon to choose your Recording Window (1m / 3m / 5m / 10m), toggle screenshot attachments, enable email/card masking, add custom secret keys, revoke Monitored Origins, and optionally connect OpenAI, Gemini, or local Ollama.',
        },
        {
          number: '03',
          title: 'Capture evidence when something breaks',
          detail:
            'Uncaught errors, HTTP 4xx/5xx, and GraphQL errors trigger the red badge and auto-snapshot automatically. For silent UI bugs, click "Capture Bug" or press Cmd+Shift+B / Ctrl+Shift+B.',
        },
        {
          number: '04',
          title: 'Search, inspect, and share clean reports',
          detail:
            'Search the timeline, click any event (including full error stack traces and stripped Clean cURL), run AI Triage or copy the keyless AI Prompt, and export the masked Markdown report plus optional screenshot (.jpg) to Jira or GitHub Issues.',
        },
      ],
      useCasesHeading: 'Common team use cases',
      scenarioLabel: 'Scenario',
      resultLabel: 'With TraceBox',
      cases: [
        {
          tag: 'QA · Staging',
          title: 'Intermittent bug on staging that never reproduces',
          scenario:
            'QA hits a freeze or one-off HTTP 500 mid-flow, retries the same steps, and everything passes. All they have left is a screenshot.',
          result:
            'Auto-Snapshot already froze the click path, payloads, and errors. Copy the masked Markdown report straight into Jira with zero live tokens exposed.',
        },
        {
          tag: 'FE / BE Triage',
          title: 'Fast handoff between frontend and backend',
          scenario:
            'A screen breaks because a GraphQL endpoint returns HTTP 200 with a populated errors array, or an API returns an ambiguous 500.',
          result:
            'TraceBox flags GraphQL errors automatically, gives backend engineers a minimal Clean cURL to replay immediately, and uses AI Triage to highlight likely scope.',
        },
        {
          tag: 'Auth · Redirect',
          title: 'Error followed by a hard redirect to /login',
          scenario:
            'A 401 or expired session forces a full page redirect that clears standard DevTools Console and Network tabs before you can inspect anything.',
          result:
            'The pagehide flush carries pre-navigation events into session storage so the Side Panel still shows what failed right before the redirect.',
        },
        {
          tag: 'UI · Logic',
          title: 'Wrong calculation or silent state bug with no error',
          scenario:
            'Totals look off or a button silently drops state, with zero console.error logs and every network call returning 200 OK.',
          result:
            'Set the Recording Window to 3m or 5m and press Cmd+Shift+B / Ctrl+Shift+B to freeze the full sequence of clicks, route changes, and response payloads.',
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
