/** Generate browser favicon fallbacks from the SVG that embeds the supplied gun artwork. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const source = path.join(publicDir, 'favicon.svg');

const outputs = [
  ['favicon-16.png', 16],
  ['favicon-32.png', 32],
  ['favicon-48.png', 48],
  ['favicon-192.png', 192],
  ['favicon-512.png', 512],
  ['apple-touch-icon.png', 180],
  ['android-chrome-192.png', 192],
  ['android-chrome-512.png', 512],
];

const icoFrames = [];
for (const [name, size] of outputs) {
  const png = await sharp(source, { density: 384 }).resize(size, size).png().toBuffer();
  fs.writeFileSync(path.join(publicDir, name), png);
  if (size <= 48) icoFrames.push({ png, size });
}

const header = Buffer.alloc(6);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoFrames.length, 4);
let offset = header.length + icoFrames.length * 16;
const entries = icoFrames.map(({ png, size }) => {
  const entry = Buffer.alloc(16);
  entry[0] = size;
  entry[1] = size;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += png.length;
  return entry;
});
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), Buffer.concat([header, ...entries, ...icoFrames.map(({ png }) => png)]));
console.log('Rebuilt gun favicons for browser tabs, shortcuts and the web manifest.');
