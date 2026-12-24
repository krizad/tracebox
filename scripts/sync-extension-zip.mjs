import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const extPkgPath = resolve(rootDir, 'apps/extension/package.json');
const sourceZipPath = resolve(rootDir, 'apps/extension/.output/ai-blackbox-debugger-chrome.zip');
const targetDir = resolve(rootDir, 'apps/web/public/downloads');
const targetZipPath = resolve(targetDir, 'ai-blackbox-debugger-chrome.zip');
const targetMetaPath = resolve(targetDir, 'manifest-meta.json');

if (!existsSync(sourceZipPath)) {
  console.error(`Extension zip not found at: ${sourceZipPath}`);
  console.error('Run "pnpm build:extension" first.');
  process.exit(1);
}

const extPkg = JSON.parse(readFileSync(extPkgPath, 'utf8'));
const zipStats = statSync(sourceZipPath);

mkdirSync(targetDir, { recursive: true });
copyFileSync(sourceZipPath, targetZipPath);

const meta = {
  version: extPkg.version,
  filename: 'ai-blackbox-debugger-chrome.zip',
  fileSizeBytes: zipStats.size,
  builtAt: new Date().toISOString(),
};

writeFileSync(targetMetaPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');
console.log(`Synced ${meta.filename} (v${meta.version}, ${meta.fileSizeBytes} bytes) -> apps/web/public/downloads/`);
