/**
 * Full indexing audit: robots meta, self-canonicals, sitemap parity, exclusions.
 * Run after: npm run build
 */
import fs from 'node:fs';
import path from 'node:path';
import { PATH_REDIRECTS } from '../src/config/path-redirects.mjs';
import { BLOG_REDIRECT_DUPLICATES, FORUM_MIRROR_THREADS } from './seo-support-config.mjs';

const dist = path.resolve('dist');
const SITE = 'https://cheatslol.com';

if (!fs.existsSync(dist)) {
  console.error('Missing dist/. Run npm run build first.');
  process.exit(1);
}

const THIN_FORUM = new Set(FORUM_MIRROR_THREADS.map((t) => t.slug));

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function urlFromFile(file) {
  let rel = path.relative(dist, file).replace(/\\/g, '/');
  if (rel === 'index.html') return `${SITE}/`;
  rel = rel.replace(/index\.html$/, '');
  return `${SITE}/${rel}`;
}

function pickMeta(html, name) {
  const re = new RegExp(
    `<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]+name=["']${name}["']`,
    'i',
  );
  const m = html.match(re);
  return (m?.[1] ?? m?.[2] ?? '').trim();
}

function pickCanonical(html) {
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  return m?.[1]?.trim() ?? '';
}

function loadSitemapUrls() {
  const indexPath = path.join(dist, 'sitemap-index.xml');
  const urls = new Set();
  if (!fs.existsSync(indexPath)) return urls;

  const childNames = [...fs.readFileSync(indexPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1],
  );

  for (const childUrl of childNames) {
    const childName = childUrl.split('/').pop();
    const childPath = path.join(dist, childName);
    if (!fs.existsSync(childPath)) continue;
    const xml = fs.readFileSync(childPath, 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.add(m[1]);
  }
  return urls;
}

function exclusionReason(url, robotsMeta, pathname) {
  if (pathname.includes('/404')) return '404 error page';
  if (pathname.startsWith('/go/')) return 'checkout redirect (robots.txt Disallow: /go/)';
  const blogSlug = pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
  if (BLOG_REDIRECT_DUPLICATES.includes(blogSlug)) {
    return 'duplicate blog URL (meta-refresh to primary guide)';
  }
  if (pathname.startsWith('/forum/') && pathname !== '/forum/') {
    const slug = pathname.replace(/^\/forum\//, '').replace(/\/$/, '');
    if (THIN_FORUM.has(slug)) return 'thin forum mirror (canonical to linked blog guide)';
  }
  if (/noindex/i.test(robotsMeta)) return 'noindex meta directive';
  return 'unknown';
}

const SKIP_HREF =
  /^\/(?:_astro\/|images\/|favicon|apple-touch|android-chrome|logo|rss\.xml|sitemap|site\.webmanifest|.*\.(?:css|js|png|webp|svg|ico|xml|json|woff2?|txt)(?:\/|$))/i;

function distPathForHref(href) {
  const clean = href.split(/[#?]/)[0];
  if (!clean.startsWith('/') || clean.startsWith('//')) return 'EXTERNAL';
  if (SKIP_HREF.test(clean)) return 'ASSET';
  if (clean.startsWith('/go/')) return 'REDIRECT';
  let p = clean.replace(/^\//, '').replace(/\/$/, '');
  if (!p) return path.join(dist, 'index.html');
  const file = path.join(dist, p, 'index.html');
  if (fs.existsSync(file)) return file;
  const redir = PATH_REDIRECTS.get(clean) || PATH_REDIRECTS.get(`${clean}/`);
  if (redir) return 'REDIRECT';
  return null;
}

const files = walkHtml(dist);
const sitemapUrls = loadSitemapUrls();
const robotsTxt = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
const robotsDisallow = [...robotsTxt.matchAll(/^Disallow:\s*(\S+)/gim)]
  .map((m) => m[1])
  .filter((d) => d && d !== '/');

const indexable = [];
const excluded = [];
const canonicalMismatches = [];
const robotsIssues = [];
const mismatches = [];

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const url = urlFromFile(file);
  const pathname = new URL(url).pathname;
  const robotsMeta = pickMeta(html, 'robots');
  const canonical = pickCanonical(html);
  const isRedirectStub = html.length < 800 && /refresh/i.test(html);
  const isNoindex = /noindex/i.test(robotsMeta);

  if (isRedirectStub) {
    const blogSlug = pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
    if (pathname.startsWith('/blog/') && BLOG_REDIRECT_DUPLICATES.includes(blogSlug)) {
      excluded.push({ url, canonical, reason: 'duplicate blog URL (meta-refresh to primary guide)' });
    } else {
      excluded.push({ url, reason: 'checkout redirect HTML stub' });
    }
    continue;
  }

  if (!isNoindex) {
    indexable.push({ url, canonical });
    if (canonical !== url) {
      canonicalMismatches.push({ url, canonical, expected: url });
    }
    if (!/index,\s*follow/i.test(robotsMeta)) {
      robotsIssues.push({ url, robots: robotsMeta });
    }
    if (!sitemapUrls.has(url)) {
      mismatches.push(`indexable page missing from sitemap: ${url}`);
    }
  } else {
    excluded.push({
      url,
      canonical,
      reason: exclusionReason(url, robotsMeta, pathname),
    });
    if (sitemapUrls.has(url)) mismatches.push(`excluded page in sitemap: ${url}`);
  }
}

const broken = new Map();
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.length < 800 && /refresh/i.test(html)) continue;
  for (const m of html.matchAll(/href=["'](\/[^"'#?]+)\/?["']/g)) {
    const href = m[1].endsWith('/') ? m[1] : `${m[1]}/`;
    const target = distPathForHref(href);
    if (target === null) {
      broken.set(href, (broken.get(href) || 0) + 1);
    }
  }
}

indexable.sort((a, b) => a.url.localeCompare(b.url));
excluded.sort((a, b) => a.url.localeCompare(b.url));

const reportDir = path.join(dist, '_reports');
fs.mkdirSync(reportDir, { recursive: true });
const outPath = path.join(reportDir, 'indexation.json');
const report = {
  generatedAt: new Date().toISOString(),
  counts: {
    indexable: indexable.length,
    excluded: excluded.length,
    sitemap: sitemapUrls.size,
    canonicalMismatches: canonicalMismatches.length,
    robotsIssues: robotsIssues.length,
    brokenInternalHrefTargets: broken.size,
  },
  indexable: indexable.map((r) => r.url),
  excluded,
  robotsDisallow,
  canonicalMismatches,
  robotsIssues,
  sitemapMismatches: mismatches,
  brokenInternalLinks: [...broken.entries()].map(([href, count]) => ({ href, count })),
};
fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');

console.log('—— Full indexing audit ——');
console.log(`Indexable URLs: ${indexable.length}`);
console.log(`Excluded URLs: ${excluded.length}`);
console.log(`Sitemap URLs: ${sitemapUrls.size}`);
console.log(`Self-canonical mismatches (indexable): ${canonicalMismatches.length}`);
console.log(`robots meta issues (indexable): ${robotsIssues.length}`);
console.log(`Broken internal link targets: ${broken.size}`);
console.log(`Report: ${outPath}`);

if (canonicalMismatches.length) {
  console.error('\nCanonical mismatches:');
  for (const row of canonicalMismatches.slice(0, 15)) {
    console.error(`  ${row.url} → ${row.canonical}`);
  }
}
if (mismatches.length) {
  console.error('\nSitemap parity issues:');
  for (const line of mismatches) console.error(`  - ${line}`);
}
if (broken.size) {
  console.error('\nBroken internal hrefs:');
  for (const [href, count] of [...broken.entries()].slice(0, 10)) {
    console.error(`  ${href} (${count} refs)`);
  }
}

const fail =
  canonicalMismatches.length > 0 ||
  mismatches.length > 0 ||
  robotsIssues.length > 0 ||
  broken.size > 0;

if (fail) process.exit(1);
console.log('PASS  Indexing audit complete');