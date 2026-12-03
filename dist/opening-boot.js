// Runs before CSS so the first frame matches the intro. If the app cannot start,
// the guard below releases the landing page without waiting for assets.
(() => {
  const root = document.documentElement;
  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation?.type === 'back_forward') return;
  const source = document.referrer ? new URL(document.referrer) : null;
  const returnHome = navigation?.type === 'navigate' && source?.origin === location.origin &&
    source.pathname.replace(/index\.html$/, '') !== location.pathname.replace(/index\.html$/, '') &&
    (!location.hash || ['#top', '#main-content'].includes(location.hash));
  if (!returnHome && location.hash && location.hash !== '#top' && navigation?.type !== 'reload') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (localStorage.getItem('phu-portfolio-motion') === 'off') return;
  } catch {
    // Opening the page does not require storage access.
  }
  if (returnHome) root.dataset.openingMode = 'home';
  root.dataset.opening = 'waiting';
  window.setTimeout(() => {
    if (root.dataset.opening === 'waiting') delete root.dataset.opening;
  }, 2200);
})();
