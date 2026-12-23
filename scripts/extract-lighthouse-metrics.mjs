import fs from 'node:fs';
import path from 'node:path';

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error('Usage: node scripts/extract-lighthouse-metrics.mjs <lighthouse.json>');
  process.exit(1);
}

const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const a = json.audits ?? {};
const perf = json.categories?.performance?.score;

const pick = (id) => a[id]?.displayValue ?? a[id]?.numericValue ?? null;

console.log(
  JSON.stringify(
    {
      performance: perf != null ? Math.round(perf * 100) : null,
      fcp: pick('first-contentful-paint'),
      lcp: pick('largest-contentful-paint'),
      speedIndex: pick('speed-index'),
      tbt: pick('total-blocking-time'),
      cls: pick('cumulative-layout-shift'),
    },
    null,
    2,
  ),
);