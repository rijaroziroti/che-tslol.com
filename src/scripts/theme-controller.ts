let themeReady = false;

export async function ensureThemeController() {
  if (themeReady) return;
  const { initThemeController } = await import('@starwind-ui/astro/theme');
  initThemeController();
  themeReady = true;
}

export function scheduleThemeController() {
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const run = () => void ensureThemeController();

  if (mobile) {
    const kick = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest('[data-sw-theme-control], .theme-switch, #mobile-nav-dialog')) return;
      run();
      document.removeEventListener('click', kick, true);
      document.removeEventListener('keydown', kick, true);
    };
    document.addEventListener('click', kick, true);
    document.addEventListener('keydown', kick, true);
    return;
  }

  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(run, { timeout: 4000 });
  } else {
    window.setTimeout(run, 800);
  }
}