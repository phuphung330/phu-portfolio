import { createReveals } from './reveal.js';
import { presets } from './vendor/ascii-reveal.js';

const codeGlyphs = { ...presets.terminal, cursor: undefined, accentGlyphs: true };

export function setupPortraitAscii(canAnimate) {
  const root = document.documentElement;
  const developer = document.querySelector('#hero-developer');
  const roleEffect = { kind: 'hero', preset: codeGlyphs, origin: 'center', speed: 1.45, allowTranslation: true };
  const headings = [...document.querySelectorAll('[data-ascii-text], .project-info > div')];
  const images = [...document.querySelectorAll('.project-card .screen-stage, .case-mockup')];
  const reveals = createReveals(canAnimate);
  const finished = new WeakSet();
  const queuedImages = new Set();
  let visibleRole = false;
  let enabled = false;
  let mediaRunning = false;
  let pulseTimer = 0;

  function pageReady() {
    return enabled && !document.hidden && !root.hasAttribute('data-opening') &&
      !root.hasAttribute('data-case-entering') && !document.querySelector('dialog[open]');
  }

  async function playOnce(target, options, observer) {
    if (finished.has(target) || reveals.isRunning(target)) return;
    const result = await reveals.play(target, { allowTranslation: true, ...options });
    if (result === 'done') {
      finished.add(target);
      observer.unobserve(target);
    }
  }

  function updateText(entries) {
    if (!pageReady()) return;
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= .28) {
        entry.target.closest('[data-about-effect]')?.classList.add('is-in-view');
        playOnce(entry.target, { preset: 'decode', origin: 'top-left' }, textObserver);
      }
    }
  }

  async function drainImages() {
    if (!pageReady() || mediaRunning || !queuedImages.size) return;
    const target = queuedImages.values().next().value;
    queuedImages.delete(target);
    mediaRunning = true;
    try {
      await playOnce(target, { kind: 'image', preset: 'dither', origin: 'center' }, imageObserver);
    } finally {
      mediaRunning = false;
      drainImages();
    }
  }

  const textObserver = new IntersectionObserver(updateText, { threshold: .28 });
  const imageObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= .50) {
        queuedImages.add(entry.target);
      } else {
        queuedImages.delete(entry.target);
        reveals.cancel(entry.target);
      }
    }
    drainImages();
  }, { threshold: .50 });

  function schedulePulse() {
    if (pulseTimer || !visibleRole || !pageReady()) return;
    pulseTimer = window.setTimeout(() => {
      pulseTimer = 0;
      if (!visibleRole || !pageReady()) return;
      reveals.play(developer, roleEffect);
      schedulePulse();
    }, 1000);
  }

  const roleObserver = new IntersectionObserver(([entry]) => {
    visibleRole = entry.intersectionRatio >= .62;
    if (visibleRole) schedulePulse();
    else {
      clearTimeout(pulseTimer);
      pulseTimer = 0;
      reveals.cancel(developer);
    }
  }, { threshold: .62 });

  function refresh() {
    if (!pageReady()) return;
    textObserver.disconnect();
    imageObserver.disconnect();
    for (const heading of headings) if (!finished.has(heading)) textObserver.observe(heading);
    for (const media of images) if (!finished.has(media)) imageObserver.observe(media);
    schedulePulse();
  }

  function pause() {
    clearTimeout(pulseTimer);
    pulseTimer = 0;
    queuedImages.clear();
    reveals.cancelAll();
  }

  function setEnabled(value) {
    if (enabled === value) return;
    enabled = value;
    if (enabled) {
      if (developer) roleObserver.observe(developer);
      refresh();
    } else {
      textObserver.disconnect();
      imageObserver.disconnect();
      roleObserver.disconnect();
      visibleRole = false;
      pause();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else refresh();
  });
  document.addEventListener('case:ready', refresh);
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('toggle', () => {
      if (dialog.open) pause();
      else refresh();
    });
  }

  return {
    refresh,
    setEnabled,
    cancelOpening: reveals.cancel,
    scanOpening: target => reveals.play(target, { ...roleEffect, speed: 1.2 })
  };
}
