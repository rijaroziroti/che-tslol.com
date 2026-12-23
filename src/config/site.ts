export const SITE_DOMAIN = 'cheatslol.com';
/** Canonical HTTPS origin for sitemaps, IndexNow, and Search Console */
export const SITE_URL = `https://${SITE_DOMAIN}`;
export const CANONICAL_SITE_ORIGIN = SITE_URL;
/** Site mark (favicon + footer). Regenerate: npm run brand:logos */
export const SITE_LOGO = '/shared-logo.png';
/** Navbar corner mark */
export const SITE_MARK_IMAGE = '/shared-logo.png';
/** Forum sidebar mark */
export const FORUM_LOGO = '/shared-logo.png';
export const PRODUCT_BASE = '/products/league-cheats/';
export const TITLE_PREFIX = 'League of Legends Cheats';
export const SUPPORT_EMAIL = `support@${SITE_DOMAIN}`;
/** Discord invite for support tickets. Override with PUBLIC_DISCORD_URL. */
export const DISCORD_URL =
  (typeof import.meta !== 'undefined' && (import.meta.env.PUBLIC_DISCORD_URL as string | undefined)?.trim()) ||
  'https://discord.gg/Vu85F8auQS';
