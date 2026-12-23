import { PRODUCT_BASE } from '../config/site';

/** Normalize internal paths to match trailingSlash: 'always' and canonical URLs. */
export function withTrailingSlash(path: string): string {
  if (!path || path.startsWith('http') || path.startsWith('#') || path.startsWith('mailto:')) {
    return path;
  }
  const [pathname, hash = ''] = path.split('#');
  const normalized = pathname === '/' || pathname.endsWith('/') ? pathname : `${pathname}/`;
  return hash ? `${normalized}#${hash}` : normalized;
}

/** Former /cheats/* URLs → current routes (must match PATH_REDIRECTS targets). */
export const LEGACY_PATH_MAP: Record<string, string> = {
  '/cheats': PRODUCT_BASE,
  '/cheats/': PRODUCT_BASE,
  '/cheats/lite': `${PRODUCT_BASE}lite/`,
  '/cheats/lite/': `${PRODUCT_BASE}lite/`,
  '/cheats/pro': `${PRODUCT_BASE}pro/`,
  '/cheats/pro/': `${PRODUCT_BASE}pro/`,
  '/cheats/elite': PRODUCT_BASE,
  '/cheats/elite/': PRODUCT_BASE,
  '/cheats/compare': '/blog/lite-vs-pro/',
  '/cheats/compare/': '/blog/lite-vs-pro/',
  '/compare': PRODUCT_BASE,
  '/compare/': PRODUCT_BASE,
  '/compare/hwid-vs-new-account': `${PRODUCT_BASE}hwid-spoofer/`,
  '/compare/hwid-vs-new-account/': `${PRODUCT_BASE}hwid-spoofer/`,
  '/compare/cheats-vs-utilities': `${PRODUCT_BASE}utilities/`,
  '/compare/cheats-vs-utilities/': `${PRODUCT_BASE}utilities/`,
  '/compare/safe-setup-checklist': '/blog/are-league-cheats-safe/',
  '/compare/safe-setup-checklist/': '/blog/are-league-cheats-safe/',
  '/contact': '/support/',
  '/contact/': '/support/',
  '/blog/valve-error': '/blog/eac-error/',
  '/blog/valve-error/': '/blog/eac-error/',
  '/blog/anti-cheat-error': '/blog/eac-error/',
  '/blog/anti-cheat-error/': '/blog/eac-error/',
  [`${PRODUCT_BASE}elite`]: PRODUCT_BASE,
  [`${PRODUCT_BASE}elite/`]: PRODUCT_BASE,
};

export function normalizeInternalPath(href: string): string {
  if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('/go/')) {
    return href;
  }

  const hashIndex = href.indexOf('#');
  const rawPath = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : '';

  let pathname = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  pathname = LEGACY_PATH_MAP[pathname] ?? pathname;

  return withTrailingSlash(pathname) + hash;
}

export const ROUTES = {
  home: '/',
  blog: '/blog/',
  forum: '/forum/',
  reviews: '/reviews/',
  products: PRODUCT_BASE,
  productsLite: `${PRODUCT_BASE}lite/`,
  productsPro: `${PRODUCT_BASE}pro/`,
  productsUtilities: `${PRODUCT_BASE}utilities/`,
  faq: '/faq/',
  terms: '/terms/',
  about: '/about/',
  support: '/support/',
  status: '/status/',
  privacy: '/privacy/',
} as const;

export function blogPostPath(slug: string): string {
  return `/blog/${slug}/`;
}

/** @deprecated Use productPath — cheat tier pages live under products. */
export function cheatPath(slug: string): string {
  return productPath(slug);
}

export function productPath(slug: string): string {
  return `${PRODUCT_BASE}${slug}/`;
}
