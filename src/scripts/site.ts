function initFonts() {
  const root = document.documentElement;

  const markReady = () => {
    root.classList.remove('fonts-pending');
    root.classList.add('fonts-ready');
  };

  if (!document.fonts?.ready) {
    markReady();
    return;
  }

  void Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, 3500);
    }),
  ])
    .then(markReady)
    .catch(markReady);
}

function initNavHighlight() {
  const path = window.location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '') || '/';

  document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]').forEach((link) => {
    const href = link.getAttribute('href') ?? '';
    const linkPath = href.replace(/\/index\.html$/, '').replace(/\/$/, '') || '/';
    let isActive = false;

    if (linkPath === '/') {
      isActive = path === '/';
    } else {
      isActive = path === linkPath || path.startsWith(`${linkPath}/`);
    }

    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function initSkipLink() {
  document.querySelectorAll<HTMLElement>('[data-skip-to-main]').forEach((button) => {
    button.addEventListener('click', () => {
      const main = document.getElementById('main-content');
      if (!main) return;

      main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: false });
      main.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function runWhenIdle(fn: () => void, timeout = 2400) {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(fn, { timeout });
  } else {
    window.setTimeout(fn, 120);
  }
}

async function loadDeferredSiteModules() {
  const jobs: Promise<void>[] = [];

  runWhenIdle(() => initFonts());

  if (document.querySelector('[data-faq-filters]')) {
    jobs.push(
      new Promise((resolve) => {
        runWhenIdle(() => {
          void import('./site-faq.ts').then((m) => {
            m.initFaqFilters();
            resolve();
          });
        });
      }),
    );
  }

  if (document.querySelector('[data-scroll-target]')) {
    jobs.push(
      new Promise((resolve) => {
        runWhenIdle(() => {
          void import('./site-scroll.ts').then((m) => {
            m.initInPageScroll();
            resolve();
          });
        });
      }),
    );
  }

  jobs.push(
    new Promise((resolve) => {
      runWhenIdle(
        () => {
          void import('./site-theme.ts').then((m) => {
            m.initThemeMetaColor();
            resolve();
          });
        },
        3200,
      );
    }),
  );

  await Promise.all(jobs);
}

export function bootSite() {
  initSkipLink();
  initNavHighlight();
  void loadDeferredSiteModules();
}

export function scheduleSiteBoot() {
  bootSite();
}

scheduleSiteBoot();
document.addEventListener('astro:page-load', () => bootSite());