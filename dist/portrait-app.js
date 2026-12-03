import { createGallery } from './gallery.js';
import { setupScrollMotion } from './scroll-motion.js';
import { setupSiteMenu } from './site-menu.js';
import { setupPortraitAscii } from './portrait-ascii.js';
import { setupProjectCards } from './project-cards.js';
import { setupPageTransitions } from './page-transition.js';
import { setupRecentWork } from './recent-work.js';
import { getProject } from './projects.js';

const root = document.documentElement;
const legacyProject = location.hash.startsWith('#project-') && getProject(location.hash.slice(9));
if (legacyProject) location.replace(`./work/${legacyProject.id}/index.html`);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('#motion-toggle');
let motionPreference;
try { motionPreference = localStorage.getItem('phu-portfolio-motion'); } catch {}
const canAnimate = () => !reducedMotion.matches && motionPreference !== 'off';

const scrollMotion = setupScrollMotion();
const ascii = setupPortraitAscii(canAnimate);
setupSiteMenu(scrollMotion);
setupPageTransitions(canAnimate);
createGallery();
setupRecentWork(canAnimate);
document.querySelector('#year').textContent = new Date().getFullYear();

if (canAnimate()) setupProjectCards();

const curtain = document.querySelector('.opening-curtain');
const greeting = curtain.querySelector('.opening-word');
const openingTimers = [];

function finishOpening() {
  openingTimers.splice(0).forEach(clearTimeout);
  ascii.cancelOpening(greeting);
  delete root.dataset.opening;
  delete root.dataset.openingMode;
  window.removeEventListener('keydown', skipOnKeyboard, true);
  curtain.removeEventListener('pointerdown', finishOpening);
  ascii.refresh();
}

function skipOnKeyboard(event) {
  if (event.key === 'Tab' || event.key === 'Escape') finishOpening();
}

function startOpening() {
  if (root.dataset.opening !== 'waiting' || !canAnimate()) {
    finishOpening();
    return;
  }
  root.dataset.opening = 'greeting';
  if (root.dataset.openingMode === 'home') {
    openingTimers.push(setTimeout(() => { root.dataset.opening = 'lifting'; }, 230));
    openingTimers.push(setTimeout(finishOpening, 1060));
    window.addEventListener('keydown', skipOnKeyboard, true);
    curtain.addEventListener('pointerdown', finishOpening, { once: true });
    return;
  }
  const words = [['English Teacher', 430], ['Web Developer', 910], ['6+ năm giảng dạy', 1390]];
  for (const [word, delay] of words) {
    openingTimers.push(setTimeout(() => {
      ascii.cancelOpening(greeting);
      greeting.textContent = word;
      ascii.scanOpening(greeting);
    }, delay));
  }
  openingTimers.push(setTimeout(() => { root.dataset.opening = 'lifting'; }, 1940));
  openingTimers.push(setTimeout(finishOpening, 2770));
  window.addEventListener('keydown', skipOnKeyboard, true);
  curtain.addEventListener('pointerdown', finishOpening, { once: true });
}

let enabled = canAnimate();

function applyMotionPolicy() {
  enabled = canAnimate();
  document.body.classList.toggle('motion-off', !enabled);
  motionToggle.disabled = reducedMotion.matches;
  motionToggle.setAttribute('aria-pressed', String(enabled));
  motionToggle.textContent = enabled ? 'Chuyển động: Bật' : 'Chuyển động: Tắt';
  scrollMotion.setEnabled(enabled);
  ascii.setEnabled(enabled);
  if (!enabled) finishOpening();
}

motionToggle.addEventListener('click', () => {
  motionPreference = enabled ? 'off' : 'on';
  try { localStorage.setItem('phu-portfolio-motion', motionPreference); } catch {}
  applyMotionPolicy();
});
reducedMotion.addEventListener('change', applyMotionPolicy);
document.addEventListener('visibilitychange', () => { if (document.hidden) finishOpening(); });
root.classList.add('js-ready');
applyMotionPolicy();
startOpening();
