import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const iconDir = resolve(rootDir, 'apps/extension/public/icon');
mkdirSync(iconDir, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function makePng(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const cx = size / 2;
  const cy = size / 2;
  const cornerR = size * 0.22;

  function insideRoundedRect(x, y) {
    const dx = Math.max(Math.abs(x - cx) - (size / 2 - cornerR), 0);
    const dy = Math.max(Math.abs(y - cy) - (size / 2 - cornerR), 0);
    return dx * dx + dy * dy <= cornerR * cornerR;
  }

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter: None
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      const fx = x + 0.5;
      const fy = y + 0.5;

      if (!insideRoundedRect(fx, fy)) {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
        continue;
      }

      // Base dark obsidian (#0B0D10)
      let r = 11;
      let g = 13;
      let b = 16;

      // Subtle border glow (#27272A)
      const edgeDist = Math.min(fx, fy, size - fx, size - fy);
      if (edgeDist < Math.max(1, size * 0.055)) {
        r = 45;
        g = 48;
        b = 56;
      }

      // Amber ring (flight recorder lens) (#F59E0B)
      const dist = Math.hypot(fx - cx, fy - cy);
      const outerR = size * 0.34;
      const innerR = size * 0.25;
      const dotR = size * 0.13;

      if (dist <= outerR && dist >= innerR) {
        r = 245;
        g = 158;
        b = 11;
      } else if (dist <= dotR) {
        // Recording crimson dot (#EF4444)
        r = 239;
        g = 68;
        b = 68;
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const size of [16, 32, 48, 128]) {
  const out = resolve(iconDir, `${size}.png`);
  writeFileSync(out, makePng(size));
}
console.log('Generated extension PNG icons (16, 32, 48, 128) in apps/extension/public/icon/');
