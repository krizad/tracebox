import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const extPkgPath = resolve(rootDir, 'apps/extension/package.json');
const sourceZipPath = resolve(rootDir, 'apps/extension/.output/tracebox-chrome.zip');
const targetDir = resolve(rootDir, 'apps/web/public/downloads');
const targetMetaPath = resolve(targetDir, 'manifest-meta.json');

if (!existsSync(sourceZipPath)) {
  console.error(`Extension zip not found at: ${sourceZipPath}`);
  console.error('Run "pnpm build:extension" first.');
  process.exit(1);
}

const extPkg = JSON.parse(readFileSync(extPkgPath, 'utf8'));
const versionedFilename = `tracebox-v${extPkg.version}-chrome.zip`;
const targetZipPath = resolve(targetDir, versionedFilename);
const zipStats = statSync(sourceZipPath);

mkdirSync(targetDir, { recursive: true });
for (const entry of readdirSync(targetDir)) {
  if (entry.endsWith('.zip') && entry !== versionedFilename) {
    rmSync(resolve(targetDir, entry), { force: true });
  }
}
copyFileSync(sourceZipPath, targetZipPath);

const meta = {
  version: extPkg.version,
  filename: versionedFilename,
  fileSizeBytes: zipStats.size,
  builtAt: new Date().toISOString(),
};

writeFileSync(targetMetaPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');
console.log(`Synced ${meta.filename} (v${meta.version}, ${meta.fileSizeBytes} bytes) -> apps/web/public/downloads/`);
