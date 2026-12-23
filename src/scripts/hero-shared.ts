/** Drag guard shared by mobile scroll + desktop Embla operator carousels. */
export function preventHeroImageDrag(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-hero-embla-wrap]').forEach((wrapper) => {
    if (wrapper.dataset.heroDragGuard === 'true') return;
    wrapper.dataset.heroDragGuard = 'true';
    wrapper.addEventListener(
      'dragstart',
      (event) => {
        event.preventDefault();
      },
      { capture: true },
    );
  });
}

function slideWidthPx(viewport: HTMLElement): number {
  return viewport.clientWidth || viewport.getBoundingClientRect().width;
}

function scrollHeroToIndex(viewport: HTMLElement, index: number) {
  const w = slideWidthPx(viewport);
  if (w <= 0) return;
  viewport.scrollTo({ left: w * index, behavior: 'smooth' });
}

function activeIndexFromScroll(viewport: HTMLElement): number {
  const w = slideWidthPx(viewport);
  if (w <= 0) return 0;
  return Math.round(viewport.scrollLeft / w);
}

function syncMobileHeroDots(wrapper: HTMLElement, viewport: HTMLElement) {
  const dotsRoot = wrapper.querySelector('[data-hero-embla-dots]');
  if (!dotsRoot) return;
  const index = activeIndexFromScroll(viewport);
  dotsRoot.querySelectorAll<HTMLButtonElement>('[data-hero-embla-dot]').forEach((dot, i) => {
    const active = i === index;
    dot.dataset.active = active ? 'true' : 'false';
    dot.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

/** Native scroll-snap carousel on mobile — arrows + dots without Embla. */
export function setupMobileHeroScroll(root: ParentNode = document) {
  preventHeroImageDrag(root);

  root.querySelectorAll<HTMLElement>('[data-hero-embla-wrap]').forEach((wrapper) => {
    if (wrapper.dataset.heroMobileScrollReady === 'true') return;
    const viewport = wrapper.querySelector<HTMLElement>('[data-sw-carousel-viewport]');
    if (!viewport) return;

    wrapper.dataset.heroMobileScrollReady = 'true';
    wrapper.setAttribute('data-hero-scroll-only', 'true');

    const applySlideWidth = () => {
      const w = slideWidthPx(viewport);
      if (w > 0) wrapper.style.setProperty('--hero-slide-width', `${w}px`);
    };
    applySlideWidth();

    const prev = wrapper.querySelector<HTMLButtonElement>('[data-hero-embla-prev]');
    const next = wrapper.querySelector<HTMLButtonElement>('[data-hero-embla-next]');

    prev?.addEventListener('click', (event) => {
      event.preventDefault();
      const w = slideWidthPx(viewport);
      viewport.scrollBy({ left: -w, behavior: 'smooth' });
    });
    next?.addEventListener('click', (event) => {
      event.preventDefault();
      const w = slideWidthPx(viewport);
      viewport.scrollBy({ left: w, behavior: 'smooth' });
    });

    wrapper.querySelectorAll<HTMLButtonElement>('[data-hero-embla-dot]').forEach((dot) => {
      const index = Number(dot.getAttribute('data-hero-embla-dot'));
      dot.addEventListener('click', () => scrollHeroToIndex(viewport, index));
    });

    let scrollRaf = 0;
    viewport.addEventListener('scroll', () => {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(() => syncMobileHeroDots(wrapper, viewport));
    });

    window.addEventListener('resize', applySlideWidth);
    syncMobileHeroDots(wrapper, viewport);
  });
}