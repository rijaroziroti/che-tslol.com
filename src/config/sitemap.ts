import type { SitemapItem } from '@astrojs/sitemap';
import { blogPosts, getEffectivePublishDate } from '../data/blog';
import { isBlogSeoAlias } from './blogSeoIndex';
import { forumPosts, isThinForumMirror } from '../data/forum';
import { CATALOG_SLUGS } from '../data/products';
import { PRODUCT_BASE } from './site';
import { parseBlogDate } from '../utils/schema';

const blogLastmod = new Map(
  blogPosts.map((post) => [`/blog/${post.slug}/`, parseBlogDate(getEffectivePublishDate(post))] as const),
);

const catalogProductPaths = new Set(
  CATALOG_SLUGS.map((slug) => `${PRODUCT_BASE}${slug}/`),
);

/** Static product routes that are not dynamic [slug] pages but are full indexable content. */
const extraProductPaths = new Set([
  `${PRODUCT_BASE}details/`,
]);

function pathnameFromUrl(url: string): string {
  const path = new URL(url).pathname;
  return path.endsWith('/') ? path : `${path}/`;
}

export function sitemapSerialize(item: SitemapItem): SitemapItem | undefined {
  const path = pathnameFromUrl(item.url);

  if (path.includes('/404') || path.startsWith('/go/') || path.includes('/rss.xml')) {
    return undefined;
  }

  // Keep hub + catalog product detail pages only (see CATALOG_SLUGS).
  if (
    path.startsWith(PRODUCT_BASE) &&
    path !== PRODUCT_BASE &&
    path !== `${PRODUCT_BASE}utilities/` &&
    !catalogProductPaths.has(path) &&
    !extraProductPaths.has(path)
  ) {
    return undefined;
  }

  const canonical = new URL(item.url);
  if (canonical.pathname !== '/' && !canonical.pathname.endsWith('/')) {
    canonical.pathname = `${canonical.pathname}/`;
  }
  item.url = canonical.href;

  // Only stamp lastmod when we have a real content date — never the build day.
  delete item.lastmod;

  if (path === '/') {
    item.priority = 1;
    item.changefreq = 'weekly';
    return item;
  }

  if (path === '/blog/') {
    item.priority = 0.7;
    item.changefreq = 'weekly';
    return item;
  }

  if (path.startsWith('/forum/')) {
    if (path !== '/forum/') {
      const slug = path.replace(/^\/forum\//, '').replace(/\/$/, '');
      const thread = forumPosts.find((p) => p.slug === slug);
      if (thread && isThinForumMirror(thread)) return undefined;
      item.priority = 0.5;
      item.changefreq = 'monthly';
      return item;
    }
    item.priority = 0.55;
    item.changefreq = 'weekly';
    return item;
  }

  if (path.startsWith('/blog/')) {
    const blogSlug = path.replace(/^\/blog\//, '').replace(/\/$/, '');
    const blogPost = blogPosts.find((p) => p.slug === blogSlug);
    if (blogPost && isBlogSeoAlias(blogPost.slug, blogPost.supportOf)) return undefined;
    item.priority = 0.7;
    item.changefreq = 'monthly';
    const lastmod = blogLastmod.get(path);
    if (lastmod) item.lastmod = lastmod;
    return item;
  }

  if (path.startsWith('/products/')) {
    item.priority = 0.8;
    item.changefreq = 'weekly';
    return item;
  }

  if (
    path === '/about/' ||
    path === '/support/' ||
    path === '/privacy/' ||
    path === '/terms/' ||
    path === '/faq/'
  ) {
    item.priority = 0.5;
    item.changefreq = 'yearly';
    return item;
  }

  item.priority = 0.6;
  item.changefreq = 'monthly';
  return item;
}
