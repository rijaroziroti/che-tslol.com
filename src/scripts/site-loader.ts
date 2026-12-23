/** Tiny entry — defers parsing site.ts until idle (lower mobile TBT during LCP). */
const load = () => void import('./site.ts');

if (typeof window.requestIdleCallback === 'function') {
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  requestIdleCallback(load, { timeout: mobile ? 6500 : 1500 });
} else if (document.readyState === 'complete') {
  load();
} else {
  window.addEventListener('load', load, { once: true });
}