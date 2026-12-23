import fs from 'node:fs';
import worker from '../src/worker.ts';

const origin = 'https://cheatslol.com';
const home = fs.readFileSync('dist/index.html', 'utf8');
const statusHtml = fs.readFileSync('dist/status/index.html', 'utf8');
const assets = { fetch: async () => new Response(statusHtml, { status: 200, headers: { 'content-type': 'text/html' } }) };

function check(condition, message) {
  if (!condition) throw new Error(message);
}

check(home.includes('href="/status/"'), 'Homepage status link is not on-site');
check(!/href=["']https?:\/\/[^"']+\.workers\.dev\/status\//i.test(home), 'Homepage status link points to a Worker subdomain');
check(statusHtml.includes(`<link rel="canonical" href="${origin}/status/">`), 'Status canonical URL is incorrect');

const status = await worker.fetch(new Request(`${origin}/status/`), { ASSETS: assets });
check(status.status === 200 && !status.headers.has('location'), 'Canonical status route redirects');

const preview = await worker.fetch(new Request('https://che-t-league-net.preview.workers.dev/status/'), { ASSETS: assets });
check(preview.status === 200 && !preview.headers.has('location'), 'Workers preview status route redirects');
check((await preview.text()).includes(`<link rel="canonical" href="${origin}/status/">`), 'Preview changed the future-domain canonical');

const www = await worker.fetch(new Request('https://www.cheatslol.com/status/'), { ASSETS: assets });
check(www.status === 301 && www.headers.get('location') === `${origin}/status/`, 'www status redirect is incorrect');

console.log('Status routing passed: on-site link, future-domain canonical, preview 200, and same-domain www redirect.');
