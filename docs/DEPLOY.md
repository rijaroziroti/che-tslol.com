# Deploy League of Legends (Cloudflare Worker)

For now, the Astro static build in `dist/` is served by `src/worker.ts` on the account's `workers.dev` URL. `cheatslol.com` will be connected later.

## Build & deploy

```bash
npm ci
npm run build
npx wrangler deploy
```

## Worker settings

In **Cloudflare → Workers & Pages → che-t-league-net → Settings**:

| Variable | Type | Value |
|----------|------|--------|
| `INDEXNOW_KEY` | Secret | Random hex (optional; enables IndexNow on build) |
| `INDEXNOW_HOST` | Plain | `cheatslol.com` (default in `wrangler.toml`) |

Keep the GitHub repository variable `PRODUCTION_DOMAIN_READY` unset until the custom domain is live. This keeps IndexNow submission and live-domain audits off during preview deployment. Once the domain is live, set it to `true` and provide `INDEXNOW_KEY` if wanted.

## Temporary preview URL

- `wrangler.toml` enables `workers_dev = true` and has no custom-domain routes. This avoids Cloudflare zone errors while the domain is disconnected.
- The preview URL has the form `https://che-t-league-net.<account-subdomain>.workers.dev`. Find the exact address in the successful Wrangler deploy output or the Worker dashboard.
- Optionally set the GitHub repository variable `WORKERS_PREVIEW_URL` to that exact URL to enable automated preview smoke tests.
- HTML canonical URLs, sitemap entries and the status-page canonical remain `https://cheatslol.com`, ready for the future domain. Preview requests stay on the preview host.
- When the `cheatslol.com` zone is active in the deployment account, restore the two custom-domain routes and set `PRODUCTION_DOMAIN_READY=true`. Historical page redirects in `public/_redirects` remain available.
