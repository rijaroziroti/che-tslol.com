/** Unique search titles, descriptions (150 chars max), and visible headings by route. */
export interface PageSeoEntry {
  title: string;
  description: string;
  h1: string;
  h2?: string;
}

export const META_DESC_MAX = 150;

export const PAGE_SEO: Record<string, PageSeoEntry> = {
  '/': {
    title: 'League of Legends Cheats | Features & Updates',
    description: 'Explore League of Legends cheat features, product options and live status. Compare tools and read setup details before choosing access.',
    h1: 'League of Legends Cheats', h2: 'Features, Gameplay Tools & Latest Updates',
  },
  '/products/league-cheats/': {
    title: 'Buy League of Legends Cheats | Compare Products',
    description: 'Compare League of Legends cheat tiers and utilities in one place. See features, availability and product details before checkout.',
    h1: 'Buy League of Legends Cheats', h2: 'ESP, Aim Features & Utilities',
  },
  '/products/league-cheats/lite/': {
    title: 'League of Legends ESP Cheats | Lite Tier',
    description: 'See what the League of Legends Lite tier includes, compare its ESP and map options, and check current compatibility before buying.',
    h1: 'League of Legends ESP Cheats for PC',
  },
  '/products/league-cheats/pro/': {
    title: 'League of Legends Pro Cheats | Features & Access',
    description: 'Explore League of Legends Pro features, settings and support. Compare it with Lite and confirm current availability before checkout.',
    h1: 'League of Legends Pro Cheats: Aim Assist & ESP',
  },
  '/products/league-cheats/unlock-all/': {
    title: 'League of Legends Skin Changer | Preview Guide',
    description: 'Learn what the League of Legends skin changer displays on your PC, what other players see, and what to check before getting access.',
    h1: 'League of Legends Skin Changer',
  },
  '/products/league-cheats/hwid-spoofer/': {
    title: 'League of Legends HWID Spoofer | Product Details',
    description: 'Review League of Legends HWID spoofer details, device requirements and support options before deciding whether this product fits your issue.',
    h1: 'League of Legends HWID Spoofer for Hardware Bans',
  },
  '/products/league-cheats/ugc/': {
    title: 'League of Legends Ban Appeal Tools | UGC',
    description: 'See how UGC helps organize a League of Legends appeal, including evidence and case notes. Understand its limits before choosing access.',
    h1: 'League of Legends Ban Appeal & Account Recovery',
  },
  '/products/league-cheats/utilities/': {
    title: 'League of Legends Cheat Utilities | Compare Tools',
    description: 'Compare HWID, UGC and DMA utilities for League of Legends. Find the right product page for your setup or account concern.',
    h1: 'League of Legends Cheat Utilities: Spoofer & Recovery',
  },
  '/products/league-cheats/details/': {
    title: 'League of Legends Cheats Pricing & Access',
    description: 'Review League of Legends cheat tiers, delivery and access steps. Compare Lite and Pro details and check status before checkout.',
    h1: 'League of Legends Cheats Pricing & Checkout', h2: 'Modules included & secure delivery',
  },
  '/blog/': {
    title: 'League of Legends Cheats Blog | Guides & Updates',
    description: 'Browse League of Legends cheat guides on features, setup, patch updates and common questions. Find the next article you need.',
    h1: 'League of Legends Cheats Guides', h2: 'Features, Setup & Updates',
  },
  '/forum/': {
    title: 'League of Legends Cheats Forum | Discussions',
    description: 'Read League of Legends community discussions about setup, product tiers and updates. Browse questions and related guides.',
    h1: 'League of Legends Cheat Forum', h2: 'Community Discussions & Support',
  },
  '/reviews/': {
    title: 'League of Legends Cheats Reviews | Buyer Ratings',
    description: 'Read League of Legends cheat reviews from buyers. Filter ratings and see what people say about setup, features and support.',
    h1: 'League of Legends Cheats Reviews', h2: 'Buyer ratings and feedback',
  },
  '/faq/': {
    title: 'League of Legends Cheats FAQ | Common Questions',
    description: 'Find answers about League of Legends cheat products, setup, access, status and support before you choose a tier or utility.',
    h1: 'League of Legends Cheats FAQ', h2: 'Setup, loader & recovery',
  },
  '/terms/': {
    title: 'Terms of Sale | League of Legends Cheats',
    description: 'Read the terms for digital access, delivery, refunds and support on cheatslol.com before placing an order.',
    h1: 'League of Legends Cheats Terms of Sale',
  },
  '/about/': {
    title: 'About cheatslol.com | League of Legends Guides',
    description: 'Learn how cheatslol.com presents League of Legends product details, guides, status updates and support information.',
    h1: 'About Buy League of Legends Cheats',
  },
  '/status/': {
    title: 'League of Legends Cheat Status | Latest Updates',
    description: 'Check the latest League of Legends product status and update notes before buying or launching. See whether access is available.',
    h1: 'League of Legends Cheats Loader Status',
  },
  '/support/': {
    title: 'League of Legends Cheats Support | Get Help',
    description: 'Get help with League of Legends cheat access, setup, checkout or account questions. Find the right support channel quickly.',
    h1: 'League of Legends Cheats Support & Setup Help', h2: 'Loader & checkout help',
  },
  '/privacy/': {
    title: 'Privacy Policy | cheatslol.com',
    description: 'See how cheatslol.com handles site data, analytics and support information. Read the privacy policy before using the site.',
    h1: 'Privacy Policy',
  },
  '/404/': {
    title: 'Page Not Found | cheatslol.com',
    description: 'That page is unavailable. Explore League of Legends product details, guides, reviews or support from the homepage.',
    h1: 'Page not found',
  },
};

export function normalizeSeoPath(pathname: string): string {
  let path = pathname || '/';
  if (!path.startsWith('/')) path = `/${path}`;
  if (path !== '/' && !path.endsWith('/')) path = `${path}/`;
  return path;
}

export function getPageSeoEntry(pathname: string): PageSeoEntry | undefined {
  return PAGE_SEO[normalizeSeoPath(pathname)];
}

export function getPageH1(pathname: string): string | undefined {
  return getPageSeoEntry(pathname)?.h1;
}

export function getPageH2(pathname: string): string | undefined {
  return getPageSeoEntry(pathname)?.h2;
}
