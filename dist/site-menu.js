export function setupSiteMenu({ cancelScroll = () => {} } = {}) {
  const trigger = document.querySelector('#menu-trigger');
  const header = document.querySelector('.site-header');
  const dialog = document.querySelector('#site-menu');
  const panel = dialog.querySelector('.menu-panel');
  const closeButton = dialog.querySelector('.menu-close');
  let intent = 0;
  const visibility = new IntersectionObserver(([entry]) => {
    trigger.classList.toggle('is-past-header', !entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
  });
  visibility.observe(header);

  function open() {
    intent++;
    if (!dialog.open) {
      cancelScroll();
      dialog.showModal();
      // Establish the offscreen panel before changing its transition target.
      panel.getBoundingClientRect();
    }
    dialog.setAttribute('data-open', '');
    trigger.setAttribute('aria-expanded', 'true');
  }

  async function close(anchor) {
    const request = ++intent;
    dialog.removeAttribute('data-open');
    trigger.setAttribute('aria-expanded', 'false');
    getComputedStyle(panel).transform;
    await Promise.allSettled(panel.getAnimations().map(animation => animation.finished));
    if (intent !== request || !dialog.open) return;

    dialog.close();
    if (anchor) {
      const target = document.querySelector(anchor);
      target.focus({ preventScroll: true });
      if (location.hash === anchor) target.scrollIntoView();
      else location.hash = anchor;
    } else {
      trigger.focus({ preventScroll: true });
    }
  }

  trigger.addEventListener('click', open);
  closeButton.addEventListener('click', () => {
    if (dialog.hasAttribute('data-open')) close();
    else open();
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (dialog.hasAttribute('data-open')) close();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      if (dialog.hasAttribute('data-open')) close();
      return;
    }
    const link = event.target.closest('.menu-links a');
    if (!link || !link.getAttribute('href').startsWith('#') || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    close(link.hash);
  });
}
