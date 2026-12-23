/**
 * Full technical SEO audit on dist/ — run after `npm run build`.
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const ORIGIN = 'https://cheatslol.com';

const checks = [];

function pass(id, label, detail = '') {
  checks.push({ id, label, ok: true, detail });
}
function fail(id, label, detail = '') {
  checks.push({ id, label, ok: false, detail });
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(full, out);
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function pathnameFromFile(file) {
  const rel = path.relative(dist, file).replace(/\\/g, '/');
  if (rel === '404.html') return '/404/';
  if (rel === 'index.html') return '/';
  const dir = path.dirname(rel);
  return `/${dir}/`;
}

function metaContent(html, name) {
  const m =
    html.match(new RegExp(`<meta\\s+name=["']${name}["'][^>]+content=["']([^"']*)["']`, 'i')) ||
    html.match(new RegExp(`content=["']([^"']*)["'][^>]+name=["']${name}["']`, 'i'));
  return m?.[1] ?? '';
}

function linkHref(html, rel) {
  const m =
    html.match(new RegExp(`<link[^>]+rel=["']${rel}["'][^>]+href=["']([^"']+)["']`, 'i')) ||
    html.match(new RegExp(`href=["']([^"']+)["'][^>]+rel=["']${rel}["']`, 'i'));
  return m?.[1]?.replace(/&amp;/g, '&') ?? '';
}

function loadSitemapPageUrls() {
  const urls = new Set();
  for (const name of fs.readdirSync(dist)) {
    if (!name.startsWith('sitemap') || !name.endsWith('.xml')) continue;
    const raw = fs.readFileSync(path.join(dist, name), 'utf8');
    for (const m of raw.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      try {
        const u = new URL(m[1]);
        if (u.hostname === 'cheatslol.com') urls.add(u.pathname);
      } catch {
        /* skip */
      }
    }
  }
  return urls;
}

if (!fs.existsSync(dist)) {
  fail('build', 'dist/ exists', 'Run npm run build first');
  console.log(JSON.stringify({ checks }, null, 2));
  process.exit(1);
}

const htmlFiles = walkHtml(dist);
const sitemapPaths = loadSitemapPageUrls();
const pathToFile = new Map(htmlFiles.map((f) => [pathnameFromFile(f), f]));

// --- robots.txt ---
const robotsPath = path.join(dist, 'robots.txt');
if (!fs.existsSync(robotsPath)) fail('robots', 'robots.txt published');
else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!/Sitemap:\s*https:\/\/cheat-league\.net\/sitemap-index\.xml/i.test(robots)) {
    fail('robots', 'Sitemap URL uses https://cheatslol.com', 'Wrong or missing Sitemap line');
  } else pass('robots', 'Sitemap directive (HTTPS .net)');
  if (!/Disallow:\s*\/go\//i.test(robots)) fail('robots', 'Disallow /go/ for checkout hops');
  else pass('robots', 'Checkout /go/ disallowed');
  const defaultAgent = robots.split(/User-agent:\s*/i)[1]?.split(/User-agent:/i)[0] ?? '';
  if (/^Disallow:\s*\/\s*$/m.test(defaultAgent.trim())) {
    fail('robots', 'default User-agent: * blocks entire site');
  } else if (/Allow:\s*\//.test(defaultAgent) && /Disallow:\s*\/go\//.test(defaultAgent)) {
    pass('robots', 'default crawlers: Allow /, Disallow /go/ only');
  } else pass('robots', 'robots.txt allows primary content paths');
}

// --- Sitemap index ---
const smIndex = path.join(dist, 'sitemap-index.xml');
if (fs.existsSync(smIndex)) pass('sitemap', 'sitemap-index.xml exists');
else fail('sitemap', 'sitemap-index.xml missing');

