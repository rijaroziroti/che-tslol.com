/**
 * Compare deploy-ready dist vs live production (mobile UA, same origin paths).
 * Output: docs/live-vs-local-perf.json + markdown summary.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const dist = path.join(root, 'dist');
const liveUrl = (process.argv[2] ?? 'https://cheatslol.com/').replace(/\/?$/, '/');
const docs = path.join(root, 'docs');

const MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

function analyzeHtml(html) {
  const heroPreload = html.match(
    /rel="preload" as="image"[^>]+href="([^"]+league-hero[^"]+)"/i,
  );
  const heroFetch = /fetchpriority="high"/i.test(html);
  const cssPreload = html.match(/rel="preload" href="(\/_astro\/[^"]+\.css)"/);
  const cssLinks = [...html.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)"/g)].map((m) => m[1]);
  const lcpImg = html.match(/hero-slide-img[^>]+src="([^"]+)"/);
  return {
    bytes: Buffer.byteLength(html, 'utf8'),
    heroPreloadHref: heroPreload?.[1] ?? null,
    heroFetchPriorityHigh: heroFetch,
    mainCssPreload: cssPreload?.[1] ?? null,
    stylesheetHrefs: cssLinks,
    lcpImgSrc: lcpImg?.[1] ?? null,
    hasCanonical: /rel="canonical"/i.test(html),
    hasJsonLd: /application\/ld\+json/i.test(html),
  };
}

async function probeLive(url) {
  const t0 = performance.now();
  let res;
  try {
    res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': MOBILE_UA, Accept: 'text/html,application/xhtml+xml' },
    });
  } catch (err) {
    return { ok: false, error: err.message };
  }
  const ttfbMs = Math.round(performance.now() - t0);
  const headers = {
    status: res.status,
    contentType: res.headers.get('content-type'),
    contentEncoding: res.headers.get('content-encoding'),
    cacheControl: res.headers.get('cache-control'),
    cfCacheStatus: res.headers.get('cf-cache-status'),
    server: res.headers.get('server'),
    hsts: res.headers.get('strict-transport-security'),
    contentLength: res.headers.get('content-length'),
  };
  const buf = Buffer.from(await res.arrayBuffer());
  const html = buf.toString('utf8').slice(0, 800_000);
  return {
    ok: res.ok,
    url: res.url,
    ttfbMs,
    transferBytes: buf.length,
    headers,
    html: analyzeHtml(html),
  };
}

function readDistHome() {
  const file = path.join(dist, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  return { path: file, ...analyzeHtml(html) };
}

function runLighthouse(label) {
  try {
    execSync(`node scripts/run-lighthouse.mjs ${label}`, {
      cwd: root,
      stdio: 'pipe',
      env: { ...process.env, LH_URL: 'http://127.0.0.1:4173/' },
    });
    const summary = JSON.parse(
      fs.readFileSync(path.join(docs, `lighthouse-${label}-summary.json`), 'utf8'),
    );
    return summary.mobile;
  } catch {
    return null;
  }
}

if (!fs.existsSync(dist)) {
  console.error('Run npm run build first.');
  process.exit(1);
}

const distHome = readDistHome();
const live = await probeLive(liveUrl);

let localLh = null;
if (fs.existsSync(path.join(docs, 'lighthouse-deploy-ready-summary.json'))) {
  localLh = JSON.parse(
    fs.readFileSync(path.join(docs, 'lighthouse-deploy-ready-summary.json'), 'utf8'),
  ).mobile;
}

let livePsi = null;
try {
  const psiPath = path.join(docs, 'psi-summary.json');
  if (fs.existsSync(psiPath)) {
    livePsi = JSON.parse(fs.readFileSync(psiPath, 'utf8'));
  }
} catch {
  /* ignore */
}

