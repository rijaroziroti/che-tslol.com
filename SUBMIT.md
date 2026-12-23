# Submitting this project (under 100 MB)

Zip **source only**—do not include:

- `node_modules/` (reinstall with `npm install`)
- `dist/` (rebuild with `npm run build`)
- `.astro/`
- `site/`, `temp-source/`, `temp_clone/`, `.agentic-seo-skill/` (leftover / vendor clones)
- `docs/lighthouse-*.json` except `docs/lighthouse-*-summary.json` (huge LH reports)

Verify before upload:

```powershell
cd "c:\Users\Admin\Downloads\cheatslol.com-main\source"
npm run submission:check
```

Typical source tree is under **20 MB**. No single project file exceeds 100 MB.

```powershell
npm install
npm run build
npm run dev   # http://localhost:4321/
```

Default affiliate checkout (Lite / Pro / general “Get access”):  
`https://zadeyo.com/go/RIJA?to=%2Fproducts%2Fleague&sf=zadeyo`

All buy and access paths currently resolve to the League of Legends Zadeyo destination configured in `src/config/checkout-redirects.mjs`.
