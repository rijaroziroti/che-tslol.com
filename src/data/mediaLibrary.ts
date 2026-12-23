/**
 * Hero carousel vs blog/product imagery (Supabase seo-media-library/league).
 */
import { LEAGUE_IMAGE_URLS } from './leagueImageUrls';

export const heroMediaLibrary = [
  {
    id: 'league-hero-1',
    hero: true,
    src: LEAGUE_IMAGE_URLS[0],
    alt: 'League of Legends gameplay screenshot',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-hero-2',
    hero: true,
    src: LEAGUE_IMAGE_URLS[1],
    alt: 'League of Legends clash near the river',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-hero-3',
    hero: true,
    src: LEAGUE_IMAGE_URLS[2],
    alt: 'Ezreal near a turret in League of Legends',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-hero-4',
    hero: true,
    src: LEAGUE_IMAGE_URLS[3],
    alt: 'League of Legends champions pushing mid lane',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-hero-5',
    hero: true,
    src: LEAGUE_IMAGE_URLS[4],
    alt: 'League of Legends gameplay video still',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
] as const;

/** Blog / product galleries — five league Supabase masters */
export const blogMediaLibrary = [
  {
    id: 'league-shot-1',
    src: LEAGUE_IMAGE_URLS[0],
    alt: 'League of Legends gameplay screenshot',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-shot-2',
    src: LEAGUE_IMAGE_URLS[1],
    alt: 'League of Legends clash near the river',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-shot-3',
    src: LEAGUE_IMAGE_URLS[2],
    alt: 'Ezreal near a turret in League of Legends',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-shot-4',
    src: LEAGUE_IMAGE_URLS[3],
    alt: 'League of Legends champions pushing mid lane',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-shot-5',
    src: LEAGUE_IMAGE_URLS[4],
    alt: 'League of Legends gameplay video still',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-shot-6',
    src: LEAGUE_IMAGE_URLS[4],
    alt: 'League of Legends gameplay video still',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
  {
    id: 'league-shot-7',
    src: LEAGUE_IMAGE_URLS[0],
    alt: 'League of Legends gameplay screenshot',
    caption: 'League of Legends gameplay',
    captionDesc: 'League of Legends gameplay view',
  },
] as const;

export type HeroMediaAsset = (typeof heroMediaLibrary)[number];
export type BlogMediaAsset = (typeof blogMediaLibrary)[number];
export type MediaAsset = HeroMediaAsset | BlogMediaAsset;

function findMedia(id: string): MediaAsset | undefined {
  return (
    heroMediaLibrary.find((m) => m.id === id) ?? blogMediaLibrary.find((m) => m.id === id)
  );
}

export function mediaById(id: string): MediaAsset {
  const hit = findMedia(id);
  if (!hit) throw new Error(`Unknown media id: ${id}`);
  return hit;
}

export function blogMediaById(id: string): BlogMediaAsset {
  const hit = blogMediaLibrary.find((m) => m.id === id);
  if (!hit) throw new Error(`Unknown blog media id: ${id}`);
  return hit;
}
