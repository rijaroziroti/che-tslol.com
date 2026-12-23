# Live vs local — performance verification

**Deploy-ready build:** `inlineStylesheets: auto` + `cssCodeSplit: false` + `finalize-html-perf.mjs`  
**Homepage HTML (dist):** ~234 KB (external CSS, not ~485 KB inlined)

## Environment limits (this audit run)

| Check | Result |
|-------|--------|
| DNS / fetch `buyleaguecheats.com` | **Unreachable** from build agent (DNS resolution failed) |
| PageSpeed Insights API | **HTTP 429** without `PAGESPEED_API_KEY` |

Run on your machine after deploy:

```bash
npm run build
npm run preview -- --port 4173
node scripts/run-lighthouse.mjs agentic-verify
npm run audit:psi          # needs PAGESPEED_API_KEY in .env
npm run audit:live         # fetch live HTML headers + sizes
```

## Lighthouse — identical settings (12.6, mobile 4× CPU, `127.0.0.1:4173`)

| Metric | Local mobile (`agentic-verify`) | Local desktop |
|--------|----------------------------------|---------------|
| **FCP** | 1.8 s | 0.4 s |
| **LCP** | 2.6 s | 0.5 s |
| **Speed Index** | 1.8 s | 1.0 s |
| **TBT** | **0 ms** | 10 ms |
| **CLS** | **0** | **0** |
| Performance | 96 | 100 |
| SEO | 100 | 100 |

Earlier **deploy-ready** mobile run: FCP 1.7 s, LCP 2.3 s, SI 1.8 s, TBT 50 ms, CLS 0 (same tool, run variance).

## Live PSI (production) — fill after deploy

| Metric | Local lab | Live PSI (mobile) |
|--------|-----------|-------------------|
| FCP | ~1.7–1.8 s | *Run `npm run audit:psi`* |
| LCP | ~2.3–2.6 s | *Run `npm run audit:psi`* |
| Speed Index | ~1.8 s | *see `psi-summary.json` → lab.si* |
| TBT | 0–50 ms | *see `psi-summary.json`* |
| CLS | 0 | *see `psi-summary.json`* |

## What deploy-ready fixes for live (vs old ~7.5s FCP)

- **Smaller HTML** (~234 KB vs ~485 KB when CSS was fully inlined) — faster download on real networks.
- **Compressible CSS** at `/_astro/*.css` with **preload** (build step).
- **LCP image** preload first in `<head>`, `fetchpriority="high"`, 320w `src`.
- **Worker** `stale-while-revalidate` on HTML for repeat visits.

## Delivery checklist (live)

After deploy, `npm run audit:live` should show:

- HTTP **200** on `/`
- `content-encoding: br` or `gzip`
- `cache-control` with `max-age` + `stale-while-revalidate`
- Hero preload URL matches `league-hero-1-320.webp`
- Main CSS preload `/_astro/...css`

JSON: `docs/live-vs-local-perf.json` (updated each run).