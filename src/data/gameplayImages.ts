import { blogMediaById, blogMediaLibrary, type MediaAsset } from './mediaLibrary';

export interface GameplayImage {
  id: string;
  src: string;
  alt: string;
  caption: string;
  captionDesc: string;
}

function fromMedia(asset: MediaAsset): GameplayImage {
  return {
    id: asset.id,
    src: asset.src,
    alt: asset.alt,
    caption: asset.caption,
    captionDesc: asset.captionDesc,
  };
}

/** Product galleries — Supabase league shots (homepage carousel uses heroMediaLibrary). */
export const gameplayImages = {
  espMapOverlay: fromMedia(blogMediaById('league-shot-5')),
  vehicleEsp: fromMedia(blogMediaById('league-shot-4')),
  combatOverlay: fromMedia(blogMediaById('league-shot-2')),
  aimbotFov: fromMedia(blogMediaById('league-shot-6')),
  airEsp: fromMedia(blogMediaById('league-shot-1')),
  groundEsp: fromMedia(blogMediaById('league-shot-3')),
  mapOverlayIcon: fromMedia(blogMediaById('league-shot-7')),
  hackResults: fromMedia(blogMediaById('league-shot-2')),
  menuVisuals: fromMedia(blogMediaById('league-shot-3')),
  menuWorld: fromMedia(blogMediaById('league-shot-5')),
  menuAimbot: fromMedia(blogMediaById('league-shot-6')),
  menuMisc: fromMedia(blogMediaById('league-shot-1')),
} as const satisfies Record<string, GameplayImage>;

export type GameplayImageId = keyof typeof gameplayImages;

export function getGameplayImage(id: GameplayImageId): GameplayImage {
  return gameplayImages[id];
}

export const gameplayImageList = Object.values(gameplayImages);

export const NEW_BLOG_COVERS = blogMediaLibrary.map((m) => m.src);

export const NEW_BLOG_ALTS: Record<string, string> = Object.fromEntries(
  blogMediaLibrary.map((m) => [m.src, m.alt]),
);