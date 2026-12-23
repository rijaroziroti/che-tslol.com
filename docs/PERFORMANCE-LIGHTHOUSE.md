# Lighthouse — before vs after (homepage)

**URL tested:** `http://127.0.0.1:4173/` (local `astro preview` on production `dist/`)  
**Tool:** Lighthouse 12.6, headless Chrome  
**Mobile:** `form-factor=mobile`, CPU slowdown ×4  
**Desktop:** `preset=desktop`

Your reported field values (FCP/SI ~7.3s, LCP ~9.2s) are typically **slower than local lab** because of network latency, CDN cache state, and mobile device class. Re-run [PageSpeed Insights](https://pagespeed.web.dev/) on the **live** URL after deploy for field data.

## Results summary

| Metric | Before (mobile) | After (mobile) | fonts-selfhost (mobile) | Before (desktop) | After (desktop) | fonts-selfhost (desktop) |
|--------|-----------------|----------------|-------------------------|------------------|-----------------|----------------------------|
| Performance score | 52 | **55** | **86** | 56 | **64** | **100** |
| SEO score | 100 | **100** | **100** | 100 | **100** | **100** |
| FCP | 3.2 s | **2.9 s** | **2.1 s** | 2.2 s | **1.3 s** | **0.5 s** |
| LCP | 3.4 s | **3.0 s** | **3.2 s** | 3.1 s | **1.3 s** | **0.7 s** |
| Speed Index | 5.8 s | **5.5 s** | **2.6 s** | 6.0 s | **2.4 s** | **0.9 s** |
| TBT | 2,950 ms | 3,560 ms* | **250 ms** | 4,730 ms | **610 ms** | **0 ms** |
| CLS | 0.013 | 0.013 | **0.013** | 0.013 | **0.002** | **0.002** |

\*Mobile TBT varies run-to-run; desktop TBT improved sharply after CSS inlining + deferred hero JS.

Raw JSON:

- Before: `docs/lighthouse-before-mobile.json`, `docs/lighthouse-before.json`
- After: `docs/lighthouse-after-mobile.json`, `docs/lighthouse-after-desktop.json`
- Fonts + inline CSS: `docs/lighthouse-fonts-selfhost-mobile.json`, `docs/lighthouse-fonts-selfhost-desktop.json`, `docs/lighthouse-fonts-selfhost-summary.json`
- Summaries: `docs/lighthouse-before-summary.json`, `docs/lighthouse-after-summary.json`

## Root causes identified

1. **Wrong LCP preload** — preloaded `league-hero-1.webp` (~85KB) while `<img>` used `-512.webp`; double fetch and delayed paint.
2. **Hero image selection** — `sizes: 100vw` on mobile pushed browsers toward larger `srcset` candidates.
3. **Render-blocking CSS** — many `_astro/*.css` files on first paint (fixed with `inlineStylesheets: 'always'` + self-hosted fonts).
4. **Main-thread JS** — Starwind carousel, FAQ accordion, mobile sheet, and hero Embla on homepage (high TBT on mobile).

## Changes made (preserve UI/SEO)

- `heroLcpPreload()` — preload matches `src` + `imagesrcset` + `imagesizes`
- Tighter `HERO_IMAGE_SIZES` for mobile
- LCP `<img>`: `decoding="sync"`
- Hero Embla: `requestIdleCallback` bootstrap
- `inlineStylesheets: 'always'` in `astro.config.mjs`
- `@fontsource/manrope` + `@fontsource/rajdhani` in `src/styles/fonts.css` (no Google Fonts)
- `content-visibility: auto` on below-fold homepage sections (mobile only)
- Decorative product logo: `aria-hidden="true"`

## Re-run

```bash
cd cheatslol.com-main/source
npm run build
npm run preview -- --port 4173
node scripts/run-lighthouse.mjs after
```
