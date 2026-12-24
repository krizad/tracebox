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

function insideRoundedRect(px, py, x, y, w, h, r) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const dx = Math.max(Math.abs(px - cx) - (w / 2 - r), 0);
  const dy = Math.max(Math.abs(py - cy) - (h / 2 - r), 0);
  return dx * dx + dy * dy <= r * r;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);
  const t = c1 / c2;
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

// TraceBox mark geometry normalized on a 32x32 viewBox
const TRACE_SEGMENTS = [
  [7.5, 17, 11.5, 17],
  [11.5, 17, 14, 11],
  [14, 11, 17, 21.5],
  [17, 21.5, 19.5, 15.5],
  [19.5, 15.5, 21.5, 15.5],
];

const ORANGE = [217, 72, 15]; // #D9480F
const INK = [20, 20, 19]; // #141413
const PAPER = [246, 245, 240]; // #F6F5F0

function sampleColor(vx, vy) {
  if (!insideRoundedRect(vx, vy, 0, 0, 32, 32, 7)) {
    return [0, 0, 0, 0];
  }

  // Default outer flight-recorder orange housing
  let rgb = ORANGE;

  if (insideRoundedRect(vx, vy, 4.5, 4.5, 23, 23, 4.5)) {
    rgb = INK;

    // Trace waveform line
    let minSegDist = Infinity;
    for (const [x1, y1, x2, y2] of TRACE_SEGMENTS) {
      const d = distToSegment(vx, vy, x1, y1, x2, y2);
      if (d < minSegDist) minSegDist = d;
    }
    if (minSegDist <= 1.25) {
      rgb = PAPER;
    }

    // Orange capture dot at trace head
    if (Math.hypot(vx - 23.2, vy - 15.5) <= 2.1) {
      rgb = ORANGE;
    }
  }

  return [rgb[0], rgb[1], rgb[2], 255];
}

function makePng(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const subsamples = size <= 32 ? 4 : 3;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < subsamples; sy++) {
        for (let sx = 0; sx < subsamples; sx++) {
          const vx = ((x + (sx + 0.5) / subsamples) / size) * 32;
          const vy = ((y + (sy + 0.5) / subsamples) / size) * 32;
          const [r, g, b, a] = sampleColor(vx, vy);
          const alpha = a / 255;
          rAcc += r * alpha;
          gAcc += g * alpha;
          bAcc += b * alpha;
          aAcc += alpha;
        }
      }

      const n = subsamples * subsamples;
      const px = rowStart + 1 + x * 4;
      if (aAcc > 0) {
        raw[px] = Math.round(rAcc / aAcc);
        raw[px + 1] = Math.round(gAcc / aAcc);
        raw[px + 2] = Math.round(bAcc / aAcc);
        raw[px + 3] = Math.round((aAcc / n) * 255);
      } else {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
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
  writeFileSync(resolve(iconDir, `${size}.png`), makePng(size));
}
console.log('Generated TraceBox PNG icons (16, 32, 48, 128) in apps/extension/public/icon/');