let httpUrls = 0;
let indexableCount = 0;
let excludedCount = 0;
const canonicalIssues = [];
const hreflangIssues = [];
const schemaIssues = [];
const imageIssues = [];
const slugIssues = [];
const keywordOnNoindex = [];
const httpCanonical = [];
const ogHttp = [];
const brokenInternal = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const pathname = pathnameFromFile(file);
  const isGo = pathname.startsWith('/go/');
  const is404 = pathname === '/404/';
  const robots = metaContent(html, 'robots');
  const noindex = /noindex/i.test(robots);
  const canonical = linkHref(html, 'canonical');
  const hrefEn = linkHref(html, 'alternate') || '';
  const hreflangEn =
    (html.match(/hreflang=["']en["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/href=["']([^"']+)["'][^>]+hreflang=["']en["']/i))?.[1] ?? '';
  const hreflangXd =
    (html.match(/hreflang=["']x-default["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/href=["']([^"']+)["'][^>]+hreflang=["']x-default["']/i))?.[1] ?? '';

  if (canonical.startsWith('http://')) httpCanonical.push(pathname);
  if (canonical.includes('cheatslol.com') && canonical.startsWith('https://')) {
    /* ok */
  } else if (!isGo && !noindex && canonical && !canonical.startsWith('https://cheatslol.com')) {
    if (isGo) {
      /* external checkout canonical expected */
    } else if (noindex && pathname === '/blog/elite/') {
      /* alternate canonical ok */
    } else if (!canonical.startsWith('http')) {
      canonicalIssues.push(`${pathname}: canonical not absolute HTTPS (${canonical.slice(0, 60)})`);
    }
  }

  const expectedSelf = `${ORIGIN}${pathname === '/' ? '/' : pathname}`;
  const intentionalAlternate =
    pathname === '/blog/elite/' ||
    (noindex && canonical && canonical !== expectedSelf && !isGo);

  if (!noindex && !isGo && !is404) {
    indexableCount++;
    if (canonical !== expectedSelf) {
      canonicalIssues.push(`${pathname}: expected ${expectedSelf}, got ${canonical.slice(0, 80)}`);
    }
  } else {
    excludedCount++;
  }

  if (canonical && !intentionalAlternate && !isGo && canonical !== expectedSelf && !noindex) {
    /* covered above */
  }
  if (noindex && canonical && canonical === expectedSelf && pathname.startsWith('/forum/')) {
    canonicalIssues.push(`${pathname}: thin mirror should canonicalize to primary guide`);
  }

  if (canonical && hreflangEn && hreflangEn.replace(/&amp;/g, '&') !== canonical.replace(/&amp;/g, '&')) {
    hreflangIssues.push(`${pathname}: hreflang en ≠ canonical`);
  }
  if (canonical && hreflangXd && hreflangXd.replace(/&amp;/g, '&') !== canonical.replace(/&amp;/g, '&')) {
    hreflangIssues.push(`${pathname}: hreflang x-default ≠ canonical`);
  }

  if (metaContent(html, 'keywords') && noindex) {
    keywordOnNoindex.push(pathname);
  }

  const ogUrl = (html.match(/property=["']og:url["'][^>]+content=["']([^"']+)["']/i) || [])[1];
  if (ogUrl?.startsWith('http://')) ogHttp.push(pathname);

  const ldScripts = html.match(/<script type="application\/ld\+json">([^<]*)<\/script>/gi) ?? [];
  if (!noindex && !isGo && !is404 && ldScripts.length === 0) {
    schemaIssues.push(`${pathname}: no JSON-LD`);
  }
  for (const block of ldScripts) {
    const json = block.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '');
    if (json.includes('http://cheatleague')) httpUrls++;
    try {
      const data = JSON.parse(json);
      if (!data['@context']?.includes('schema.org')) {
        schemaIssues.push(`${pathname}: invalid @context`);
      }
      if (!data['@type']) schemaIssues.push(`${pathname}: missing @type`);
    } catch {
      schemaIssues.push(`${pathname}: invalid JSON-LD parse`);
    }
  }

  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of imgs) {
    const altM = tag.match(/\balt=["']([^"']*)["']/i);
    if (!altM) imageIssues.push(`${pathname}: img missing alt`);
    else if (altM[1] === '' && !/\baria-hidden=["']true["']/i.test(tag)) {
      imageIssues.push(`${pathname}: empty alt without aria-hidden`);
    }
  }

  if (pathname !== '/' && !pathname.endsWith('/') && !is404) {
    slugIssues.push(pathname);
  }
  if (pathname.includes('_') || pathname.includes('%20')) {
    slugIssues.push(`${pathname}: non-friendly slug`);
  }

  const SKIP_HREF =
    /^\/(?:_astro\/|images\/|favicon|apple-touch|android-chrome|logo|rss\.xml|sitemap|site\.webmanifest|.*\.(?:css|js|png|webp|svg|ico|xml|json|woff2?|txt))(?:\/|$)/i;

  for (const m of html.matchAll(/href=["'](\/[^"'#?]+)["']/g)) {
    let href = m[1];
    const probe = href.endsWith('/') ? href : `${href}/`;
    if (href.startsWith('/go/')) continue;
    if (SKIP_HREF.test(href) || SKIP_HREF.test(probe)) continue;
    if (!href.endsWith('/')) href = `${href}/`;
    if (!pathToFile.has(href) && href !== '/404/') {
      brokenInternal.push(`${pathname} → ${href}`);
    }
  }
}

// Indexable vs sitemap
const indexableNotInSm = [];
for (const [pathname, file] of pathToFile) {
  const html = fs.readFileSync(file, 'utf8');
  if (/noindex/i.test(metaContent(html, 'robots'))) continue;
  if (pathname.startsWith('/go/') || pathname === '/404/') continue;
  if (!sitemapPaths.has(pathname)) indexableNotInSm.push(pathname);
}

const smExcludedInDist = [...sitemapPaths].filter((p) => !pathToFile.has(p));

// Aggregate results
if (httpCanonical.length === 0) pass('https', 'Canonical URLs use HTTPS');
else fail('https', 'No HTTP canonicals', httpCanonical.slice(0, 5).join('; '));

if (ogHttp.length === 0) pass('https', 'og:url uses HTTPS');
else fail('https', 'HTTP og:url found', ogHttp.join(', '));

if (httpUrls === 0) pass('schema', 'JSON-LD URLs use HTTPS origin');
else fail('schema', 'HTTP URLs inside JSON-LD', String(httpUrls));

if (canonicalIssues.length === 0) pass('canonical', 'Self-referencing canonicals on indexable pages');
else fail('canonical', 'Canonical mismatches', `${canonicalIssues.length}: ${canonicalIssues.slice(0, 3).join(' | ')}`);

if (hreflangIssues.length === 0) pass('hreflang', 'hreflang en & x-default match canonical (single-locale)');
else fail('hreflang', 'hreflang accuracy', hreflangIssues.slice(0, 5).join('; '));

if (schemaIssues.length === 0) pass('schema', 'JSON-LD present & valid on content pages');
else fail('schema', 'JSON-LD gaps/errors', `${schemaIssues.length} — ${schemaIssues.slice(0, 4).join('; ')}`);

if (imageIssues.length === 0) pass('images', 'img alt attributes (or decorative aria-hidden)');
else fail('images', 'Image alt issues', `${imageIssues.length}: ${imageIssues.slice(0, 5).join('; ')}`);

if (slugIssues.length === 0) pass('urls', 'Trailing-slash URL structure & friendly slugs');
else fail('urls', 'URL structure', slugIssues.join(', '));

if (brokenInternal.length === 0) pass('crawl', 'Internal links resolve in dist');
else fail('crawl', 'Broken internal links', `${brokenInternal.length} e.g. ${brokenInternal.slice(0, 3).join('; ')}`);

if (indexableNotInSm.length === 0) pass('sitemap', 'All indexable HTML URLs in sitemap');
else fail('sitemap', 'Indexable pages missing from sitemap', indexableNotInSm.join(', '));

if (smExcludedInDist.length === 0 || smExcludedInDist.every((p) => p.includes('sitemap'))) {
  pass('sitemap', 'Sitemap URLs match built routes (section XML only)');
} else {
  fail('sitemap', 'Sitemap lists missing HTML', smExcludedInDist.filter((p) => !p.includes('.xml')).join(', '));
}

if (keywordOnNoindex.length === 0) pass('keywords', 'No meta keywords on noindex pages');
else fail('keywords', 'meta keywords on noindex pages (removed per best practice)', keywordOnNoindex.join(', '));

pass('index', 'Indexability summary', `${indexableCount} indexable, ${excludedCount} excluded/noindex in ${htmlFiles.length} HTML files`);

const report = {
  generatedAt: new Date().toISOString(),
  origin: ORIGIN,
  htmlFiles: htmlFiles.length,
  sitemapPathCount: sitemapPaths.size,
  indexableCount,
  excludedCount,
  checks,
};

const out = path.join(process.cwd(), 'docs', 'technical-seo-audit.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(report, null, 2));

const failed = checks.filter((c) => !c.ok);
console.log(`Technical SEO: ${checks.length} checks, ${failed.length} failed`);
for (const c of checks) {
  console.log(`${c.ok ? '✓' : '✗'} ${c.label}${c.detail ? ` — ${c.detail}` : ''}`);
}
process.exit(failed.length ? 1 : 0);
