// Apply the saved theme before the stylesheet paints.
(() => {
  const storageKey = 'phu-portfolio-theme';
  const root = document.documentElement;
  const darkSystem = matchMedia('(prefers-color-scheme: dark)');
  const normalize = value => value === 'dark' || (value === 'system' && darkSystem.matches) ? 'dark' : 'light';

  function apply(value, save = false) {
    const theme = normalize(value);
    const changed = root.dataset.theme !== theme;
    root.dataset.theme = root.dataset.themePreference = theme;
    root.style.colorScheme = theme;
    if (save) {
      try { localStorage.setItem(storageKey, theme); } catch {}
    }

    const trigger = document.querySelector('#theme-trigger');
    if (trigger) {
      trigger.setAttribute('aria-pressed', String(theme === 'dark'));
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#151f2c' : '#dfe2e2';
    if (changed) {
      window.dispatchEvent(new CustomEvent('themechange', { detail: { theme, preference: theme } }));
    }
  }

  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  apply(saved);
  root.classList.add('theme-js-ready');
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.querySelector('#theme-trigger')?.addEventListener('click', () => {
      apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }, { once: true });
  addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) apply(event.newValue);
  });
  window.__phuTheme = Object.freeze({
    getState: () => ({ preference: root.dataset.theme, theme: root.dataset.theme }),
    setPreference: value => apply(value, true)
  });
})();
