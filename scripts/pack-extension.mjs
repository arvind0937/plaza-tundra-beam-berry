import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
import path from "node:path";

const root = "/workspace/extension";
const iconDir = path.join(root, "icons");
mkdirSync(iconDir, { recursive: true });

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type), data]);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body) >>> 0, 0);
  return Buffer.concat([length, body, checksum]);
}

function encodePng(size, draw) {
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * stride] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = draw(x + 0.5, y + 0.5, size);
      const offset = y * stride + 1 + x * 4;
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      raw[offset + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function sdRoundBox(px, py, cx, cy, halfW, halfH, radius) {
  const dx = Math.abs(px - cx) - halfW + radius;
  const dy = Math.abs(py - cy) - halfH + radius;
  return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - radius;
}

function cover(distance) {
  return Math.max(0, Math.min(1, 0.5 - distance));
}

function drawIcon(x, y, size) {
  const plate = cover(sdRoundBox(x, y, size / 2, size / 2, size * 0.46, size * 0.46, size * 0.22));
  if (plate <= 0) return [0, 0, 0, 0];
  const bars = [
    { y: 0.3, x0: 0.22, x1: 0.78 },
    { y: 0.5, x0: 0.36, x1: 0.78 },
    { y: 0.7, x0: 0.22, x1: 0.78 },
  ];
  let ink = 0;
  const thickness = Math.max(1, size * 0.05);
  for (const bar of bars) {
    const cx = (size * (bar.x0 + bar.x1)) / 2;
    const halfW = (size * (bar.x1 - bar.x0)) / 2;
    ink = Math.max(ink, cover(sdRoundBox(x, y, cx, size * bar.y, halfW, thickness, thickness)));
  }
  const bg = [20, 22, 26];
  const fg = [236, 236, 238];
  return [
    Math.round(bg[0] + (fg[0] - bg[0]) * ink),
    Math.round(bg[1] + (fg[1] - bg[1]) * ink),
    Math.round(bg[2] + (fg[2] - bg[2]) * ink),
    Math.round(255 * plate),
  ];
}

for (const size of [16, 32, 48, 128]) {
  writeFileSync(path.join(iconDir, `${size}.png`), encodePng(size, drawIcon));
}

const zipPath = "/workspace/public/fold-extension.zip";
const packed = spawnSync(
  "python3",
  [
    "-c",
    `
import os, zipfile
root = ${JSON.stringify(root)}
out = ${JSON.stringify(zipPath)}
skip = {"order.test.js"}
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for dirpath, _, files in os.walk(root):
        for name in files:
            if name in skip or name.endswith(".test.js"):
                continue
            full = os.path.join(dirpath, name)
            z.write(full, os.path.relpath(full, root))
print(out)
`,
  ],
  { encoding: "utf8" },
);

if (packed.status !== 0) {
  console.error(packed.stderr || packed.stdout);
  process.exit(packed.status || 1);
}
console.log(packed.stdout.trim());
