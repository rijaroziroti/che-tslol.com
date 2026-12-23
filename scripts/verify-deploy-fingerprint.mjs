/**
 * Confirm production HTML matches latest build markers (self-hosted fonts, E-E-A-T).
 * Usage: node scripts/verify-deploy-fingerprint.mjs [baseUrl]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = (process.argv[2] ?? 'https://cheatslol.com').replace(/\/$/, '');

async function fetchHtml(pathname) {
  const res = await fetch(`${base}${pathname}`, { redirect: 'follow' });
  return { status: res.status, html: await res.text() };
}

const checks = [];
try {
  const home = await fetchHtml('/');
  checks.push(
    { id: 'home-http-ok', ok: home.status >= 200 && home.status < 400 },
    { id: 'no-google-fonts', ok: !/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(home.html) },
    { id: 'hero-lcp-400', ok: /league-hero-1-400\.webp/.test(home.html) },
    { id: 'publishing-principles', ok: /publishingPrinciples/i.test(home.html) },
    { id: 'indexable-home', ok: !/content="noindex/i.test(home.html.split('<title>')[0] ?? home.html) },
  );

  const about = await fetchHtml('/about/');
  checks.push(
    { id: 'about-http-ok', ok: about.status >= 200 && about.status < 400 },
    { id: 'editorial-standards', ok: /id="editorial-standards"/i.test(about.html) },
    { id: 'review-policy', ok: /id="review-policy"/i.test(about.html) },
  );
} catch (err) {
  console.error(`FAIL  Could not fetch ${base} — ${err.message}`);
  process.exit(2);
}

const docsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(
  path.join(docsDir, 'deploy-fingerprint.json'),
  JSON.stringify({ base, checkedAt: new Date().toISOString(), checks }, null, 2),
);

let failed = 0;
for (const c of checks) {
  console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.id}`);
  if (!c.ok) failed++;
}
process.exit(failed ? 1 : 0);