/**
 * operator mark → navbar/footer logos and all favicon sizes (transparent background).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const pub = path.join(root, 'public');
const dinoSrc = path.join(assets, 'league-operator-logo.png');

function isBlackBg(r, g, b) {
  return r <= 48 && g <= 48 && b <= 48;
}

async function loadTransparent(file, isBg) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (isBg(r, g, b)) data[i + 3] = 0;
  }
  return { data, width, height, channels };
}

async function writePngFromRgba({ data, width, height, channels }, outPath, resize) {
  let pipe = sharp(data, { raw: { width, height, channels } });
  if (resize) {
    pipe = pipe.resize(resize.w, resize.h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  }
  await pipe.png({ compressionLevel: 9 }).toFile(outPath);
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

async function processDinoMark() {
  const rgba = await loadTransparent(dinoSrc, isBlackBg);
  const imagesDir = path.join(pub, 'images');
  fs.mkdirSync(imagesDir, { recursive: true });

  const markPath = path.join(imagesDir, 'league-mark-transparent.png');
  await writePngFromRgba(rgba, markPath, { w: 256, h: 256 });

  const navBuf = await sharp(rgba.data, {
    raw: { width: rgba.width, height: rgba.height, channels: rgba.channels },
  })
    .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toBuffer();
  fs.writeFileSync(path.join(imagesDir, 'nav-league-brand.webp'), navBuf);

  await writePngFromRgba(rgba, path.join(pub, 'logo.png'), { w: 512, h: 512 });
  await writePngFromRgba(rgba, path.join(pub, 'forum-logo.png'), { w: 256, h: 256 });
  await sharp(path.join(pub, 'forum-logo.png'))
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(pub, 'forum-logo.webp'));

  const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="league Cheats">
  <image href="/logo.png" width="512" height="512"/>
</svg>`;
  fs.writeFileSync(path.join(pub, 'logo.svg'), logoSvg);

  async function tabIcon(size) {
    return sharp(rgba.data, {
      raw: { width: rgba.width, height: rgba.height, channels: rgba.channels },
    })
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
  }

  const sizes = [
    ['favicon-16.png', 16],
    ['favicon-32.png', 32],
    ['favicon-48.png', 48],
    ['apple-touch-icon.png', 180],
    ['favicon-192.png', 192],
    ['android-chrome-192.png', 192],
    ['android-chrome-512.png', 512],
  ];

  const icoParts = [];
  for (const [name, size] of sizes) {
    const buf = await tabIcon(size);
    fs.writeFileSync(path.join(pub, name), buf);
    if (size <= 48) icoParts.push(buf);
  }

  fs.writeFileSync(path.join(pub, 'favicon.ico'), pngToIco(icoParts));

  const tab32 = await tabIcon(32);
  const b64 = tab32.toString('base64');
  fs.writeFileSync(
    path.join(pub, 'favicon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="league Cheats">
  <image href="data:image/png;base64,${b64}" width="32" height="32"/>
</svg>`,
  );

  console.log('operator mark → navbar, footer, logo.png/svg, forum-logo.*, favicons.');
}

if (!fs.existsSync(dinoSrc)) {
  console.error('Missing asset:', dinoSrc);
  process.exit(1);
}

await processDinoMark();