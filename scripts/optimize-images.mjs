import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const widths = [320, 400, 512, 640, 960];
const dirs = ['public/images/blog'];

const WIDTH_SUFFIX = /-(320|400|512|640|960|og)\.webp$/i;

function mastersToOptimize(relativeDir) {
  const dir = path.join(root, relativeDir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => {
      if (!/\.(png|webp)$/i.test(file)) return false;
      if (WIDTH_SUFFIX.test(file)) return false;
      return true;
    });
}

const queue = [];
for (const dir of dirs) {
  for (const file of mastersToOptimize(dir)) {
    queue.push({ dir, file });
  }
}

if (queue.length === 0) {
  console.log('Image optimization: no masters need resizing; skipping sharp.');
  process.exit(0);
}

const { default: sharp } = await import('sharp');

for (const { dir: relativeDir, file } of queue) {
  const dir = path.join(root, relativeDir);
  const input = path.join(dir, file);
  const base = file.replace(/\.(png|webp)$/i, '');

  for (const width of widths) {
    const output = path.join(dir, `${base}-${width}.webp`);
    await sharp(input)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 68, effort: 6, smartSubsample: true })
      .toFile(output);
    console.log(`Wrote ${path.relative(root, output)}`);
  }

  const ogOutput = path.join(dir, `${base}-og.webp`);
  if (!fs.existsSync(ogOutput)) {
    await sharp(input)
      .resize({ width: 1200, height: 630, fit: 'cover', position: 'centre' })
      .webp({ quality: 78, effort: 6, smartSubsample: true })
      .toFile(ogOutput);
    console.log(`Wrote ${path.relative(root, ogOutput)}`);
  }
}

console.log('Image optimization complete.');
