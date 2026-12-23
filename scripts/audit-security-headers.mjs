/**
 * Security header audit (SEO trust signals). Usage:
 *   node scripts/audit-security-headers.mjs [baseUrl]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = (process.argv[2] ?? 'https://cheatslol.com').replace(/\/$/, '');
const url = `${base}/`;

const EXPECTED = [
  { name: 'strict-transport-security', label: 'HSTS' },
  { name: 'x-content-type-options', label: 'X-Content-Type-Options' },
  { name: 'referrer-policy', label: 'Referrer-Policy' },
  { name: 'x-frame-options', label: 'X-Frame-Options' },
  { name: 'permissions-policy', label: 'Permissions-Policy' },
  { name: 'content-security-policy', label: 'CSP', optional: true },
];

let res;
try {
  res = await fetch(url, { redirect: 'follow' });
} catch (err) {
  console.error(`FAIL  Could not fetch ${url} — ${err.message}`);
  process.exit(2);
}

const report = {
  url,
  status: res.status,
  checks: EXPECTED.map((item) => {
    const val = res.headers.get(item.name);
    const ok = Boolean(val) || Boolean(item.optional);
    return {
      id: item.name,
      label: item.label,
      ok,
      optional: Boolean(item.optional),
      value: val ?? null,
    };
  }),
};

const docsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, 'security-headers-audit.json'), JSON.stringify(report, null, 2));

let failed = 0;
for (const c of report.checks) {
  if (c.value) console.log(`PASS  ${c.label}: ${c.value.slice(0, 100)}`);
  else if (c.optional) console.log(`WARN  ${c.label}: not set (optional)`);
  else {
    console.log(`FAIL  ${c.label}: missing`);
    failed++;
  }
}
console.log(`\nHTTP ${res.status} — ${failed} required header gap(s). Report: docs/security-headers-audit.json`);
process.exit(failed ? 1 : 0);