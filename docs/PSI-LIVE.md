# PageSpeed Insights — live field data

**Target URL:** https://buyleaguecheats.com/

## Attempts (2026-12-12)

| Method | Result |
|--------|--------|
| PSI REST API (`runPagespeed`) | **HTTP 429** — quota exceeded without `PAGESPEED_API_KEY` |
| pagespeed.web.dev (browser) | Analysis did not return scores in automated session (submit UI only) |

## What to run after deploy

1. Open [PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fbuyleaguecheats.com%2F) and run **Mobile** and **Desktop**.
2. Record **Origin** and **URL** CrUX (field) when available, plus lab LCP/FCP/INP/CLS.
3. Optional API (with key):

```bash
curl.exe "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://buyleaguecheats.com/&strategy=mobile&key=YOUR_KEY"
```

## Local lab (not production)

| Label | Mobile perf | Mobile LCP | Mobile FCP | Desktop perf |
|-------|-------------|------------|------------|--------------|
| `fonts-selfhost` | 86 | 3.2 s | 2.1 s | 100 |
| `lcp-400` (400w hero + route fix) | **91** | 3.2 s | 2.1 s | **99** |

See `docs/lighthouse-lcp-400-summary.json`. Run `npm run audit:psi` when `PAGESPEED_API_KEY` is set for **field** CrUX.

Production matches lab only **after** deploy (worker headers + HTML fingerprint). Use `npm run audit:deploy`.