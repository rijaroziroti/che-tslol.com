/** @deprecated Use hero-mobile-scroll / hero-embla-desktop via ImageSlider idle boot. */
import { setupMobileHeroScroll } from './hero-shared';
import { initDesktopHeroCarousel } from './hero-embla-desktop';

export { HERO_AUTOPLAY_MS } from './hero-embla-desktop';
export { setupMobileHeroScroll } from './hero-shared';

export function setupHeroEmbla() {
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  if (mobile) {
    setupMobileHeroScroll();
    document.addEventListener('astro:page-load', () => setupMobileHeroScroll());
    return;
  }
  initDesktopHeroCarousel();
}