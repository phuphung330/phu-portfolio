// Classic script loaded in <head> before stylesheets to prevent a light/dark flash.
// Manages 'system' | 'light' | 'dark' preference with safe storage & OS synchronization.
(() => {
  const STORAGE_KEY = 'phu-portfolio-theme';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  const normalizePreference = value =>
    value === 'system' || value === 'dark' ? value : 'light';

  const resolveTheme = pref =>
    pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;

  let preference = 'light';
  let transitionTimer = 0;

  try {
    preference = normalizePreference(localStorage.getItem(STORAGE_KEY));
  } catch {
    preference = 'light';
  }

  function labelFor(pref, theme) {
    const resolvedLabel = theme === 'dark' ? 'Tối' : 'Sáng';
    if (pref === 'system') return `Giao diện: Hệ thống (${resolvedLabel})`;
    return `Giao diện: ${pref === 'dark' ? 'Tối' : 'Sáng'}`;
  }

  function updateControls(theme, pref) {
    const trigger = document.querySelector('#theme-trigger');
    if (trigger) {
      const label = labelFor(pref, theme);
      trigger.setAttribute('aria-label', label);
      trigger.title = label;
      trigger.dataset.preference = pref;
      trigger.dataset.resolved = theme;
      const text = trigger.querySelector('.theme-trigger-label');
      if (text) text.textContent = pref === 'system' ? 'Hệ thống' : (pref === 'dark' ? 'Tối' : 'Sáng');
    }
    document.querySelectorAll('input[name="theme-preference"]').forEach(input => {
      input.checked = input.value === pref;
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#151f2c' : '#dfe2e2';
  }

  function persist(pref) {
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      // Private browsing / blocked storage: keep choice in memory for this session.
    }
  }

  function apply(nextPreference, { animate = false, save = false } = {}) {
    const pref = normalizePreference(nextPreference);
    const theme = resolveTheme(pref);
    const themeChanged = root.dataset.theme !== theme;
    const prefChanged = root.dataset.themePreference !== pref;
    preference = pref;

    if (save) persist(pref);

    clearTimeout(transitionTimer);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.body?.classList.contains('motion-off');
    if (animate && themeChanged && !reduced) {
      root.classList.add('theme-changing');
      transitionTimer = window.setTimeout(() => root.classList.remove('theme-changing'), 280);
    } else {
      root.classList.remove('theme-changing');
    }

    root.dataset.theme = theme;
    root.dataset.themePreference = pref;
    root.style.colorScheme = theme;
    updateControls(theme, pref);

    if (themeChanged || prefChanged) {
      window.dispatchEvent(new CustomEvent('themechange', {
        detail: { theme, preference: pref }
      }));
    }
  }

  // Apply synchronously before CSS paints.
  root.classList.add('theme-js-ready');
  apply(preference);

  function initUI() {
    updateControls(root.dataset.theme || resolveTheme(preference), preference);

    const trigger = document.querySelector('#theme-trigger');
    const panel = document.querySelector('#theme-popover');
    if (!trigger || !panel) return;

    const closePopover = (returnFocus = false) => {
      if (panel.hidden) return;
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      document.querySelector('.site-header')?.classList.remove('has-open-popover');
      if (returnFocus) trigger.focus();
    };

    const openPopover = () => {
      // Close mobile nav if open to avoid overlapping popovers.
      const navToggle = document.querySelector('#nav-toggle');
      const navMenu = document.querySelector('#mobile-nav');
      if (navToggle && navMenu && !navMenu.hidden) {
        navMenu.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      }
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      document.querySelector('.site-header')?.classList.add('has-open-popover');
      const checked = panel.querySelector('input[name="theme-preference"]:checked');
      checked?.focus();
    };

    trigger.addEventListener('click', event => {
      event.stopPropagation();
      if (panel.hidden) openPopover();
      else closePopover(false);
    });

    panel.addEventListener('change', event => {
      const input = event.target.closest('input[name="theme-preference"]');
      if (!input) return;
      apply(input.value, { animate: true, save: true });
    });

    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePopover(true);
      }
    });

    document.addEventListener('click', event => {
      if (panel.hidden) return;
      if (!panel.contains(event.target) && !trigger.contains(event.target)) {
        closePopover(false);
      }
    });

    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) {
        event.preventDefault();
        closePopover(true);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI, { once: true });
  } else {
    initUI();
  }

  const onMediaChange = () => {
    if (preference === 'system') apply('system', { animate: true, save: false });
  };
  media.addEventListener('change', onMediaChange);

  const onStorage = event => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    apply(normalizePreference(event.newValue), { animate: true, save: false });
  };
  window.addEventListener('storage', onStorage);

  // Expose minimal API for programmatic checks / cleanup if ever needed.
  window.__phuTheme = Object.freeze({
    getState: () => ({ preference, theme: root.dataset.theme }),
    setPreference: pref => apply(pref, { animate: true, save: true })
  });
})();
