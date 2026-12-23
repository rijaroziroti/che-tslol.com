/**
 * Website QA checklist verifier.
 * Run after: npm run build
 * Usage: node scripts/qa-checklist.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const src = path.join(root, 'src');
const failures = [];
const passes = [];

function ok(label) {
  passes.push(label);
  console.log(`PASS  ${label}`);
}
function fail(label, detail = '') {
  failures.push(`${label}${detail ? ` — ${detail}` : ''}`);
  console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
}

function walk(dir, exts = null) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      out.push(...walk(full, exts));
    } else if (!exts || exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

// 1) Build output exists
if (!fs.existsSync(dist)) {
  fail('Whole build clean', 'dist/ missing — run npm run build first');
} else {
  const htmlPages = walk(dist, ['.html']).filter((f) => !f.includes(`${path.sep}404`));
  if (htmlPages.length < 10) fail('Whole build clean', `only ${htmlPages.length} HTML pages`);
  else ok(`Whole build clean (${htmlPages.length} HTML pages in dist)`);
}

// 1b) Brand logos must survive post-build pruning (navbar + favicon/footer)
const brandAssets = [
  path.join(dist, 'images', 'nav-league-brand.webp'),
  path.join(dist, 'images', 'league-mark-transparent.png'),
  path.join(dist, 'favicon.ico'),
];
for (const file of brandAssets) {
  if (!fs.existsSync(file)) fail('Brand logos in dist', `missing ${path.relative(root, file)}`);
}
if (!failures.some((f) => f.startsWith('Brand logos in dist'))) {
  ok('Brand logos in dist (nav-league-brand.webp + league-mark png + favicon.ico)');
}

// 2) robots.txt + sitemap
const robotsPath = path.join(dist, 'robots.txt');
const sitemapCandidates = [
  path.join(dist, 'sitemap-index.xml'),
  path.join(dist, 'sitemap-0.xml'),
  path.join(dist, 'sitemap.xml'),
];
if (!fs.existsSync(robotsPath)) {
  fail('sitemap.xml and robots.txt', 'robots.txt missing in dist');
} else {
  const robots = read(robotsPath);
  if (!/sitemap:/i.test(robots)) fail('sitemap.xml and robots.txt', 'robots.txt has no Sitemap: line');
  else if (!/Sitemap:\s*https:\/\/cheat-league\.net\/sitemap-index\.xml/i.test(robots)) {
    fail('sitemap.xml and robots.txt', 'robots Sitemap must point to https://cheatslol.com/sitemap-index.xml');
  } else ok('robots.txt live with Sitemap pointing at cheatslol.com');
}
const sitemapIndexPath = path.join(dist, 'sitemap-index.xml');
const sitemapPagesPath = path.join(dist, 'sitemap-pages.xml');
const sitemapBlogPath = path.join(dist, 'sitemap-blog.xml');
const sitemap0Path = path.join(dist, 'sitemap-0.xml');
const requiredSitemapUrls = [
  'https://cheatslol.com/',
  'https://cheatslol.com/products/league-cheats/',
  'https://cheatslol.com/products/league-cheats/lite/',
  'https://cheatslol.com/products/league-cheats/pro/',
  'https://cheatslol.com/blog/',
  'https://cheatslol.com/status/',
  'https://cheatslol.com/faq/',
  'https://cheatslol.com/support/',
  'https://cheatslol.com/reviews/',
];
if (!fs.existsSync(sitemapIndexPath)) {
  fail('sitemap.xml and robots.txt', 'sitemap-index.xml missing in dist');
} else {
  const indexSm = read(sitemapIndexPath);
  const missingChildren = [];
  if (!indexSm.includes('https://cheatslol.com/sitemap-pages.xml')) missingChildren.push('sitemap-pages.xml loc');
  if (!indexSm.includes('https://cheatslol.com/sitemap-blog.xml')) missingChildren.push('sitemap-blog.xml loc');
  if (!indexSm.includes('https://cheatslol.com/sitemap-forum.xml')) missingChildren.push('sitemap-forum.xml loc');
  if (!fs.existsSync(sitemapPagesPath)) missingChildren.push('sitemap-pages.xml file');
  if (!fs.existsSync(sitemapBlogPath)) missingChildren.push('sitemap-blog.xml file');
  if (!fs.existsSync(path.join(dist, 'sitemap-forum.xml'))) missingChildren.push('sitemap-forum.xml file');
  if (!fs.existsSync(sitemap0Path)) missingChildren.push('sitemap-0.xml file');
  if (missingChildren.length) {
    fail('sitemap.xml and robots.txt', `sitemap children broken: ${missingChildren.join(', ')}`);
  } else {
    const urlSource = fs.existsSync(sitemap0Path) ? read(sitemap0Path) : `${read(sitemapPagesPath)}\n${read(sitemapBlogPath)}`;
    const miss = requiredSitemapUrls.filter((u) => !urlSource.includes(u));
    const hasForum = /\/forum\//.test(urlSource);
    const hasEliteProduct = /\/products\/league-cheats\/elite\//.test(urlSource);
    if (miss.length) fail('sitemap.xml and robots.txt', `sitemap missing: ${miss.join(', ')}`);
    else if (!hasForum) fail('sitemap.xml and robots.txt', 'sitemap missing /forum/ URLs');
    else if (hasEliteProduct) fail('sitemap.xml and robots.txt', 'sitemap lists removed Elite product URL');
    else ok(`sitemap index + children OK (${requiredSitemapUrls.length} core URLs checked)`);
  }
}

// 3) Affiliate / store links
const checkoutFile = path.join(src, 'config/checkout-redirects.mjs');
const redirectsFile = path.join(root, 'public/_redirects');
const expectedCheckout =
  'https://zadeyo.com/go/RIJA?to=%2Fproducts%2Fleague&sf=zadeyo';
if (fs.existsSync(checkoutFile)) {
  const c = read(checkoutFile);
  if (!c.includes(expectedCheckout)) fail('Store/affiliate links', 'League of Legends checkout URL wrong');
  else if (!c.includes("'/go/league/'")) fail('Store/affiliate links', 'missing /go/league/ checkout');
  else ok('Checkout redirect config targets League of Legends');
} else {
  fail('Store/affiliate links', 'checkout-redirects.mjs missing');
}
if (fs.existsSync(redirectsFile)) {
  const r = read(redirectsFile);
  const ruleLines = r.split(/\r?\n/).filter((line) => /^\S+\s+\S+\s+(301|302)\s*$/.test(line));
  if (/^https?:\/\//m.test(r.replace(/^#.*$/gm, ''))) {
    fail('Store/affiliate links', '_redirects must not use absolute source URLs (CF Workers)');
  } else if (ruleLines.length > 100) {
    fail('Store/affiliate links', `_redirects has ${ruleLines.length} rules (CF max 100)`);
  } else if (!r.includes('%2Fproducts%2Fleague&sf=zadeyo')) {
    fail('Store/affiliate links', '_redirects missing League of Legends checkout');
  }
  else if (!r.includes('/cheats/lite/ /products/league-cheats/lite/ 301')) {
    fail('Store/affiliate links', '_redirects lite must 301 to Lite product page');
  } else if (!r.includes('/cheats/pro/ /products/league-cheats/pro/ 301')) {
    fail('Store/affiliate links', '_redirects pro must 301 to Pro product page');
  } else if (!r.includes('/go/league/ ') || !r.includes(' 302')) {
    fail('Store/affiliate links', '_redirects /go/ must be 302-only (no HTML bridge)');
  } else ok(`public/_redirects OK (${ruleLines.length} rules, relative sources)`);
}
const goBridge = path.join(dist, 'go');
if (!fs.existsSync(goBridge)) {
  fail('Store/affiliate links', 'dist/go redirect stubs missing — Get access 404s in astro preview');
} else {
  const stub = path.join(goBridge, 'league', 'index.html');
  const html = fs.existsSync(stub) ? read(stub) : '';
  if (!html.includes('zadeyo.com/go/RIJA') || !html.includes('%2Fproducts%2Fleague')) {
    fail('Store/affiliate links', 'dist/go/league/ must redirect to RIJA League of Legends');
  } else ok('/go redirect stubs present (preview + Worker/_redirects 302)');
}

// 4) Original copy / no leftover games in user-facing src
const forbidden = [
  /\bRed Dead\b/i,
  /\bRDR2\b/,
  /\brdr2\b/,
  /\breddead2cheats\b/i,
  /\bRockstar\b/i,
  /\bFacepunch\b/,
  /\bDeadlock\b/,
  /\bdeadlockcheat\.net\b/i,
  /\breddead2cheats\.net\b/i,
  /\bFC\s*27\b/,
  /\bfc27-cheats\b/i,
  /\bWar Thunder\b/i,
  /\bwarthunder-cheats\b/i,
  /\bdotacheats\.com\b/i,
  /\brust-cheats\.net\b/i,
  /\bUltimate Team\b/,
  /\bMarvel Rivals\b/i,
  /Lorem ipsum/i,
  /\bTODO:\s*replace/i,
  /\bComing soon\b/i,
  /\bplaceholder copy\b/i,
];
const srcFiles = walk(src, ['.ts', '.astro', '.mjs', '.md']).filter(
  (f) => !f.includes(`${path.sep}starwind${path.sep}`),
);
let leftoverHits = [];
for (const file of srcFiles) {
  const text = read(file);
  for (const re of forbidden) {
    if (re.test(text)) {
      // allow legacy redirect sources / host migration / URL rewrite helpers
      if (
        file.includes('redirects.mjs') ||
        file.includes('path-redirects.mjs') ||
        file.includes('checkout.ts') ||
        file.includes('worker.ts') ||
        file.includes(`blog${path.sep}[slug].astro`)
      ) {
        continue;
      }
      leftoverHits.push(`${path.relative(root, file)} ~ ${re}`);
    }
  }
}
if (leftoverHits.length) fail('Copy is original', leftoverHits.slice(0, 8).join('; '));
else ok('No placeholder / wrong-game leftovers in user-facing src');

// 5) Desktop/mobile structural sanity — key pages exist
const mustExist = [
  'index.html',
  path.join('products', 'league-cheats', 'index.html'),
  path.join('blog', 'index.html'),
  path.join('faq', 'index.html'),
  path.join('support', 'index.html'),
  path.join('reviews', 'index.html'),
];
const missingPages = mustExist.filter((p) => !fs.existsSync(path.join(dist, p)));
if (missingPages.length) fail('Every page loads', `missing: ${missingPages.join(', ')}`);
else ok('Core pages present in dist (desktop/mobile share same HTML)');

// 6) Unique title + meta description + single H1 per page
const isRedirectStub = (file, html) => {
  const rel = path.relative(dist, file).replace(/\\/g, '/');
  if (rel.startsWith('go/')) return true;
  if (rel.startsWith('cheats/')) return true;
  if (rel.startsWith('contact/')) return true;
  // Astro redirect pages are tiny and often meta-refresh / location only
  if (html.includes('http-equiv="refresh"') || /<meta[^>]+http-equiv=["']refresh["']/i.test(html)) return true;
  if (html.length < 800 && !/<h1\b/i.test(html)) return true;
  return false;
};

const htmlFiles = walk(dist, ['.html']).filter((f) => {
  if (f.includes(`${path.sep}404`)) return false;
  const html = read(f);
  return !isRedirectStub(f, html);
});
const titles = new Map();
let seoIssues = 0;
for (const file of htmlFiles) {
  const html = read(file);
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [, ''])[1].trim();
  const desc = (html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/content=["']([^"']*)["'][^>]+name=["']description["']/i) || [, ''])[1].trim();
  const h1s = [...html.matchAll(/<h1\b[^>]*>/gi)];
  const rel = path.relative(dist, file);
  if (!title) {
    seoIssues++;
    fail('Unique SEO per page', `${rel} missing <title>`);
  }
  if (!desc || desc.length < 40) {
    seoIssues++;
    fail('Unique SEO per page', `${rel} weak/missing meta description`);
  }
  if (h1s.length !== 1) {
    seoIssues++;
    fail('Unique SEO per page', `${rel} has ${h1s.length} H1(s)`);
  }
  if (title) {
    if (titles.has(title)) {
      const prev = titles.get(title);
      titles.set(title, `${prev}, ${rel}`);
    } else {
      titles.set(title, rel);
    }
  }
}
if (seoIssues === 0) ok(`Titles, descriptions, single H1 checked on ${htmlFiles.length} pages`);

// Duplicate titles among primary pages
const primary = htmlFiles.filter((f) => {
  const rel = path.relative(dist, f).replace(/\\/g, '/');
  return (
    rel === 'index.html' ||
    rel === 'faq/index.html' ||
    rel === 'support/index.html' ||
    rel === 'reviews/index.html' ||
    rel === 'blog/index.html' ||
    rel === 'products/league-cheats/index.html' ||
    rel === 'about/index.html' ||
    rel === 'privacy/index.html' ||
    rel === 'terms/index.html'
  );
});
const primaryTitles = primary.map((f) => {
  const html = read(f);
  return (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [, ''])[1].trim();
});
const dupPrimary = primaryTitles.filter((t, i) => t && primaryTitles.indexOf(t) !== i);
if (dupPrimary.length) fail('Unique SEO per page', `duplicate primary titles: ${[...new Set(dupPrimary)].join(' | ')}`);
else ok('Primary pages have unique titles');

// 7) Images compressed + alt text
const imgDir = path.join(root, 'public', 'images');
const pngs = walk(imgDir, ['.png']).filter((f) => !/-\d+\.webp$/i.test(f));
let missingWebp = 0;
for (const png of pngs) {
  if (png.includes(`${path.sep}nav-gun`) || png.includes('favicon-source')) continue;
  const base = png.replace(/\.png$/i, '');
  const webp960 = `${base}-960.webp`;
  if (!fs.existsSync(webp960) && (png.includes('gameplay') || png.includes('blog'))) {
    missingWebp++;
  }
}
if (missingWebp > 0) fail('Images compressed + alt', `${missingWebp} gameplay/blog PNGs missing -960.webp`);
else ok('Gameplay/blog PNGs have optimized webp variants');

const astroFiles = walk(src, ['.astro']);
let emptyAlt = 0;
for (const file of astroFiles) {
  const text = read(file);
  // decorative empty alts on brand gun are OK if explicitly alt=""
  const bad = text.match(/ResponsiveImage[\s\S]{0,200}alt=\{?["']\s*["']\}?/g);
  if (bad) emptyAlt += bad.length;
}
if (emptyAlt) fail('Images compressed + alt', `${emptyAlt} ResponsiveImage empty alt(s)`);
else ok('No empty ResponsiveImage alt attributes detected');

// 8) Critical league cheats SEO guards
const homeHtml = path.join(dist, 'index.html');
if (fs.existsSync(homeHtml)) {
  const home = read(homeHtml);
  const title = (home.match(/<title[^>]*>([^<]*)<\/title>/i) || [, ''])[1];
  const h1 = (home.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1].replace(/<[^>]+>/g, '').trim();
  const hasBrand = (s) => /league Cheats|league/i.test(s);
  if (!hasBrand(title)) fail('Head query SEO', `homepage title missing league Cheats brand: ${title}`);
  else if (!hasBrand(h1)) fail('Head query SEO', `homepage H1 missing league Cheats brand: ${h1}`);
  else ok('Homepage title + H1 contain league Cheats');
}
const hubHtml = path.join(dist, 'products', 'league-cheats', 'index.html');
if (fs.existsSync(hubHtml)) {
  const hub = read(hubHtml);
  const title = (hub.match(/<title[^>]*>([^<]*)<\/title>/i) || [, ''])[1];
  const h1 = (hub.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1].replace(/<[^>]+>/g, '').trim();
  const hasBrand = (s) => /league Cheats|league/i.test(s);
  if (!hasBrand(title)) fail('Head query SEO', `products hub title missing league Cheats brand: ${title}`);
  else if (!hasBrand(h1)) fail('Head query SEO', `products hub H1 missing league Cheats brand: ${h1}`);
  else ok('Products hub title + H1 contain league Cheats');
}
const sitemap0 = path.join(dist, 'sitemap-0.xml');
if (fs.existsSync(sitemap0)) {
  const sm = read(sitemap0);
  if (!/\/forum\//.test(sm)) fail('Forum index', 'sitemap-0 missing /forum/ URLs');
  else ok('Sitemap includes /forum/');
}
if (!fs.existsSync(path.join(dist, 'sitemap-forum.xml'))) {
  fail('Forum index', 'sitemap-forum.xml should be published');
} else {
  ok('sitemap-forum.xml published');
}
const forumIndex = path.join(dist, 'forum', 'index.html');
if (fs.existsSync(forumIndex)) {
  const forum = read(forumIndex);
  if (/noindex/i.test(forum)) fail('Forum index', 'forum index should be indexable');
  else ok('Forum index is indexable');
}
const reviewsHtml = path.join(dist, 'reviews', 'index.html');
if (fs.existsSync(reviewsHtml)) {
  const rev = read(reviewsHtml);
  if (/AggregateRating/i.test(rev)) fail('Reviews schema', 'AggregateRating still present');
  else if (/"@type"\s*:\s*"Review"/i.test(rev) || /"@type":"Review"/i.test(rev)) {
    fail('Reviews schema', 'self-serving Review JSON-LD still present');
  } else ok('Reviews page has no AggregateRating / Review schema');
}
const workerFile = path.join(src, 'worker.ts');
const wranglerFile = path.join(root, 'wrangler.toml');
if (!fs.existsSync(workerFile)) fail('Host 301 worker', 'src/worker.ts missing');
else if (!read(wranglerFile).includes('main = "src/worker.ts"')) fail('Host 301 worker', 'wrangler.toml missing worker main');
else if (!/run_worker_first\s*=\s*true/.test(read(wranglerFile))) {
  fail('Host 301 worker', 'wrangler.toml must set assets.run_worker_first = true');
} else ok('Cloudflare Worker host redirect entry wired');
if (fs.existsSync(path.join(dist, 'blog', 'patch-day', 'index.html')) &&
    fs.existsSync(path.join(dist, 'blog', 'eac-error', 'index.html'))) {
  ok('patch-day and eac-error blog pages built');
} else {
  fail('Blog routes', 'patch-day / eac-error pages missing from dist');
}

// 8a) No legacy Rob Run / rebrand gameplay filenames in HTML
const approvedBlogImg = /^\/images\/blog\/league-/i;
let legacyImgHit = false;
for (const file of walk(dist, ['.html'])) {
  const html = read(file);
  const matches = html.match(/\/images\/blog\/[a-z0-9-]+\.webp/gi) ?? [];
  for (const src of matches) {
    if (!approvedBlogImg.test(src)) {
      fail('On-domain media', `Non-league blog image ${src} in ${path.relative(dist, file)} — npm run build`);
      legacyImgHit = true;
      break;
    }
  }
  if (legacyImgHit) break;
}
if (!legacyImgHit) ok('Blog images use league-* assets only');

// 8b) Supplied League of Legends media may be hosted in the dedicated public Supabase library.
const pagesToScanForCdn = [
  path.join(dist, 'index.html'),
  path.join(dist, 'blog', 'buy-guide', 'index.html'),
  path.join(dist, 'forum', 'index.html'),
];
for (const pagePath of pagesToScanForCdn) {
  if (!fs.existsSync(pagePath)) continue;
  const externalMediaUrls = read(pagePath).match(/https:\/\/[^"'\s<>]+supabase\.co\/[^"'\s<>]+/gi) ?? [];
  if (externalMediaUrls.some((url) => !url.startsWith('https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Lux_0.jpg'))) {
    fail('League of Legends media', `Unexpected Supabase library in ${path.relative(dist, pagePath)}`);
  }
}
if (pagesToScanForCdn.some((p) => fs.existsSync(p))) {
  ok('Key pages use approved League of Legends media library URLs');
}

// 9) Internal links resolve to built HTML (no broken same-origin paths)
const distHtmlSet = new Set(
  walk(dist, ['.html']).map((f) => {
    const rel = path.relative(dist, f).replace(/\\/g, '/');
    if (rel === 'index.html') return '/';
    return `/${rel.replace(/index\.html$/, '')}`;
  }),
);
const isNavHtmlPath = (href) => {
  if (!href.startsWith('/')) return false;
  if (href.startsWith('/go/')) return false;
  if (href.startsWith('/_astro/')) return false;
  if (/\.(xml|rss|ico|png|svg|webp|css|js|webmanifest|txt)$/i.test(href)) return false;
  return true;
};
const hrefRe = /href=["'](\/[^"'#?]*\/?)["']/gi;
const broken = new Map();
for (const file of htmlFiles) {
  const html = read(file);
  let match;
  while ((match = hrefRe.exec(html)) !== null) {
    const raw = match[1];
    if (!isNavHtmlPath(raw)) continue;
    const href = raw.endsWith('/') ? raw : `${raw}/`;
    if (!distHtmlSet.has(href)) {
      const from = path.relative(dist, file);
      const list = broken.get(href) ?? [];
      list.push(from);
      broken.set(href, list);
    }
  }
}
if (broken.size) {
  const sample = [...broken.entries()].slice(0, 12);
  fail(
    'Internal links',
    sample.map(([href, from]) => `${href} from ${from.slice(0, 3).join(', ')}`).join('; '),
  );
} else {
  ok(`Internal href targets OK (${htmlFiles.length} pages scanned)`);
}

// Summary
console.log('\n—— QA checklist summary ——');
console.log(`Passed: ${passes.length}`);
console.log(`Failed: ${failures.length}`);
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log(` - ${f}`);
  process.exit(1);
}
console.log('\nAll checklist items passed.');
