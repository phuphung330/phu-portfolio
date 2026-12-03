import Lenis from './vendor/lenis.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const damp = (current, target, dt, rate = 14, threshold = .15) =>
  Math.abs(target - current) <= threshold ? target : current + (target - current) * (1 - Math.exp(-rate * dt));

export function setupScrollMotion() {
  const hero = document.querySelector('.hero');
  const portrait = document.querySelector('#portrait-stage');
  const band = document.querySelector('.name-band');
  const loop = document.querySelector('.name-loop');
  const footer = document.querySelector('#contact');
  const footerCurve = footer.querySelector('.footer-curve');
  const layers = [...document.querySelectorAll('main [data-entrance], [data-parallax], .project-card')]
    .map(element => ({
      element,
      amount: element.matches('.project-card') ? 34 : element.matches('[data-parallax]') ? 39 : 57,
      top: 0,
      offset: 0
    }));

  let lenis;
  let raf = 0;
  let lastTime = 0;
  let lastY = 0;
  let smoothY = 0;
  let speed = -72;
  let direction = 1;
  let wheelDirection = 0;
  let velocity = 0;
  let phase = 0;
  let repeatWidth = 0;
  let heroEnd = 0;
  let footerStart = 0;
  let footerHeight = 0;
  let viewport = 0;
  let lastDrawY;
  let needsMeasure = true;

  function schedule() {
    if (!raf && lenis && !document.hidden) raf = requestAnimationFrame(tick);
  }

  function invalidate() {
    needsMeasure = true;
    schedule();
  }

  function measure(y) {
    needsMeasure = false;
    viewport = innerHeight;
    heroEnd = hero.offsetHeight;
    footerStart = footer.getBoundingClientRect().top + y;
    footerHeight = footer.offsetHeight;
    repeatWidth = loop.firstElementChild.getBoundingClientRect().width;
    for (const layer of layers) {
      layer.top = layer.element.hidden ? Infinity : layer.element.getBoundingClientRect().top + y - layer.offset;
    }
    const count = repeatWidth ? Math.ceil(band.clientWidth / repeatWidth) + 2 : 3;
    while (loop.childElementCount < count) loop.append(loop.firstElementChild.cloneNode(true));
    while (loop.childElementCount > count) loop.lastElementChild.remove();
  }

  function drawLayers(y) {
    const mobile = innerWidth <= 720;
    const scale = mobile ? .54 : 1;
    const visibleHero = y < heroEnd;
    if (visibleHero) {
      const shift = clamp(smoothY * .14, 0, mobile ? 54 : 105);
      portrait.style.translate = `0 ${shift.toFixed(2)}px`;
      band.style.translate = `0 ${(shift * -.45).toFixed(2)}px`;
    }

    for (const layer of layers) {
      if (!Number.isFinite(layer.top)) continue;
      const progress = clamp((viewport * .94 - (layer.top - smoothY)) / (viewport * .69), 0, 1);
      const offset = Math.round(10 * scale * layer.amount * (1 - progress) ** 1.3) / 10;
      if (offset === layer.offset) continue;
      layer.offset = offset;
      layer.element.style.translate = offset ? `0 ${offset}px` : '';
    }

    const revealDistance = Math.min(viewport * .55, footerHeight);
    const progress = clamp((viewport - (footerStart - smoothY)) / revealDistance, 0, 1);
    const curve = .09 + .91 * (1 - progress) ** 1.55;
    footerCurve.style.setProperty('--curve-scale', curve.toFixed(3));
    footer.style.setProperty('--footer-cover', ((1 - progress) ** 2).toFixed(3));
  }

  function tick(now) {
    raf = 0;
    if (!lenis || document.hidden) return;
    // Let scrollbar drags, keyboard jumps and programmatic navigation take over.
    if (Math.abs(scrollY - lenis.scroll) > 2) cancelScroll();
    lenis.raf(now);
    const y = scrollY;
    const layoutChanged = needsMeasure;
    if (layoutChanged) measure(y);
    const dt = lastTime ? clamp((now - lastTime) / 1000, .004, .05) : 1 / 60;
    lastTime = now;

    const delta = y - lastY;
    lastY = y;
    if (Math.abs(delta) > .3) {
      direction = Math.sign(delta);
      document.documentElement.dataset.scrollDirection = direction > 0 ? 'down' : 'up';
    }
    velocity = damp(velocity, Math.min(Math.abs(delta / dt), 2400), dt, 16, 1);
    smoothY = damp(smoothY, y, dt, 12, .4);

    const heroVisible = y < heroEnd;
    if (heroVisible && repeatWidth > 0) {
      const boost = Math.min(440, velocity * .29);
      speed = damp(speed, -direction * (72 + boost), dt, 20);
      phase = ((phase + speed * dt) % repeatWidth + repeatWidth) % repeatWidth;
      loop.style.translate = `${phase - repeatWidth}px 0`;
    }
    if (layoutChanged || lastDrawY !== smoothY) {
      drawLayers(y);
      lastDrawY = smoothY;
    }
    if (heroVisible || smoothY !== y || lenis.isScrolling === 'smooth') schedule();
    else lastTime = 0;
  }

  function cancelScroll() {
    if (lenis?.isScrolling === 'smooth') lenis.reset();
  }

  function handleInput({ event, deltaY }) {
    if (event.type === 'wheel' && !event.ctrlKey && deltaY) {
      const nextDirection = Math.sign(deltaY);
      if (wheelDirection && nextDirection !== wheelDirection) cancelScroll();
      wheelDirection = nextDirection;
    }
    schedule();
  }

  function setEnabled(enabled) {
    if (enabled === Boolean(lenis)) return;
    if (enabled) {
      lastY = smoothY = scrollY;
      velocity = 0;
      wheelDirection = 0;
      lenis = new Lenis({ lerp: .12, virtualScroll: handleInput });
      invalidate();
      return;
    }

    lenis.destroy();
    lenis = null;
    cancelAnimationFrame(raf);
    raf = lastTime = 0;
    for (const element of [portrait, band, loop]) element.style.removeProperty('translate');
    footerCurve.style.removeProperty('--curve-scale');
    footer.style.removeProperty('--footer-cover');
    for (const layer of layers) {
      layer.offset = 0;
      layer.element.style.removeProperty('translate');
    }
  }

  const layout = new ResizeObserver(invalidate);
  layout.observe(document.querySelector('main'));
  layout.observe(footer);
  document.fonts?.ready.then(invalidate);
  window.addEventListener('resize', invalidate, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('popstate', cancelScroll);
  document.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]')) cancelScroll();
  }, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelScroll();
      cancelAnimationFrame(raf);
      raf = lastTime = 0;
    } else {
      lastY = smoothY = scrollY;
      invalidate();
    }
  });
  return { cancelScroll, invalidate, setEnabled };
}
