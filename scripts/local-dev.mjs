/**
 * Start Astro dev with a free port (4321–4325). Use when localhost “does nothing”.
 */
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const basePort = Number(process.env.DEV_PORT) || 4321;
const maxTries = 5;

function portFree(p) {
  return new Promise((resolve) => {
    const tester = net
      .createServer()
      .once('error', () => resolve(false))
      .once('listening', () => tester.close(() => resolve(true)))
      .listen({ port: p, host: '::', ipv6Only: false });
  });
}

async function pickPort() {
  for (let i = 0; i < maxTries; i++) {
    const p = basePort + i;
    if (await portFree(p)) return p;
  }
  console.error(`No free port between ${basePort} and ${basePort + maxTries - 1}. Run: npm run dev:stop`);
  process.exit(1);
}

const port = await pickPort();
const astroJs = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'node_modules', 'astro', 'bin', 'astro.mjs');
// Do not pass `--host 127.0.0.1`: on Windows, `localhost` often resolves to ::1 first,
// which refuses when Astro is IPv4-only. Use astro.config.mjs `server.host: true` instead.
const child = spawn(
  process.execPath,
  [astroJs, 'dev', '--port', String(port), '--force'],
  { stdio: 'inherit', cwd: process.cwd() },
);

child.on('exit', (code) => process.exit(code ?? 0));
console.log(`\nLocal dev → http://localhost:${port}/ (also http://127.0.0.1:${port}/)\n`);