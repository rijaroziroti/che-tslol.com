const RASTER_EXT = /\.(png|jpe?g|webp)$/i;

/** 400w covers ~330px card slots at 1x; 640w covers 2x retina. */
export const CARD_IMAGE_WIDTHS = [400, 640] as const;
export const CARD_IMAGE_SIZES = '(min-width: 1024px) 330px, (min-width: 640px) 50vw, 100vw';
/** 512w matches operator slider display (~487px at 1x); 640/960 for larger viewports and retina. */
/** 400w matches typical mobile operator slot (~calc(100vw - 2.5rem)) without pulling 512/960. */
export const HERO_IMAGE_WIDTHS = [320, 400, 512, 640, 960] as const;
/** Mobile slider is ~1col within padding — avoid selecting 960w on typical phone viewports. */
export const HERO_IMAGE_SIZES = '(min-width: 1024px) 490px, calc(100vw - 2.5rem)';
/** Thumbs ~148px CSS; 320w covers 2x DPR without pulling 640/960. */
export const THUMB_IMAGE_WIDTHS = [320, 400] as const;
export const DEFAULT_IMAGE_WIDTHS = [640, 960] as const;

export function stripRasterExt(src: string): string {
  return src.replace(RASTER_EXT, '');
}

export function isRemoteRaster(src: string): boolean {
  return /^https?:\/\//i.test(src) && RASTER_EXT.test(src);
}

export function isLocalRaster(src: string): boolean {
  return !/^https?:\/\//i.test(src) && RASTER_EXT.test(src);
}

export function webpSrc(src: string, width: number): string {
  if (isRemoteRaster(src)) return src;
  return `${stripRasterExt(src)}-${width}.webp`;
}

export function responsiveSrcSet(src: string, widths: readonly number[] = DEFAULT_IMAGE_WIDTHS): string {
  if (isRemoteRaster(src)) return `${src} 1920w`;
  return widths.map((width) => `${webpSrc(src, width)} ${width}w`).join(', ');
}

/** Smallest variant — used as img src so Lighthouse and no-srcset clients get the right size. */
export function defaultWebpSrc(src: string, widths: readonly number[]): string {
  return webpSrc(src, isRemoteRaster(src) ? 1920 : (widths[0] ?? 640));
}

/** Preload / card LCP — remote URLs are used as-is. */
export function blogCoverSrc(src: string, width?: number): string {
  if (isRemoteRaster(src)) return src;
  return webpSrc(src, width ?? CARD_IMAGE_WIDTHS[0] ?? 400);
}

/** Homepage operator LCP — must match ResponsiveImage default `src` / `srcset` (not the master `.webp`). */
export function heroLcpPreload(src: string): {
  href: string;
  imagesrcset: string;
  imagesizes: string;
} {
  return {
    href: defaultWebpSrc(src, HERO_IMAGE_WIDTHS),
    imagesrcset: responsiveSrcSet(src, HERO_IMAGE_WIDTHS),
    imagesizes: HERO_IMAGE_SIZES,
  };
}
