# Supporting blog indexation (cannibalization review)

Five long-tail URLs are **indexable** with **self-canonicals** (see `scripts/seo-support-config.mjs`).

| URL | Primary guide | Unique query angle | Decision |
|-----|---------------|-------------------|----------|
| `/blog/undetected-league-cheats/` | `/blog/are-league-cheats-safe/` | “undetected overwatch 2 cheats” + status labels | **Keep indexable** (~1k words) |
| `/blog/league-anti-cheat-undetected/` | same | “anti-cheat undetected” / DICE stack | **Keep indexable** (distinct title & SERP intent) |
| `/blog/league-aimbot-silent-magic-bullet/` | `/blog/aimbot/` | silent aim / magic bullet myths | **Keep indexable** |
| `/blog/league-esp-wallhack/` | `/blog/esp/` | ranked ESP / wallhack + checkout intent | **Keep indexable** |
| `/blog/league-loot-aim/` | `/blog/loot/` | loot ESP + aim combo | **Keep indexable** |

Re-run after content changes:

```bash
npm run build
node scripts/audit-supporting-blogs.mjs
```

Report: `dist/_reports/supporting-blogs-audit.json`