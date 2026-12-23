/**
 * Smoke-test production URLs (HTTP status + redirect loop guard).
 * Usage: node scripts/verify-live.mjs [baseUrl]
 */
const base = (process.argv[2] ?? 'https://cheatslol.com').replace(/\/$/, '');
const expectedCanonicalOrigin = new URL(base).hostname.endsWith('.workers.dev')
  ? 'https://cheatslol.com'
  : new URL(base).origin;
const paths = ['/', '/status/', '/robots.txt', '/sitemap-index.xml', '/blog/esp/', '/products/league-cheats/'];
const fetchOpts = {
  redirect: 'follow',
  headers: {
    'User-Agent': 'cheatleague-verify-live/1.0',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  },
  signal: AbortSignal.timeout(25_000),
};

let failed = 0;

for (const p of paths) {
  const url = `${base}${p}`;
  try {
    if (p === '/status/') {
      const status = await fetch(url, { ...fetchOpts, redirect: 'manual' });
      const requestOrigin = new URL(url).origin;
      const location = status.headers.get('location');
      const sameHost = !location || new URL(location, url).origin === requestOrigin;
      const html = status.status === 200 ? await status.text() : '';
      const correctCanonical = html.includes(`rel="canonical" href="${expectedCanonicalOrigin}/status/"`);
      if (status.status !== 200 || location || !sameHost || !correctCanonical) {
        console.error(`FAIL status routing ${status.status} ${url} location=${location ?? 'none'} canonical=${correctCanonical}`);
        failed++;
      } else {
        console.log(`OK   200 ${url} (no redirect)`);
      }
      continue;
    }
    const res = await fetch(url, fetchOpts);
    const ok = res.status >= 200 && res.status < 400;
    if (res.redirected && res.url === url) {
      console.error(`FAIL redirect-loop ${url}`);
      failed++;
      continue;
    }
    if (!ok) {
      console.error(`FAIL ${res.status} ${url}`);
      failed++;
    } else {
      console.log(`OK   ${res.status} ${url}`);
    }
  } catch (err) {
    console.error(`FAIL fetch ${url} — ${err.message}`);
    failed++;
  }
}

if (failed) process.exit(1);
console.log(`\nLive check passed (${paths.length} URLs).`);
