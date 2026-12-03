(() => {
  const desktop = matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)');
  const root = document.documentElement;
  root.classList.add('has-overlay-scrollbar');

  document.addEventListener('DOMContentLoaded', () => {
    const track = document.createElement('div');
    const thumb = document.createElement('span');
    track.className = 'overlay-scrollbar';
    thumb.className = 'overlay-scrollbar-thumb';
    track.setAttribute('aria-hidden', 'true');
    track.append(thumb);
    document.body.append(track);

    let maxScroll = 0;
    let travel = 0;
    let thumbHeight = 0;
    let thumbY = 0;
    let dragOffset = 0;
    let hideTimer = 0;
    let frame = 0;

    function paint() {
      thumbY = maxScroll ? Math.min(1, Math.max(0, scrollY / maxScroll)) * travel : 0;
      thumb.style.transform = `translateY(${thumbY}px)`;
    }

    function measure() {
      const viewport = root.clientHeight;
      const docHeight = document.scrollingElement.scrollHeight;
      const height = Math.max(0, viewport - 4);
      maxScroll = Math.max(0, docHeight - viewport);
      thumbHeight = Math.min(height, Math.max(28, height * viewport / Math.max(docHeight, 1)));
      travel = height - thumbHeight;
      track.hidden = !desktop.matches || maxScroll === 0;
      thumb.style.height = `${thumbHeight}px`;
      paint();
    }

    document.addEventListener('scroll', () => {
      if (track.hidden) return;
      track.classList.add('is-scrolling');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => track.classList.remove('is-scrolling'), 300);
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    }, { passive: true });

    function seek(event) {
      if (!travel) return;
      scrollTo({ top: (event.clientY - 2 - dragOffset) / travel * maxScroll, behavior: 'instant' });
    }

    track.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !travel) return;
      event.preventDefault();
      dragOffset = event.target === thumb ? event.clientY - thumbY - 2 : thumbHeight / 2;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
      seek(event);
    });
    track.addEventListener('pointermove', event => {
      if (track.hasPointerCapture(event.pointerId)) seek(event);
    });
    track.addEventListener('lostpointercapture', () => track.classList.remove('is-dragging'));

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('resize', measure, { passive: true });
    desktop.addEventListener('change', measure);
    measure();
  }, { once: true });
})();
