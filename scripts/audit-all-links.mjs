/**
 * Post-build: every sitemap URL + all internal hrefs in dist must resolve to a file.
 * Usage: node scripts/audit-all-links.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const SITE = 'https://cheatslol.com';

if (!fs.existsSync(dist)) {
  console.error('Missing dist/. Run npm run build first.');
  process.exit(1);
}

const ASSET_EXT = /\.(html|xml|txt|json|css|js|mjs|woff2|webp|png|jpg|jpeg|svg|ico|webmanifest)$/i;

function distPathForUrl(pathname) {
  let p = pathname.replace(/\/$/, '') || '/';
  if (p === '/') return path.join(dist, 'index.html');

  const rel = p.replace(/^\//, '');
  const direct = path.join(dist, rel);
  if (ASSET_EXT.test(rel) && fs.existsSync(direct) && fs.statSync(direct).isFile()) {
    return direct;
  }

  const withIndex = path.join(dist, rel, 'index.html');
  if (fs.existsSync(withIndex)) return withIndex;
  const asHtml = path.join(dist, `${rel}.html`);
  if (fs.existsSync(asHtml)) return asHtml;
  return null;
}

function loadSitemapPaths() {
  const urls = new Set();
  const indexPath = path.join(dist, 'sitemap-index.xml');
  if (!fs.existsSync(indexPath)) return urls;
  const childNames = [...fs.readFileSync(indexPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1],
  );
  for (const childUrl of childNames) {
    const childFile = path.join(dist, childUrl.split('/').pop());
    if (!fs.existsSync(childFile)) continue;
    const xml = fs.readFileSync(childFile, 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      try {
        const u = new URL(m[1]);
        if (u.hostname === 'cheatslol.com' || u.hostname === 'www.cheatslol.com') {
          urls.add(u.pathname.endsWith('/') ? u.pathname : `${u.pathname}/`);
        }
      } catch {
        /* skip */
      }
    }
  }
  return urls;
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const sitemapPaths = loadSitemapPaths();
const missingSitemap = [];
for (const p of sitemapPaths) {
  if (!distPathForUrl(p)) missingSitemap.push(p);
}

const brokenHrefs = new Map();
const htmlFiles = walkHtml(dist);
const skipPrefixes = ['/go/', 'mailto:', 'tel:', 'javascript:', '#'];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/href=["'](\/[^"'#?]*)["']/g)) {
    let href = m[1];
    if (!href.startsWith('/') || skipPrefixes.some((p) => href.startsWith(p))) continue;
    const normalized = ASSET_EXT.test(href) ? href.replace(/\/$/, '') : href.endsWith('/') ? href : `${href}/`;
    if (!distPathForUrl(normalized)) {
      brokenHrefs.set(normalized, (brokenHrefs.get(normalized) || 0) + 1);
    }
  }
}

let failed = 0;
if (missingSitemap.length) {
  failed++;
  console.error(`FAIL  ${missingSitemap.length} sitemap URL(s) missing dist file:`);
  missingSitemap.slice(0, 20).forEach((p) => console.error(`  - ${p}`));
} else {
  console.log(`PASS  All ${sitemapPaths.size} sitemap URLs have dist files`);
}

if (brokenHrefs.size) {
  failed++;
  console.error(`FAIL  ${brokenHrefs.size} broken internal href target(s):`);
  [...brokenHrefs.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .forEach(([href, n]) => console.error(`  - ${href} (${n} refs)`));
} else {
  console.log(`PASS  No broken internal hrefs in ${htmlFiles.length} HTML files`);
}

const report = {
  checkedAt: new Date().toISOString(),
  sitemapUrlCount: sitemapPaths.size,
  missingSitemap,
  brokenHrefs: Object.fromEntries(brokenHrefs),
  htmlFileCount: htmlFiles.length,
};
fs.mkdirSync(path.join(dist, '_reports'), { recursive: true });
fs.writeFileSync(path.join(dist, '_reports', 'all-links.json'), JSON.stringify(report, null, 2));

process.exit(failed ? 1 : 0);