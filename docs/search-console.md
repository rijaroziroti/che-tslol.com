# Search Console workflow (cheatslol.com)

1. Add the **domain** property for `cheatslol.com` in [Google Search Console](https://search.google.com/search-console).
2. Under **Sitemaps**, submit: `https://cheatslol.com/sitemap-index.xml`
3. After deploy, use **URL inspection** on:

| Intent | URL |
|--------|-----|
| Home / buy | `/` |
| Products hub | `/products/league-cheats/` |
| Loader status | `/status/` |
| Safety guide | `/blog/are-league-cheats-safe/` |
| ESP guide | `/blog/esp/` |
| HWID spoofer | `/products/league-cheats/hwid-spoofer/` |

Historical URLs 301 to current League of Legends routes via `public/_redirects`.
