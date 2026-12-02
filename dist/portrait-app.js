import { getProject } from './projects.js';
import { createGallery } from './gallery.js';
import { createProjectDialog } from './project-dialog.js';
import { setupScrollMotion } from './scroll-motion.js';
import { setupSiteMenu } from './site-menu.js';
import { setupPortraitAscii } from './portrait-ascii.js';

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('#motion-toggle');
let motionPreference;
try { motionPreference = localStorage.getItem('phu-portfolio-motion'); } catch {}
const canAnimate = () => !reducedMotion.matches && motionPreference !== 'off';

const scrollMotion = setupScrollMotion();
const ascii = setupPortraitAscii(canAnimate);
setupSiteMenu(scrollMotion);
const gallery = createGallery({ onFilterChange: scrollMotion.invalidate });
const projectDialog = createProjectDialog({ getProject, showProject: gallery.showProject });
projectDialog.syncFromLocation({ initial: true });
document.querySelector('#year').textContent = new Date().getFullYear();

const curtain = document.querySelector('.opening-curtain');
const greeting = curtain.querySelector('.opening-word');
const openingTimers = [];

function finishOpening() {
  openingTimers.splice(0).forEach(clearTimeout);
  ascii.cancelOpening(greeting);
  delete root.dataset.opening;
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
  const words = [['English Teacher', 440], ['Web Developer', 880], ['6+ năm giảng dạy', 1320]];
  for (const [word, delay] of words) {
    openingTimers.push(setTimeout(() => {
      ascii.cancelOpening(greeting);
      greeting.textContent = word;
      ascii.scanOpening(greeting);
    }, delay));
  }
  openingTimers.push(setTimeout(() => { root.dataset.opening = 'lifting'; }, 1770));
  openingTimers.push(setTimeout(finishOpening, 2700));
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
