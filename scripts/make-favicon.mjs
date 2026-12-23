import sharp from 'sharp';
import { writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'assets/brand-logo.png');

/** Strip near-black pixels so the mark works on any page background. */
async function logoWithTransparentBg(inputPath) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const threshold = 28;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r <= threshold && g <= threshold && b <= threshold) {
      data[i + 3] = 0;
    }
  }

  return sharp(data, { raw: { width, height, channels } }).png();
}

/** Square favicon mark — slight overscale, center-cropped, then circular mask. */
async function resizeLogo(pngPipeline, size, fill = 1.12) {
  const inner = Math.round(size * fill);
  const mark = await pngPipeline
    .clone()
    .resize(inner, inner, { fit: 'cover', position: 'centre' })
    .png()
    .toBuffer();

  const inset = Math.max(0, Math.round((inner - size) / 2));
  const square = await sharp(mark)
    .extract({ left: inset, top: inset, width: size, height: size })
    .png()
    .toBuffer();

  const maskSvg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`;
  const mask = await sharp(Buffer.from(maskSvg)).resize(size, size).png().toBuffer();

  return sharp(square).composite([{ input: mask, blend: 'dest-in' }]).png();
}

const base = await logoWithTransparentBg(src);
await base.clone().toFile(path.join(root, 'public/forum-logo.png'));
await base
  .clone()
  .resize(512, 512, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toFile(path.join(root, 'public/logo.png'));

const sizes = [
  ['favicon-16.png', 16],
  ['favicon-32.png', 32],
  ['favicon-48.png', 48],
  ['apple-touch-icon.png', 180],
  ['android-chrome-192.png', 192],
  ['android-chrome-512.png', 512],
];

for (const [name, size] of sizes) {
  await (await resizeLogo(base, size)).toFile(path.join(root, `public/${name}`));
}

function pngToIco(pngBuffers) {
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  let offset = 6 + count * 16;
  const entries = [];
  for (const png of pngBuffers) {
    const w = png.readUInt32BE(16);
    const h = png.readUInt32BE(20);
    const meta = Buffer.alloc(16);
    meta[0] = w >= 256 ? 0 : w;
    meta[1] = h >= 256 ? 0 : h;
    meta.writeUInt16LE(1, 4);
    meta.writeUInt16LE(32, 6);
    meta.writeUInt32LE(png.length, 8);
    meta.writeUInt32LE(offset, 12);
    entries.push(meta);
    offset += png.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers]);
}

const p16 = await (await resizeLogo(base, 16)).png().toBuffer();
const p32 = await (await resizeLogo(base, 32)).png().toBuffer();
const p48 = await (await resizeLogo(base, 48)).png().toBuffer();
writeFileSync(path.join(root, 'public/favicon.ico'), pngToIco([p16, p32, p48]));

const mark128 = await (await resizeLogo(base, 128)).png().toBuffer();
const png64 = mark128.toString('base64');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="league Cheats">
  <image href="data:image/png;base64,${png64}" width="128" height="128"/>
</svg>
`;
writeFileSync(path.join(root, 'public/favicon.svg'), svg);
writeFileSync(path.join(root, 'public/logo.svg'), svg);

await sharp(path.join(root, 'public/forum-logo.png'))
  .webp({ quality: 90, alphaQuality: 100 })
  .toFile(path.join(root, 'public/forum-logo.webp'));

console.log('Wrote favicon.ico bytes', readFileSync(path.join(root, 'public/favicon.ico')).length);
console.log('Wrote favicons, logo.png, forum-logo.webp, forum-logo.png');