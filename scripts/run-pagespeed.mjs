/**
 * PageSpeed Insights API (field + lab when quota allows).
 * Usage: node scripts/run-pagespeed.mjs [url] [mobile|desktop]
 * Env: PAGESPEED_API_KEY (optional but recommended — avoids 429)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDotEnv } from './load-env.mjs';

loadDotEnv();
const target = process.argv[2] ?? 'https://cheatslol.com/';
const strategy = process.argv[3] ?? 'mobile';
const key = process.env.PAGESPEED_API_KEY?.trim();

const params = new URLSearchParams({
  url: target,
  strategy,
  category: 'performance',
});
params.append('category', 'seo');
if (key) params.set('key', key);

const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`;

let res;
try {
  res = await fetch(api);
} catch (err) {
  console.error(`FAIL  fetch PSI — ${err.message}`);
  process.exit(2);
}

let body = await res.text();
const docsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');
fs.mkdirSync(docsDir, { recursive: true });
const outFile = path.join(docsDir, `psi-${strategy}.json`);

if (!res.ok) {
  if (res.status === 429 && !key) {
    console.warn('PSI rate limited — retrying once after 12s (set PAGESPEED_API_KEY in .env for reliable runs).');
    await new Promise((r) => setTimeout(r, 12_000));
    res = await fetch(api);
    body = await res.text();
  }
}

if (!res.ok) {
  fs.writeFileSync(outFile, body);
  console.error(`FAIL  PSI HTTP ${res.status} — saved ${outFile}`);
  if (res.status === 429) {
    console.error('Hint: set PAGESPEED_API_KEY in .env or run Lighthouse on local dist after npm run build.');
  }
  process.exit(1);
}

const json = JSON.parse(body);
fs.writeFileSync(outFile, JSON.stringify(json, null, 2));

const lh = json.lighthouseResult;
const loading = lh?.audits ?? {};
const cats = lh?.categories ?? {};
const crux = json.loadingExperience ?? json.originLoadingExperience;

const summary = {
  url: target,
  strategy,
  fetchedAt: new Date().toISOString(),
  performanceScore: cats.performance?.score != null ? Math.round(cats.performance.score * 100) : null,
  seoScore: cats.seo?.score != null ? Math.round(cats.seo.score * 100) : null,
  lab: {
    fcp: loading['first-contentful-paint']?.displayValue,
    lcp: loading['largest-contentful-paint']?.displayValue,
    si: loading['speed-index']?.displayValue,
    cls: loading['cumulative-layout-shift']?.displayValue,
    tbt: loading['total-blocking-time']?.displayValue,
  },
  field: crux?.metrics
    ? Object.fromEntries(
        Object.entries(crux.metrics).map(([k, v]) => [k, v?.percentile ?? v?.category]),
      )
    : null,
};

fs.writeFileSync(path.join(docsDir, 'psi-summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));