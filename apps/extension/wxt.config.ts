import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    // WXT 0.20 bundles a distinct Vite type instance from @tailwindcss/vite
    plugins: [tailwindcss() as unknown as never],
  }),
  zip: {
    artifactTemplate: 'ai-blackbox-debugger-chrome.zip',
  },
  manifest: {
    name: 'AI Blackbox Debugger',
    description:
      'Passive Bug Flight Recorder with PII Redaction, Clean cURL, and Markdown Export.',
    permissions: ['sidePanel', 'storage', 'activeTab', 'scripting'],
    host_permissions: ['http://localhost/*', 'http://127.0.0.1/*'],
    optional_host_permissions: ['https://*/*', 'http://*/*'],
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
    action: {
      default_title: 'AI Blackbox Debugger',
      default_icon: {
        16: 'icon/16.png',
        32: 'icon/32.png',
      },
    },
    commands: {
      'capture-bug': {
        suggested_key: {
          default: 'Ctrl+Shift+B',
          mac: 'Command+Shift+B',
        },
        description: 'Capture Bug from Flight Recorder',
      },
    },
  },
});
