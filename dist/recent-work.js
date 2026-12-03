import { getProject } from './projects.js';
import { createReveals } from './reveal.js';

export function setupRecentWork(canAnimate) {
  const board = document.querySelector('.recent-board');
  const list = board?.querySelector('#project-index');
  if (!list) return;
  const desktop = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  const preview = document.createElement('div');
  preview.className = 'recent-preview';
  preview.setAttribute('aria-hidden', 'true');
  board.append(preview);
  board.classList.add('has-recent-preview');
  const reveals = createReveals(canAnimate);

  let active;
  let revision = 0;
  let frame = 0;
  let pointer;

  function position(bounds, fromPointer) {
    const followsPointer = fromPointer && canAnimate();
    const x = followsPointer ? pointer.x : bounds.left + bounds.width * .67;
    const y = followsPointer ? pointer.y : bounds.top + bounds.height / 2;
    preview.style.setProperty('--cursor-x', `${x}px`);
    preview.style.setProperty('--cursor-y', `${y}px`);
  }

  function updatePreview() {
    if (!desktop.matches) return;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!desktop.matches) return;
      const hit = pointer && document.elementFromPoint(pointer.x, pointer.y)?.closest('.recent-link');
      const hovered = hit && list.contains(hit) ? hit : null;
      const focused = list.querySelector('.recent-link:focus-visible');
      const link = hovered || focused;
      const bounds = link?.getBoundingClientRect();
      if (!bounds || bounds.bottom <= 0 || bounds.top >= innerHeight) {
        hide();
        return;
      }
      position(bounds, Boolean(hovered));
      show(link);
    });
  }

  async function show(link) {
    if (active === link) return;
    const project = getProject(link.closest('[data-project]').dataset.project);
    if (!project) return;
    active = link;
    const ticket = ++revision;
    if (preview.classList.contains('is-visible') && preview.lastElementChild?.dataset.project === project.id) return;

    const image = new Image(project.image.width, project.image.height);
    image.alt = project.image.alt;
    image.src = project.image.src;
    try {
      await image.decode();
    } catch {
      if (ticket === revision) preview.classList.remove('is-visible');
      return;
    }
    if (ticket !== revision) return;

    const layer = document.createElement('div');
    layer.className = 'recent-preview-image';
    layer.dataset.project = project.id;
    layer.append(image);
    const animate = canAnimate();
    const wasVisible = preview.classList.contains('is-visible');
    if (wasVisible && animate) {
      preview.append(layer);
      const blend = layer.animate({ opacity: [0, 1] }, { duration: 280, easing: 'ease-out' });
      blend.onfinish = () => {
        while (layer.previousElementSibling) {
          const olderLayer = layer.previousElementSibling;
          reveals.cancel(olderLayer);
          olderLayer.remove();
        }
      };
    } else {
      reveals.cancelAll('media');
      preview.replaceChildren(layer);
    }
    preview.classList.add('is-visible');
    if (!wasVisible && animate) reveals.play(layer, { kind: 'image', preset: 'dither', speed: 1.35, allowTranslation: true });
  }

  function hide() {
    if (!active) return;
    active = null;
    revision++;
    preview.classList.remove('is-visible');
  }

  function trackPointer(event) {
    if (event.pointerType === 'touch' || !desktop.matches) return;
    pointer = { x: event.clientX, y: event.clientY };
    if (active || list.contains(event.target)) updatePreview();
  }

  document.addEventListener('pointermove', trackPointer, { passive: true });
  document.addEventListener('pointerover', trackPointer, { passive: true });
  document.addEventListener('pointerout', event => {
    if (event.relatedTarget || event.pointerType === 'touch') return;
    pointer = null;
    updatePreview();
  });
  window.addEventListener('scroll', () => {
    if (pointer || active) updatePreview();
  }, { passive: true });
  window.addEventListener('resize', updatePreview);
  list.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) pointer = null;
    updatePreview();
  });
  list.addEventListener('focusout', updatePreview);
  desktop.addEventListener('change', () => {
    pointer = null;
    hide();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    pointer = null;
    hide();
  });
}
