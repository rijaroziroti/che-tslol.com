/**
 * Keep dist/go redirect stubs from astro build.
 * Production still 302s via Worker / _redirects / serve.mjs; stubs fix astro preview and plain static hosts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const goDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'go');
if (!fs.existsSync(goDir)) {
  console.warn('dist/go missing — /go/* Get access links may 404 in preview until astro build runs.');
  process.exit(0);
}

const stubs = fs
  .readdirSync(goDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => path.join(goDir, d.name, 'index.html'))
  .filter((f) => fs.existsSync(f));

const bad = stubs.filter((f) => !/zadeyo\.com\/go\/RIJA/.test(fs.readFileSync(f, 'utf8')));
if (bad.length) {
  console.error('Invalid /go redirect stub(s):', bad);
  process.exit(1);
}

console.log(`Kept ${stubs.length} /go redirect stub(s) for preview and static fallback.`);