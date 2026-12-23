# Performance — lab vs live (root cause)

## Why live PSI showed FCP ~7.5s / LCP ~8.0s while local lab was ~1.5s / ~1.8s

| Factor | Local Lighthouse (`127.0.0.1`) | PageSpeed (production) |
|--------|--------------------------------|-------------------------|
| HTML transfer | Instant / tiny TTFB | Real RTT + download time |
| **`inlineStylesheets: 'always'`** | Parsed quickly on fast CPU | **~485 KB HTML** on one request — dominates Slow 4G |
| CSS | Embedded in HTML | Same — no separate cacheable CSS file |
| Compression | N/A | Brotli/gzip helps, but payload still huge |

**Diagnosis:** LCP element is `img.hero-slide-img` (320w). Image load was fine; **document download + HTML parse** was the bottleneck on live networks. Lighthouse “render delay” on lab pointed at blocking CSS when using `auto`; on live the bigger issue was **oversized HTML**.

## Fix (preserve UI/SEO)

1. **`inlineStylesheets: 'auto'`** — route CSS stays in compressible `/_astro/*.css` files (~51% smaller HTML vs `always` on home).
2. **`cssCodeSplit: false`** — one main CSS request instead of many chunks.
3. **`scripts/finalize-html-perf.mjs`** — `rel=preload` for primary stylesheet on all HTML outputs.
4. Kept: LCP image preload first in `<head>`, Rajdhani preload `media="(min-width: 768px)"`, `site-loader.ts` idle import, hero sync decode, mobile/desktop hero JS split.

**Deploy note:** Live also returned **HTTP 500** during fetch (Dec 2026) — redeploy with current `worker.ts` + fresh `dist/` so assets serve correctly.

## Lighthouse — identical settings (12.6, mobile 4× CPU)

| Label | FCP mobile | LCP mobile | SI mobile | TBT mobile | CLS |
|-------|------------|------------|-----------|------------|-----|
| mobile-opt (inlined CSS, ~485KB HTML) | 1.5 s | 1.8 s | 1.5 s | 60 ms | 0 |
| regressed-before (same) | 1.6 s | 1.9 s | 1.9 s | 310 ms | 0 |
| regressed-after (external CSS, ~234KB HTML) | 1.7 s | 2.3 s | 1.9 s | 180 ms | 0 |
| **final-mobile** (auto + preload + idle JS) | **1.7 s** | **2.3 s** | **1.7 s** | **130 ms** | **0** |

Local lab trades ~0.2–0.5s LCP for **~250KB less HTML** — the correct trade for **live** FCP/LCP. After deploy, expect live metrics closer to lab than the 7.5s / 8.0s inflight build.

Desktop **final-mobile** run: FCP 0.4 s, LCP 0.5 s, TBT **0 ms**, CLS 0.

## Links / 404 (pre-deploy)

```bash
npm run build
node scripts/audit-all-links.mjs   # 65 sitemap URLs + all internal hrefs
```

Latest: **PASS** — no broken internal links; all sitemap paths have `dist` files.

## Re-run

```bash
npm run build && npm run preview -- --port 4173
node scripts/run-lighthouse.mjs final-mobile
```