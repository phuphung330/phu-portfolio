import { getProject } from './projects.js';
import { createReveals } from './reveal.js';
import { createGallery } from './gallery.js';
import { createProjectDialog } from './project-dialog.js';
import { createOrbit } from './orbit.js';
import { createCurrents } from './currents.js';
import { createMotion } from './motion.js';
import { ScrollTrigger } from './animation.js';

/**
 * Portfolio V5 composition root.
 * Wires motion policy, deferred 3D sculpture with fallback, vertical Work gallery,
 * shareable case-study dialog, hardened ASCII reveals, mobile navigation, and Contact currents.
 */
const root = document.documentElement;
const hero = document.querySelector('.hero');
const header = document.querySelector('.site-header');
const heroArt = document.querySelector('#hero-art');
const fallbackArt = document.querySelector('#hero-art-fallback');
const threeCanvas = document.querySelector('#three-scene');
const orbitCanvas = document.querySelector('#ascii-orbit');
const sceneModeBtn = document.querySelector('#scene-mode');
const replayBtn = document.querySelector('#replay');
const motionToggle = document.querySelector('#motion-toggle');
const navToggle = document.querySelector('#nav-toggle');
const mobileNav = document.querySelector('#mobile-nav');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let savedMotion = null;
try {
  savedMotion = localStorage.getItem('phu-portfolio-motion');
} catch {
  // Private browsing / blocked storage.
}
let motionEnabled = !reducedMotion.matches && savedMotion !== 'off';

// Hardened ASCII reveal manager
const reveals = createReveals(() => motionEnabled);

// Sculpture controller: immediate SVG fallback on first paint; Three.js deferred after paint when motion is enabled.
let sceneController = null;
let sceneKind = 'svg'; // 'svg' | 'orbit' | 'three'
let sceneLoading = false;
let sceneProgress = 0;

function showOrbitFallback() {
  if (sceneKind === 'orbit' && sceneController) return;
  sceneController?.destroy?.();
  if (threeCanvas) threeCanvas.hidden = true;
  if (sceneModeBtn) sceneModeBtn.hidden = true;
  if (orbitCanvas && hero) {
    orbitCanvas.hidden = false;
    if (fallbackArt) fallbackArt.hidden = true;
    sceneController = createOrbit(orbitCanvas, hero);
    sceneKind = 'orbit';
    sceneController.setProgress?.(sceneProgress);
    sceneController.setEnabled?.(motionEnabled);
  }
}

async function upgradeSceneTo3D() {
  if (!motionEnabled || sceneKind === 'three' || sceneLoading || !threeCanvas || !heroArt) return;
  sceneLoading = true;
  try {
    const { createScene } = await import('./scene.js');
    if (!motionEnabled) {
      sceneLoading = false;
      return;
    }
    // Prepare canvas visible right before measuring so WebGL sizes cleanly.
    threeCanvas.hidden = false;
    const nextScene = createScene(threeCanvas, heroArt);
    // Keep fallback until first frame succeeded (createScene renders initial frame synchronously).
    sceneController?.destroy?.();
    sceneController = nextScene;
    sceneKind = 'three';
    if (fallbackArt) fallbackArt.hidden = true;
    if (orbitCanvas) orbitCanvas.hidden = true;
    if (sceneModeBtn) sceneModeBtn.hidden = false;
    sceneController.setProgress?.(sceneProgress);
    sceneController.setEnabled?.(motionEnabled);
    threeCanvas.addEventListener('scene-unavailable', () => {
      showOrbitFallback();
    }, { once: true });
  } catch (error) {
    console.warn('WebGL 3D unavailable; using lightweight ASCII artwork.', error);
    showOrbitFallback();
  } finally {
    sceneLoading = false;
  }
}

const sceneProxy = {
  setProgress(value) {
    sceneProgress = value;
    sceneController?.setProgress?.(value);
  },
  setEnabled(value) {
    sceneController?.setEnabled?.(value);
  },
  setAscii(value) {
    sceneController?.setAscii?.(value);
  }
};

// Mobile navigation disclosure (<= 639px)
function closeMobileNav(returnFocus = false) {
  if (!mobileNav || !navToggle || mobileNav.hidden) return;
  mobileNav.hidden = true;
  navToggle.setAttribute('aria-expanded', 'false');
  header?.classList.remove('has-open-popover');
  if (returnFocus) navToggle.focus();
}