const report = {
  generatedAt: new Date().toISOString(),
  liveUrl,
  distHome: {
    htmlBytes: distHome.bytes,
    heroPreloadHref: distHome.heroPreloadHref,
    mainCssPreload: distHome.mainCssPreload,
    stylesheetCount: distHome.stylesheetHrefs.length,
    lcpImgSrc: distHome.lcpImgSrc,
  },
  live,
  metrics: {
    localLab: localLh
      ? {
          source: 'lighthouse-deploy-ready (127.0.0.1:4173, mobile 4× CPU)',
          fcp: localLh.fcp,
          lcp: localLh.lcp,
          si: localLh.si,
          tbt: localLh.tbt,
          cls: localLh.cls,
        }
      : null,
    livePsi: livePsi
      ? {
          source: `PageSpeed API (${livePsi.strategy ?? 'mobile'})`,
          fcp: livePsi.lab?.fcp,
          lcp: livePsi.lab?.lcp,
          si: livePsi.lab?.si ?? '(not in summary — see psi-mobile.json)',
          tbt: livePsi.lab?.tbt,
          cls: livePsi.lab?.cls,
          performanceScore: livePsi.performanceScore,
        }
      : null,
  },
  analysis: [],
};

if (!live.ok) {
  report.analysis.push(`Live fetch failed: HTTP ${live.headers?.status ?? '—'} ${live.error ?? ''}`);
} else {
  const htmlRatio = live.html.bytes / distHome.bytes;
  report.analysis.push(
    `Live HTML ${live.html.bytes} bytes vs dist ${distHome.bytes} bytes (${(htmlRatio * 100).toFixed(0)}% of deploy-ready).`,
  );
  report.analysis.push(`Live TTFB ~${live.ttfbMs}ms, encoding: ${live.headers.contentEncoding ?? 'none'}.`);
  if (live.headers.contentEncoding) {
    report.analysis.push('Compression active on HTML response.');
  } else {
    report.analysis.push('No content-encoding on HTML — ensure Cloudflare Brotli/gzip enabled.');
  }
  if (distHome.heroPreloadHref && live.html.heroPreloadHref) {
    report.analysis.push(
      live.html.heroPreloadHref.includes('league-hero')
        ? 'Hero LCP preload present on live.'
        : 'WARNING: Live operator preload missing or different from dist.',
    );
  }
  if (live.ttfbMs > 600) {
    report.analysis.push('High TTFB on live — check Worker, origin, or cold cache.');
  }
}

fs.mkdirSync(docs, { recursive: true });
fs.writeFileSync(path.join(docs, 'live-vs-local-perf.json'), JSON.stringify(report, null, 2));

const md = [
  '# Live vs local — performance verification',
  '',
  `Generated: ${report.generatedAt}`,
  '',
  '## Delivery (homepage)',
  '',
  '| Signal | Deploy-ready (`dist/`) | Live production |',
  '|--------|-------------------------|-----------------|',
  `| HTML size | ${distHome.bytes} bytes | ${live.html?.bytes ?? '—'} bytes |`,
  `| TTFB | ~0ms (local file / preview) | ${live.ttfbMs ?? '—'}ms |`,
  `| Compression | N/A (preview) | ${live.headers?.contentEncoding ?? '—'} |`,
  `| Cache-Control | static hosting | ${live.headers?.cacheControl ?? '—'} |`,
  `| Hero preload | ${distHome.heroPreloadHref ?? '—'} | ${live.html?.heroPreloadHref ?? '—'} |`,
  `| CSS preload | ${distHome.mainCssPreload ?? '—'} | ${live.html?.mainCssPreload ?? '—'} |`,
  '',
  '## Lighthouse / PSI metrics',
  '',
  '| Metric | Local lab (mobile) | Live PSI (mobile) |',
  '|--------|------------------|-------------------|',
  `| FCP | ${report.metrics.localLab?.fcp ?? '—'} | ${report.metrics.livePsi?.fcp ?? '—'} |`,
  `| LCP | ${report.metrics.localLab?.lcp ?? '—'} | ${report.metrics.livePsi?.lcp ?? '—'} |`,
  `| Speed Index | ${report.metrics.localLab?.si ?? '—'} | ${report.metrics.livePsi?.si ?? '—'} |`,
  `| TBT | ${report.metrics.localLab?.tbt ?? '—'} | ${report.metrics.livePsi?.tbt ?? '—'} |`,
  `| CLS | ${report.metrics.localLab?.cls ?? '—'} | ${report.metrics.livePsi?.cls ?? '—'} |`,
  '',
  '## Notes',
  '',
  ...report.analysis.map((a) => `- ${a}`),
  '',
].join('\n');

fs.writeFileSync(path.join(docs, 'LIVE-VS-LOCAL-PERF.md'), md);
console.log(md);