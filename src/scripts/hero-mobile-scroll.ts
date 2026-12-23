import { setupMobileHeroScroll } from './hero-shared';

export function initMobileHeroCarousel() {
  setupMobileHeroScroll();
  document.addEventListener('astro:page-load', () => setupMobileHeroScroll());
}