import { t } from '../i18n';
import { DISCORD_URL, SITE_DOMAIN as INDEXNOW_HOST_NAME } from './site';
import { getPageSeoEntry } from './pageSeo';
import { LEAGUE_IMAGE_URLS } from '../data/leagueImageUrls';

export const SITE_ORIGIN = `https://${t.site.domain}`;

export const DEFAULT_OG_IMAGE = LEAGUE_IMAGE_URLS[0];

export const GA_MEASUREMENT_ID = import.meta.env.PUBLIC_GA_MEASUREMENT_ID as string | undefined;

/** @example @cheatleague */
export const TWITTER_SITE = import.meta.env.PUBLIC_TWITTER_SITE as string | undefined;

export const TWITTER_CREATOR = import.meta.env.PUBLIC_TWITTER_CREATOR as string | undefined;

/** Profile URLs for Organization sameAs (social + official brand surfaces — no noindex paths). */
export function getOrganizationSameAs(): string[] {
  const raw = import.meta.env.PUBLIC_ORG_SAME_AS as string | undefined;
  const fromEnv = raw?.trim()
    ? raw
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
    : [];
  const brandSurfaces = [
    DISCORD_URL,
    `${SITE_ORIGIN}/reviews/`,
    `${SITE_ORIGIN}/about/`,
    `${SITE_ORIGIN}/blog/`,
  ];
  return [...new Set([...brandSurfaces, ...fromEnv])];
}

export const INDEXNOW_KEY = import.meta.env.INDEXNOW_KEY as string | undefined;

export function canonicalUrl(pathname: string): string {
  let path = pathname || '/';
  if (!path.startsWith('/')) path = `/${path}`;
  if (path !== '/' && !path.endsWith('/')) path = `${path}/`;
  return `${SITE_ORIGIN}${path}`;
}

export function absoluteAssetUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalized}`;
}

export function resolvePageSeo(pathname: string): { title: string; description: string } {
  const entry = getPageSeoEntry(pathname);
  if (entry) return entry;
  return { title: t.site.title, description: t.site.description };
}

export function pageTitle(keyword: string, brand = t.site.name): string {
  const suffix = ` | ${brand}`;
  const max = 60;
  const full = `${keyword}${suffix}`;
  if (full.length <= max) return full;

  const budget = Math.max(20, max - suffix.length);
  let trimmed = keyword.slice(0, budget).trim();
  const lastSpace = trimmed.lastIndexOf(' ');
  // Never mid-cut a word when appending the brand suffix.
  if (lastSpace > 12) trimmed = trimmed.slice(0, lastSpace).trim();
  return `${trimmed}${suffix}`;
}

/** Keep snippet descriptions readable and within Google's common 150-character target. */
export function fitMetaDescription(input: string, max = 147): string {
  const text = cleanMetaText(input).replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const shortened = text.slice(0, max - 1);
  const boundary = shortened.lastIndexOf(' ');
  return `${shortened.slice(0, boundary > max * 0.65 ? boundary : max - 1).trimEnd()}${String.fromCharCode(8230)}`;
}

/** Normalize game-name casing and keep a branded title inside the 60-character target. */
export function fitMetaTitle(input: string, brand = t.site.name): string {
  const normalized = cleanMetaText(input)
    .replace(/\bleague\b(?!\s+of\s+legends)/gi, 'League of Legends')
    .replace(/\besp\b/gi, 'ESP')
    .replace(/\bhwid\b/gi, 'HWID')
    .replace(/\bobs\b/gi, 'OBS')
    .replace(/\bpc\s+pc\b/gi, 'PC')
    .replace(/\bwindows\s+windows\b/gi, 'Windows')
    .replace(/\s+/g, ' ')
    .trim();
  const suffix = brand ? ` | ${brand}` : '';
  const keywordBudget = Math.max(20, 60 - suffix.length);
  if (normalized.length <= keywordBudget) return `${normalized}${suffix}`;

  let keyword = normalized.slice(0, keywordBudget);
  const lastSpace = keyword.lastIndexOf(' ');
  if (lastSpace > 12) keyword = keyword.slice(0, lastSpace);
  keyword = keyword.replace(/[\s|&:;,–-]+$/g, '').trim();
  while (/\s(?:and|the|a|an|to|with|for|vs|or|on|in|of|before|after|you)$/i.test(keyword)) {
    keyword = keyword.replace(/\s(?:and|the|a|an|to|with|for|vs|or|on|in|of|before|after|you)$/i, '');
  }
  return `${keyword}${suffix}`;
}

function cleanMetaText(input: string): string {
  return input
    .replaceAll('\u00e2\u20ac\u2122', '’')
    .replaceAll('\u00e2\u20ac\u0153', '“')
    .replaceAll('\u00e2\u20ac\u009d', '”')
    .replaceAll('\u00e2\u20ac\u201c', '–')
    .replaceAll('\u00e2\u20ac\u0094', '—')
    .replaceAll('\u00e2\u20ac\u00a6', '…')
    .replaceAll('\u00c2\u00b7', '·');
}

export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;

export const RSS_FEED_PATH = '/rss.xml';

/** Used by IndexNow postbuild script. */
export const INDEXNOW_HOST = INDEXNOW_HOST_NAME;
