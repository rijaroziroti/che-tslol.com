/**
 * CI helper: when INDEXNOW_KEY is set, assert dist key file exists after build.
 * IndexNow submit runs in npm run build (scripts/indexnow.mjs).
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadDotEnv } from './load-env.mjs';

loadDotEnv();
const key = process.env.INDEXNOW_KEY?.trim();
if (!key) {
  console.log('PASS  IndexNow CI check skipped (INDEXNOW_KEY not set).');
  process.exit(0);
}

const keyFile = path.join(process.cwd(), 'dist', `${key}.txt`);
if (!fs.existsSync(keyFile)) {
  console.error(`FAIL  Missing ${keyFile} — run prepare-indexnow-key during build.`);
  process.exit(1);
}

const body = fs.readFileSync(keyFile, 'utf8').trim();
if (body !== key) {
  console.error('FAIL  IndexNow key file content mismatch.');
  process.exit(1);
}

console.log(`PASS  IndexNow key file present (${key.slice(0, 4)}…). Build should have pinged IndexNow API.`);