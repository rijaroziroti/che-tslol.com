/**
 * Run live/post-deploy audits (best-effort; exits 2 if site unreachable).
 */
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const base = process.argv[2] ?? 'https://cheatslol.com';
const node = (script, args = '') =>
  execSync(`node ${path.join(root, script)} ${args}`.trim(), { stdio: 'inherit', cwd: path.join(root, '..') });

const steps = [
  ['verify-live.mjs', base],
  ['verify-deploy-fingerprint.mjs', base],
  ['audit-security-headers.mjs', base],
  ['eeat-signals.mjs', `${base.replace(/\/$/, '')}/about/`],
  ['run-pagespeed.mjs', `${base.replace(/\/$/, '')}/`, 'mobile'],
  ['run-pagespeed.mjs', `${base.replace(/\/$/, '')}/`, 'desktop'],
];

for (const [script, arg] of steps) {
  console.log(`\n—— ${script} ——`);
  try {
    node(script, arg);
  } catch {
    console.warn(`Step failed: ${script} (continuing)`);
  }
}