(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  try { if (localStorage.getItem('phu-portfolio-motion') === 'off') return; } catch {}
  const root = document.documentElement;
  root.dataset.caseEntering = '';
  const finish = () => {
    if (!root.hasAttribute('data-case-entering')) return;
    delete root.dataset.caseEntering;
    document.dispatchEvent(new Event('case:ready'));
  };
  document.addEventListener('animationend', event => {
    if (event.animationName === 'case-slide') finish();
  });
  document.addEventListener('DOMContentLoaded', () => setTimeout(finish, 1200), { once: true });
  document.addEventListener('focusin', finish, { once: true });
})();
