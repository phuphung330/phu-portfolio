import { createGallery } from './gallery.js';
import { setupProjectCards } from './project-cards.js';
import { setupSiteMenu } from './site-menu.js';
import { setupPortraitAscii } from './portrait-ascii.js';
import { setupPageTransitions } from './page-transition.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionPreference;
try { motionPreference = localStorage.getItem('phu-portfolio-motion'); } catch {}
const canAnimate = () => !reducedMotion.matches && motionPreference !== 'off';
setupSiteMenu();
setupPageTransitions(canAnimate);
createGallery();
if (canAnimate()) setupProjectCards();
const ascii = setupPortraitAscii(canAnimate);
const syncMotion = () => {
  document.body.classList.toggle('motion-off', !canAnimate());
  ascii.setEnabled(canAnimate());
};
reducedMotion.addEventListener('change', syncMotion);
document.documentElement.classList.add('js-ready');
syncMotion();