navToggle?.addEventListener('click', event => {
  event.stopPropagation();
  if (!mobileNav) return;
  const opening = mobileNav.hidden;
  // Close theme popover if open.
  const themePanel = document.querySelector('#theme-popover');
  const themeTrigger = document.querySelector('#theme-trigger');
  if (opening && themePanel && !themePanel.hidden) {
    themePanel.hidden = true;
    themeTrigger?.setAttribute('aria-expanded', 'false');
  }
  mobileNav.hidden = !opening;
  navToggle.setAttribute('aria-expanded', String(opening));
  header?.classList.toggle('has-open-popover', opening);
  if (opening) {
    mobileNav.querySelector('a')?.focus();
  }
});

mobileNav?.addEventListener('click', event => {
  if (event.target.closest('a')) closeMobileNav(false);
});

document.addEventListener('click', event => {
  if (!mobileNav || mobileNav.hidden) return;
  if (!mobileNav.contains(event.target) && !navToggle?.contains(event.target)) {
    closeMobileNav(false);
  }
});

window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileNav && !mobileNav.hidden) {
    event.preventDefault();
    closeMobileNav(true);
  }
});

// Vertical project gallery & case-study dialog
const gallery = createGallery({
  onFilterChange() {
    reveals.cancelAll('image');
  },
  onRevealRequest(frame) {
    if (!motionEnabled) return;
    reveals.play(frame, { kind: 'image', preset: 'dither', origin: 'center' });
  }
});

const projectDialog = createProjectDialog({
  getProject,
  showProject: id => gallery.showProject(id),
  reveals,
  isMotionEnabled: () => motionEnabled
});

// Subtle Contact currents canvas
const currents = createCurrents(
  document.querySelector('#contact-currents'),
  document.querySelector('#contact')
);

// Scroll storytelling & micro-interactions
const motion = createMotion(sceneProxy, reveals);

function applyMotionPolicy() {
  document.body.classList.toggle('motion-off', !motionEnabled);
  if (motionToggle) {
    motionToggle.setAttribute('aria-pressed', String(motionEnabled));
    motionToggle.textContent = `CHUYỂN ĐỘNG: ${motionEnabled ? 'BẬT' : 'TẮT'}`;
  }
  if (replayBtn) {
    replayBtn.disabled = !motionEnabled;
    replayBtn.setAttribute('aria-label', motionEnabled ? 'Chạy lại hiệu ứng ASCII' : 'Hiệu ứng đang tắt');
  }
  document.querySelectorAll('.card-ascii-btn').forEach(btn => {
    btn.disabled = !motionEnabled;
  });

  if (!motionEnabled) {
    reveals.cancelAll();
  } else if (sceneKind === 'svg') {
    // User turned motion back on: upgrade hero sculpture after paint.
    requestAnimationFrame(() => upgradeSceneTo3D());
  }

  sceneProxy.setEnabled(motionEnabled);
  motion.setEnabled(motionEnabled);
  currents.setEnabled(motionEnabled);
  projectDialog.refreshMotionState();
}

motionToggle?.addEventListener('click', () => {
  motionEnabled = !motionEnabled;
  savedMotion = motionEnabled ? 'on' : 'off';
  try {
    localStorage.setItem('phu-portfolio-motion', savedMotion);
  } catch {
    // Optional preference.
  }
  applyMotionPolicy();
});

reducedMotion.addEventListener('change', () => {
  motionEnabled = !reducedMotion.matches && savedMotion !== 'off';
  applyMotionPolicy();
});

// Hero controls
replayBtn?.addEventListener('click', () => {
  if (!motionEnabled) return;
  const beatIndex = Number(hero?.dataset.beat || 0);
  const panelSelector = ['.panel-teach', '.panel-build', '.panel-connect'][beatIndex] || '.panel-teach';
  const word = document.querySelector(`${panelSelector} .hero-line:last-child .hero-word`);
  if (word) reveals.play(word, { kind: 'hero', preset: 'terminal', origin: 'top-left' });
  if (sceneKind === 'three') {
    sceneProxy.setAscii(1);
    sceneModeBtn?.setAttribute('aria-pressed', 'true');
  }
});

sceneModeBtn?.addEventListener('click', event => {
  const button = event.currentTarget;
  const next = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(next));
  sceneProxy.setAscii(next ? 1 : 0);
});

