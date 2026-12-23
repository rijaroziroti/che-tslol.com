import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const origin = 'https://cheatslol.com';

function walkHtml(dir, out = []) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, name.name);
    if (name.isDirectory()) walkHtml(p, out);
    else if (name.name === 'index.html') out.push(p);
  }
  return out;
}

function pathnameFromFile(file) {
  const rel = path.relative(dist, file).replace(/\\/g, '/');
  const dir = path.dirname(rel);
  if (dir === '.') return '/';
  return `/${dir}/`;
}

function parseMeta(html) {
  const robots =
    html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i)?.[1] ?? null;
  const canonical =
    html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1] ?? null;
  return { robots, canonical };
}

function loadSitemapUrls() {
  const files = fs
    .readdirSync(dist)
    .filter((f) => f.startsWith('sitemap-') && f !== 'sitemap-index.xml' && f.endsWith('.xml'));
  const urls = new Set();
  for (const f of files) {
    const raw = fs.readFileSync(path.join(dist, f), 'utf8');
    const locs = raw.match(/<loc>([^<]+)<\/loc>/g) ?? [];
    for (const block of locs) {
      const loc = block.replace(/<\/?loc>/g, '');
      urls.add(loc);
    }
  }
  return urls;
}

function extractLinks(html) {
  const hrefs = [];
  const re = /<a\s+[^>]*href=["']([^"'#]+)["']/gi;
  let m;
  while ((m = re.exec(html))) hrefs.push(m[1]);
  return hrefs;
}

const htmlFiles = walkHtml(dist);
const sitemapUrls = loadSitemapUrls();

const indexable = [];
const excluded = [];
const canonicalMismatch = [];
const brokenInternal = [];

const allPaths = new Map();
for (const file of htmlFiles) {
  const pathname = pathnameFromFile(file);
  allPaths.set(pathname, file);
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const pathname = pathnameFromFile(file);
  const { robots, canonical } = parseMeta(html);
  const expectedCanonical = `${origin}${pathname === '/' ? '/' : pathname}`;

  const noindex = robots?.toLowerCase().includes('noindex');
  let reason = null;
  if (pathname.includes('/go/')) reason = 'checkout redirect (/go/)';
  if (pathname.includes('/404')) reason = '404 page';
  if (noindex) reason = reason ? `${reason}; robots noindex` : 'robots noindex';

  if (noindex || pathname.startsWith('/go/')) {
    excluded.push({ pathname, robots, canonical, reason });
  } else {
    indexable.push({ pathname, robots, canonical });
    if (canonical && canonical !== expectedCanonical) {
      canonicalMismatch.push({ pathname, canonical, expected: expectedCanonical });
    }
  }

  for (const href of extractLinks(html)) {
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    let normalized = href.split('?')[0];
    if (!normalized.endsWith('/')) normalized = `${normalized}/`;
    if (normalized.startsWith('/go/')) continue;
    if (!allPaths.has(normalized) && normalized !== '/404/') {
      brokenInternal.push({ from: pathname, href: normalized });
    }
  }
}

const indexablePaths = new Set(indexable.map((e) => e.pathname));
const sitemapPathnames = new Set(
  [...sitemapUrls].map((u) => {
    try {
      return new URL(u).pathname;
    } catch {
      return u;
    }
  }),
);

const inSiteNotSitemap = [...indexablePaths].filter((p) => !sitemapPathnames.has(p));
const inSitemapNotHtml = [...sitemapPathnames].filter((p) => !allPaths.has(p));

const robotsTxt = fs.existsSync(path.join(dist, 'robots.txt'))
  ? fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8')
  : '';

const report = {
  generatedAt: new Date().toISOString(),
  htmlPageCount: htmlFiles.length,
  indexableCount: indexable.length,
  excludedCount: excluded.length,
  excluded: excluded.sort((a, b) => a.pathname.localeCompare(b.pathname)),
  canonicalMismatchCount: canonicalMismatch.length,
  canonicalMismatches: canonicalMismatch,
  sitemapUrlCount: sitemapUrls.size,
  indexableNotInSitemap: inSiteNotSitemap.sort(),
  sitemapNotInDist: inSitemapNotHtml.sort(),
  brokenInternalLinkCount: brokenInternal.length,
  brokenInternalSample: brokenInternal.slice(0, 40),
  robotsTxtDisallowGo: /Disallow:\s*\/go\//.test(robotsTxt),
  robotsTxtHasSitemap: /Sitemap:/i.test(robotsTxt),
};

const outPath = path.join(process.cwd(), 'docs', 'seo-index-audit.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(report, null, 2));

console.log('SEO Index Audit');
console.log('===============');
console.log(`HTML pages: ${report.htmlPageCount}`);
console.log(`Indexable (no noindex, excl. reporting): ${report.indexableCount}`);
console.log(`Excluded: ${report.excludedCount}`);
console.log(`Canonical mismatches (self-indexable pages): ${report.canonicalMismatchCount}`);
console.log(`Sitemap URLs: ${report.sitemapUrlCount}`);
console.log(`Indexable not in sitemap: ${report.indexableNotInSitemap.length}`);
console.log(`Sitemap URLs missing dist HTML: ${report.sitemapNotInDist.length}`);
console.log(`Broken internal links (sample cap 40): ${report.brokenInternalLinkCount}`);
console.log(`Report: ${outPath}`);
