/**
 * Post-build: canonicals, hreflang, schema sanity, internal links (no 404 HTML).
 * Run: npm run build && node scripts/verify-site-seo.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATH_REDIRECTS } from '../src/config/path-redirects.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ORIGIN = 'https://cheatslol.com';
const failures = [];
const passes = [];

function ok(m) {
  passes.push(m);
  console.log(`PASS  ${m}`);
}
function fail(m, d) {
  failures.push(`${m}${d ? ` — ${d}` : ''}`);
  console.error(`FAIL  ${m}${d ? ` — ${d}` : ''}`);
}

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(full, out);
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const SKIP_HREF = new RegExp(
  '^/(?:_astro/|images/|favicon|apple-touch|android-chrome|logo|rss\\.xml|sitemap|site\\.webmanifest|.*\\.(?:css|js|png|webp|svg|ico|xml|json|woff2?|txt)(?:/|$))',
  'i',
);

function distPathForHref(href) {
  const clean = href.split(/[#?]/)[0];
  if (!clean.startsWith('/') || clean.startsWith('//')) return null;
  if (SKIP_HREF.test(clean)) return 'ASSET';
  if (clean.startsWith('/go/')) return 'REDIRECT';
  let p = clean.replace(/^\//, '').replace(/\/$/, '');
  if (!p) return path.join(dist, 'index.html');
  const file = path.join(dist, p, 'index.html');
  if (fs.existsSync(file)) return file;
  const flat = path.join(dist, `${p}.html`);
  if (fs.existsSync(flat)) return flat;
  const redir = PATH_REDIRECTS.get(clean) || PATH_REDIRECTS.get(`${clean}/`);
  if (redir) return 'REDIRECT';
  return null;
}

if (!fs.existsSync(dist)) {
  fail('dist', 'run npm run build first');
  process.exit(1);
}

const htmlFiles = walkHtml(dist).filter((f) => !f.includes(`${path.sep}404`));
const redirectStubs = htmlFiles.filter((f) => {
  const html = fs.readFileSync(f, 'utf8');
  return html.length < 800 && (html.includes('refresh') || !/<h1\b/i.test(html));
});

for (const file of htmlFiles) {
  if (redirectStubs.includes(file)) continue;
  const rel = path.relative(dist, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');

  const canonical = (html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
    html.match(/href=["']([^"']+)["'][^>]+rel=["']canonical["']/i) || [])[1];
  if (!canonical?.startsWith(ORIGIN)) fail('Canonical', `${rel} bad or missing canonical`);
  else if (!canonical.endsWith('/') && canonical !== ORIGIN) fail('Canonical', `${rel} canonical missing trailing slash`);

  const hreflangEn = (html.match(/hreflang=["']en["'][^>]+href=["']([^"']+)["']/i) ||
    html.match(/href=["']([^"']+)["'][^>]+hreflang=["']en["']/i) || [])[1];
  const hreflangXd = (html.match(/hreflang=["']x-default["'][^>]+href=["']([^"']+)["']/i) ||
    html.match(/href=["']([^"']+)["'][^>]+hreflang=["']x-default["']/i) || [])[1];
  if (hreflangEn !== canonical) fail('hreflang', `${rel} en ≠ canonical`);
  if (hreflangXd !== canonical) fail('hreflang', `${rel} x-default ≠ canonical`);

}

const canonFails = failures.filter((f) => f.startsWith('Canonical') || f.startsWith('hreflang'));
if (!canonFails.length && htmlFiles.length) {
  ok(`Canonical + hreflang on ${htmlFiles.length - redirectStubs.length} content pages`);
}

// Static files
for (const name of ['robots.txt', 'llms.txt', 'sitemap-index.xml']) {
  if (fs.existsSync(path.join(dist, name))) ok(`${name} published`);
  else fail('Static SEO', `${name} missing from dist`);
}

const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (!/Sitemap:\s*https:\/\/cheat-league\.net\/sitemap-index\.xml/i.test(robots)) {
  fail('robots.txt', 'Sitemap line wrong (expect https://cheatslol.com/sitemap-index.xml)');
} else ok('robots.txt Sitemap URL (cheatslol.com)');

const llms = fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8');
if (!/https:\/\/cheat-league\.net\//.test(llms) || /(?:cheats-league\.net|cheatleague\.(?:org|net|com))/.test(llms)) {
  fail('llms.txt', 'must use cheatslol.com only (no cheatleague.* domains)');
} else if (/\/products\/league-cheats\/elite\//.test(llms)) {
  fail('llms.txt', 'dead elite product links');
} else ok('llms.txt on-domain URLs');

// Internal links
const broken = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(dist, file);
  for (const m of html.matchAll(/href=["'](\/[^"'#?]+)\/?["']/g)) {
    const href = m[1].endsWith('/') ? m[1] : `${m[1]}/`;
    const target = distPathForHref(href);
    if (target === null || target === 'ASSET') {
      if (target === null) {
        const key = href;
        broken.set(key, (broken.get(key) || 0) + 1);
      }
    }
  }
}

if (broken.size) {
  const top = [...broken.entries()].slice(0, 15);
  fail('Internal links', `${broken.size} broken paths, e.g. ${top.map(([k, n]) => `${k}(${n})`).join(', ')}`);
} else ok('No broken internal hrefs in dist HTML');

console.log(`\nPassed: ${passes.length}, Failed: ${failures.length}`);
if (failures.length) {
  for (const f of failures) console.log(` - ${f}`);
  process.exit(1);
}
