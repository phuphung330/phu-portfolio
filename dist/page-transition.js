import { getProject } from './projects.js';
import { projectWordmarkParts } from './project-wordmarks.js';

const homePath = new URL('.', import.meta.url).pathname;

export function setupPageTransitions(canAnimate) {
  let curtain;
  let timeout;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || !canAnimate()) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin || destination.pathname === location.pathname) return;
    if (!destination.pathname.endsWith('/index.html') && !destination.pathname.endsWith('/')) return;
    event.preventDefault();
    if (curtain) return;

    const drawer = link.closest('dialog');
    if (drawer?.open) {
      drawer.removeAttribute('data-open');
      drawer.close();
      document.querySelector('#menu-trigger').setAttribute('aria-expanded', 'false');
    }
    curtain = document.createElement('div');
    curtain.className = 'page-leave route-surface';
    curtain.setAttribute('aria-hidden', 'true');
    const slug = destination.pathname.match(/\/work\/([a-z0-9-]+)(?:\/index\.html|\/)?$/)?.[1];
    const project = getProject(slug);
    if (project) {
      curtain.dataset.project = project.id;
      const word = document.createElement('span');
      word.className = 'route-word project-wordmark';
      for (const part of projectWordmarkParts(project)) {
        const segment = document.createElement('span');
        segment.textContent = part;
        word.append(segment);
      }
      curtain.append(word);
    } else {
      const word = document.createElement('span');
      word.className = 'route-word';
      word.textContent = destination.pathname.replace(/index\.html$/, '') === homePath
        ? 'Home'
        : link.dataset.routeTitle || link.textContent.replace(/[←↗]/g, '').trim();
      curtain.append(word);
    }
    document.body.append(curtain);
    const navigate = () => {
      if (!timeout) return;
      clearTimeout(timeout);
      timeout = 0;
      location.assign(destination.href);
    };
    timeout = setTimeout(navigate, 700);
    const slide = curtain.animate(
      [{ transform: 'translateY(100%)', borderRadius: '50% 50% 0 0 / 7svh 7svh 0 0' }, { transform: 'translateY(0)', borderRadius: '0' }],
      { duration: 520, easing: 'cubic-bezier(.55, .04, .26, 1)', fill: 'both' }
    );
    slide.finished.then(navigate, navigate);
  });
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    clearTimeout(timeout);
    timeout = 0;
    curtain?.remove();
    curtain = null;
  });
}
