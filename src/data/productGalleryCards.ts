import { LEAGUE_RAID_IMAGE_URLS } from './leagueImageUrls';

export interface ProductGalleryCard {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  tag: string;
  points: string[];
}

/** In-raid gallery cards on the League of Legends products hub. */
export const productGalleryCards: ProductGalleryCard[] = [
  {
    id: 'league-combat-assist',
    title: 'Combat & Aim',
    image: LEAGUE_RAID_IMAGE_URLS[0],
    imageAlt: 'League of Legends gameplay screenshot in the product gallery',
    tag: 'Combat',
    points: [
      'Review targeting, skillshot prediction and ability timing settings.',
      'Choose a readable player ESP layout during fights.',
      'Tune movement assistance for close-range encounters.',
    ],
  },
  {
    id: 'league-esp',
    title: 'Loot & Resource Awareness',
    image: LEAGUE_RAID_IMAGE_URLS[1],
    imageAlt: 'League of Legends match screenshot in the product gallery',
    tag: 'Resources',
    points: [
      'Use map and player information to plan resource routes.',
      'Prioritize supplies and objectives before rotating.',
      'Keep awareness markers readable in busy areas.',
    ],
  },
  {
    id: 'league-world-esp',
    title: 'Tactical & Map Intel',
    image: LEAGUE_RAID_IMAGE_URLS[2],
    imageAlt: 'League of Legends script video still in the product gallery',
    tag: 'Tactics',
    points: [
      'Compare routes to objectives and valuable areas.',
      'Track nearby activity before committing to a push.',
      'Use cover and squad positioning to guide rotations.',
    ],
  },
];