// Deferred 3D upgrade after first paint when hero is visible and motion is enabled.
if (motionEnabled && hero) {
  let scheduled = false;
  const heroIo = new IntersectionObserver(entries => {
    if (scheduled || !entries.some(e => e.isIntersecting)) return;
    scheduled = true;
    heroIo.disconnect();
    requestAnimationFrame(() => {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => upgradeSceneTo3D(), { timeout: 600 });
      } else {
        window.setTimeout(() => upgradeSceneTo3D(), 60);
      }
    });
  }, { threshold: 0.05 });
  heroIo.observe(hero);
}

// Region-scoped ASCII reveal choreography:
// (a) Hero emphasized word once after fonts ready (350-600ms feel)
if (motionEnabled) {
  document.fonts.ready.then(() => {
    if (!motionEnabled) return;
    const teachWord = document.querySelector('.panel-teach .hero-line:last-child .hero-word');
    if (teachWord) reveals.play(teachWord, { kind: 'hero', preset: 'decode', origin: 'top-left' });
  });
}

// (c) About & Expertise: decode one h2 per section; (f) Contact: decode one headline phrase.
const headingTargets = [
  { el: document.querySelector('#about-title'), preset: 'decode' },
  { el: document.querySelector('#expertise-title'), preset: 'decode' },
  { el: document.querySelector('.contact-title > span'), preset: 'decode' }
].filter(item => Boolean(item.el));

const headingObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting || !motionEnabled) continue;
    const item = headingTargets.find(t => t.el === entry.target);
    headingObserver.unobserve(entry.target);
    if (item) {
      reveals.play(item.el, { kind: 'heading', preset: item.preset, origin: 'top-left' });
    }
  }
}, { threshold: 0.35 });
headingTargets.forEach(item => headingObserver.observe(item.el));

// (d) Work thumbnails: auto dither ONLY on the first featured image when settled in viewport.
const featuredFrame = document.querySelector('#project-ielts-lab .screen-frame');
let featuredPlayed = false;
let featuredSettleTimer = 0;
let lastScrollAt = 0;

if (featuredFrame) {
  const featuredObserver = new IntersectionObserver(entries => {
    const entry = entries[0];
    if (!entry?.isIntersecting || featuredPlayed || !motionEnabled) {
      clearTimeout(featuredSettleTimer);
      return;
    }
    clearTimeout(featuredSettleTimer);
    featuredSettleTimer = window.setTimeout(async () => {
      if (featuredPlayed || !motionEnabled) return;
      if (performance.now() - lastScrollAt < 180) return;
      const result = await reveals.play(featuredFrame, { kind: 'image', preset: 'dither', origin: 'center' });
      if (result === 'done') {
        featuredPlayed = true;
        featuredObserver.disconnect();
      }
    }, 240);
  }, { threshold: 0.55 });
  featuredObserver.observe(featuredFrame);
}

// Scroll progress bar & safe cancel on scroll/resize/theme/visibility/pagehide
const progressEl = document.createElement('div');
progressEl.className = 'scroll-progress';
progressEl.setAttribute('aria-hidden', 'true');
document.body.append(progressEl);

const updateScrollProgress = () => {
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  progressEl.style.transform = `scaleX(${distance > 0 ? window.scrollY / distance : 0})`;
};

window.addEventListener('scroll', () => {
  lastScrollAt = performance.now();
  clearTimeout(featuredSettleTimer);
  reveals.cancelAll('image');
  updateScrollProgress();
}, { passive: true });

window.addEventListener('resize', () => {
  reveals.cancelAll();
  updateScrollProgress();
});

window.addEventListener('themechange', () => {
  reveals.cancelAll();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) reveals.cancelAll();
});

// Pause/release on pagehide and restore cleanly on BFCache pageshow
window.addEventListener('pagehide', () => {
  reveals.cancelAll();
  sceneProxy.setEnabled(false);
  currents.setEnabled(false);
});

window.addEventListener('pageshow', () => {
  sceneProxy.setEnabled(motionEnabled);
  currents.setEnabled(motionEnabled);
  updateScrollProgress();
});

const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Reveal JS-only controls only after handlers are bound!
root.classList.add('js-ready');
applyMotionPolicy();
projectDialog.syncFromLocation({ initial: true });
updateScrollProgress();
document.fonts.ready.then(() => ScrollTrigger.refresh());
