// Runs before CSS so the first frame matches the intro. If the app cannot start,
// the guard below releases the landing page without waiting for assets.
(() => {
  const root = document.documentElement;
  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation?.type === 'back_forward') return;
  if (location.hash && location.hash !== '#top' && navigation?.type !== 'reload') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (localStorage.getItem('phu-portfolio-motion') === 'off') return;
  } catch {
    // Opening the page does not require storage access.
  }
  root.dataset.opening = 'waiting';
  window.setTimeout(() => {
    if (root.dataset.opening === 'waiting') delete root.dataset.opening;
  }, 2200);
})();
