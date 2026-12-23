import fs from 'node:fs';
import path from 'node:path';
import { loadDotEnv } from './load-env.mjs';

loadDotEnv();
const root = process.cwd();
const key = process.env.INDEXNOW_KEY?.trim();
if (!key) {
  console.log('IndexNow key file: skipped (INDEXNOW_KEY not set; see .env.example).');
  process.exit(0);
}
if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.warn('IndexNow key file: key looks invalid (use 8–128 alphanumeric/hyphen chars).');
}
const out = path.join(root, 'public', `${key}.txt`);
fs.writeFileSync(out, key, 'utf8');
console.log(`IndexNow key file: wrote public/${key}.txt for hosting verification.`);