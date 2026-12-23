/**
 * Lightweight E-E-A-T signal check (Node port of Agentic eeat_signal_checker.py essentials).
 * Usage: node scripts/eeat-signals.mjs [urlOrDistHtmlPath]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2] ?? 'https://cheatslol.com/about/';
let html;

if (fs.existsSync(source)) {
  html = fs.readFileSync(source, 'utf8');
} else {
  try {
    const res = await fetch(source, { redirect: 'follow' });
    html = await res.text();
  } catch (err) {
    console.error(`FAIL  ${err.message}`);
    process.exit(2);
  }
}

const signals = [
  { id: 'editorial-policy', ok: /review-policy|editorial-standards/i.test(html) },
  { id: 'contact-email', ok: /mailto:|support@/i.test(html) },
  {
    id: 'author-or-org',
    ok: /Jamie Cole|Riley Nguyen|Alex Mercer|league Cheats Editorial|@type":"Person"|@type":"Organization"/i.test(
      html,
    ),
  },
  { id: 'no-fake-credentials', ok: !/\b(phd|m\.d\.|nobel|pulitzer)\b/i.test(html) },
  {
    id: 'review-disclosure',
    ok: /review-policy|review policy|third-party auditor|checkout tier/i.test(html),
  },
  {
    id: 'json-ld-publishing',
    ok: /publishingPrinciples|worksFor/i.test(html),
  },
];

const docsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(
  path.join(docsDir, 'eeat-signals.json'),
  JSON.stringify({ source, checkedAt: new Date().toISOString(), signals }, null, 2),
);

let failed = 0;
for (const s of signals) {
  console.log(`${s.ok ? 'PASS' : 'FAIL'}  ${s.id}`);
  if (!s.ok) failed++;
}
process.exit(failed ? 1 : 0);