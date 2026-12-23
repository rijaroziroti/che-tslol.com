import { LEAGUE_IMAGE_URLS } from '../leagueImageUrls';

/**
 * Blog card covers — same three in-raid masters as product flip cards only.
 * (Hero carousel and article bodies use league-shot / league-operator assets.)
 */
export const BLOG_GUIDE_COVER_IMAGES = [
  ...LEAGUE_IMAGE_URLS,
] as const;

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) {
    h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function resolveBlogGuideCover(slug: string, _current?: string): string {
  const idx = hashSlug(slug) % BLOG_GUIDE_COVER_IMAGES.length;
  return BLOG_GUIDE_COVER_IMAGES[idx]!;
}

export function defaultBlogCoverAlt(title: string): string {
  return `League of Legends image for ${title}`;
}

export function resolveBlogOgImage(image: string): string {
  if (image.startsWith('http://') || image.startsWith('https://')) return image;
  return image.replace(/\.webp$/i, '-og.webp');
}

export function altForBlogCoverPath(imagePath: string, title: string): string {
  const imageDescriptions = [
    'League of Legends gameplay screenshot',
    'League of Legends clash near the river',
    'Ezreal near a turret in League of Legends',
    'League of Legends champions pushing mid lane',
    'League of Legends gameplay video still',
  ];
  const index = LEAGUE_IMAGE_URLS.indexOf(imagePath as (typeof LEAGUE_IMAGE_URLS)[number]);
  return index >= 0 ? imageDescriptions[index]! : defaultBlogCoverAlt(title);
}
