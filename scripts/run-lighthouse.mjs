/**
 * Run Lighthouse mobile + desktop on preview (http://127.0.0.1:4173/).
 * Usage: npm run build && npm run preview -- --port 4173
 *        node scripts/run-lighthouse.mjs after
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.join(process.cwd(), 'docs');
const url = process.env.LH_URL ?? 'http://127.0.0.1:4173/';
const label = process.argv[2] ?? 'after';

function run(formFactor, outFile) {
  const mobileArgs =
    formFactor === 'mobile'
      ? '--form-factor=mobile --screenEmulation.mobile=true --throttling.cpuSlowdownMultiplier=4'
      : '--preset=desktop';
  execSync(
    `npx --yes lighthouse@12.6.0 ${url} ${mobileArgs} --only-categories=performance,seo --output=json --output-path=${outFile} --quiet --chrome-flags="--headless=new --no-sandbox"`,
    { stdio: 'inherit' },
  );
}

fs.mkdirSync(outDir, { recursive: true });
run('mobile', path.join(outDir, `lighthouse-${label}-mobile.json`));
run('desktop', path.join(outDir, `lighthouse-${label}-desktop.json`));

function summarize(file) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  const a = j.audits;
  return {
    performance: Math.round((j.categories.performance?.score ?? 0) * 100),
    seo: Math.round((j.categories.seo?.score ?? 0) * 100),
    fcp: a['first-contentful-paint']?.displayValue,
    lcp: a['largest-contentful-paint']?.displayValue,
    si: a['speed-index']?.displayValue,
    tbt: a['total-blocking-time']?.displayValue,
    cls: a['cumulative-layout-shift']?.displayValue,
  };
}

const summary = {
  label,
  mobile: summarize(path.join(outDir, `lighthouse-${label}-mobile.json`)),
  desktop: summarize(path.join(outDir, `lighthouse-${label}-desktop.json`)),
};
const summaryPath = path.join(outDir, `lighthouse-${label}-summary.json`);
fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));