/**
 * Verify submission-friendly size: no file > 100 MB; report total excluding node_modules, dist, .astro.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_BYTES = 100 * 1024 * 1024;
const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.astro',
  '.git',
  'league-submission.zip',
]);

let total = 0;
let files = 0;
const oversize = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
  const stat = fs.statSync(full);
    files += 1;
    total += stat.size;
    if (stat.size > MAX_BYTES) {
      oversize.push({ path: path.relative(root, full), bytes: stat.size });
    }
  }
}

walk(root);

const mb = (n) => (n / 1024 / 1024).toFixed(2);
console.log(`Submission scan (excl. ${[...SKIP_DIRS].join(', ')}):`);
console.log(`  Files: ${files}`);
console.log(`  Total: ${mb(total)} MB`);

if (oversize.length) {
  console.error(`FAIL: ${oversize.length} file(s) exceed 100 MB:`);
  for (const o of oversize) console.error(`  ${o.path} (${mb(o.bytes)} MB)`);
  process.exit(1);
}

if (total > MAX_BYTES) {
  console.error(`WARN: entire tree is ${mb(total)} MB (limit 100 MB for single-folder submissions).`);
  process.exit(1);
}

console.log('OK: all files under 100 MB and total under 100 MB.');
