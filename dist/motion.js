import { gsap, ScrollTrigger } from './animation.js';

/**
 * Scroll-driven storytelling and micro-interactions.
 *
 * Hero determinism:
 * - Pinned ONLY on tall desktop (width >= 900px && height >= 760px) with pin <= 1.4x viewport height.
 * - Mobile & short desktop render unpinned static intro + sculpture + CTAs for friction-free scrolling.
 * - Deterministic normalized keyframes:
 *     teach rest   at p = 0.08
 *     build rest   at p = 0.50
 *     connect rest at p = 0.91
 *   Scrolling down and scrolling back up converge to identical poses (<= 1px / 0.2 deg).
 */
export function createMotion(scene, reveals) {
  let context = null;
  let enabled = true;
  let lastPinEligible = null;
  let lastWidth = window.innerWidth;
  let resizeTimer = 0;
  let chapterSettleTimer = 0;
  let lastBuildRevealAt = 0;
  let lastBuildDirection = 0;

  const hero = document.querySelector('.hero');
  const header = document.querySelector('.site-header');
  const chapters = [...document.querySelectorAll('.chapter')];
  const interactiveSelector = '.cta-primary,.contact-title>b,.social-flaps>a,.manifesto-eyes b';

  const canPinHero = () => enabled && window.innerWidth >= 900 && window.innerHeight >= 760;

  function resetHeroStyles() {
    gsap.killTweensOf('.site-header,.hero-ink,.hero-word,.hero-panel,.hero-caption,.hero-art,.chapter-progress,.hero-scroll-sign');
    gsap.killTweensOf(interactiveSelector);
    gsap.set(interactiveSelector, { clearProps: 'transform' });
    gsap.set('.site-header,.hero-ink,.hero-word,.hero-panel,.hero-caption,.hero-art,.chapter-progress,.hero-scroll-sign', {
      clearProps: 'transform,opacity,visibility'
    });
    header?.classList.remove('header-away', 'header-scrolled');
    chapters.forEach((item, i) => item.classList.toggle('is-active', i === 0));
    if (hero) hero.dataset.beat = '0';
    scene?.setProgress?.(0);
  }

  function scheduleBuildTerminal(direction) {
    clearTimeout(chapterSettleTimer);
    if (!enabled || !reveals) return;
    const now = performance.now();
    if (now - lastBuildRevealAt < 900) return;
    if (direction === lastBuildDirection) return;

    chapterSettleTimer = window.setTimeout(() => {
      if (!enabled || hero?.dataset.beat !== '1') return;
      if (performance.now() - lastBuildRevealAt < 900) return;
      const word = document.querySelector('.panel-build .hero-line:last-child .hero-word');
      if (!word) return;
      lastBuildRevealAt = performance.now();
      lastBuildDirection = direction;
      reveals.play(word, { kind: 'hero', preset: 'terminal', origin: 'top-left' });
    }, 180);
  }

  function build() {
    clearTimeout(chapterSettleTimer);
    context?.revert();
    context = null;
    resetHeroStyles();

    const pinHero = canPinHero();
    lastPinEligible = pinHero;
    document.body.classList.toggle('has-motion', enabled);
    hero?.classList.toggle('is-unpinned', !pinHero);

    if (!enabled) {
      ScrollTrigger.refresh();
      return;
    }

    context = gsap.context(() => {
      if (pinHero && hero) {
        let beat = 0;
        let scrollDir = 1;
        // Total duration = 1.0 so timeline timestamps equal normalized ScrollTrigger progress p.
        const timeline = gsap.timeline({
          scrollTrigger: {
            id: 'hero-story',
            trigger: hero,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 1.35)}`,
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            refreshPriority: 10,
            invalidateOnRefresh: true,
            onUpdate: self => {
              scrollDir = self.direction || scrollDir;
            }
          },
          onUpdate: () => {
            const p = timeline.progress();
            scene?.setProgress?.(p);
            // Hysteresis for status label only; never alters geometry poses.
            let next = beat;
            if (p < 0.30) next = 0;
            else if (p >= 0.34 && p < 0.70) next = 1;
            else if (p >= 0.74) next = 2;

            if (next !== beat) {
              beat = next;
              hero.dataset.beat = String(beat);
              chapters.forEach((item, i) => item.classList.toggle('is-active', i === beat));
              if (beat === 1) scheduleBuildTerminal(scrollDir);
              else clearTimeout(chapterSettleTimer);
            }
          }
        });

        // Anchor full 0..1 duration
        timeline.to({}, { duration: 1 }, 0);

        // Teach rest cleanly spans [0.00, 0.18] (rest target p = 0.08)
        timeline
          .to('.panel-teach .hero-word', {
            yPercent: -115,
            rotationX: 20,
            stagger: 0.025,
            duration: 0.15,
            ease: 'power2.inOut'
          }, 0.18)
          .set('.panel-teach', { autoAlpha: 0 }, 0.355)
          .to('.caption-teach', { autoAlpha: 0, y: -10, duration: 0.10, ease: 'power2.out' }, 0.20)

          // Build enters [0.28, 0.44], rests cleanly across [0.44, 0.60] (rest target p = 0.50)
          .set('.panel-build', { autoAlpha: 1 }, 0.28)
          .fromTo('.panel-build .hero-word',
            { yPercent: 115, rotationX: -20 },
            { yPercent: 0, rotationX: 0, stagger: 0.025, duration: 0.14, ease: 'power3.out' },
            0.28
          )
          .fromTo('.caption-build',
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.10, ease: 'power3.out' },
            0.34
          )

          // Build exits [0.62, 0.76]
          .to('.panel-build .hero-word', {
            yPercent: -115,
            rotationX: 20,
            stagger: 0.025,
            duration: 0.14,
            ease: 'power2.inOut'
          }, 0.62)
          .set('.panel-build', { autoAlpha: 0 }, 0.785)
          .to('.caption-build', { autoAlpha: 0, y: -10, duration: 0.09, ease: 'power2.out' }, 0.63)

          // Connect enters [0.72, 0.86], rests cleanly across [0.86, 1.00] (rest target p = 0.91)
          .set('.panel-connect', { autoAlpha: 1 }, 0.72)
          .fromTo('.panel-connect .hero-word',
            { yPercent: 115, rotationX: -20 },
            { yPercent: 0, rotationX: 0, stagger: 0.025, duration: 0.14, ease: 'power3.out' },
            0.72
          )
          .fromTo('.caption-connect',
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.10, ease: 'power3.out' },
            0.76
          )
          .to('.chapter-progress', { scaleX: 1, duration: 1, ease: 'none' }, 0)
          .to('.hero-scroll-sign', { rotation: 180, duration: 1, ease: 'none' }, 0);
      } else if (hero) {
        // Unpinned hero still smoothly transitions sculpture progress while hero scrolls through.
        ScrollTrigger.create({
          id: 'hero-unpinned',
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          onUpdate: self => scene?.setProgress?.(self.progress)
        });
      }

      // Ticker responds to scroll direction.
      const tickerTrack = document.querySelector('.ticker-track');
      let ticker = null;
      if (tickerTrack) {
        ticker = gsap.to(tickerTrack, { xPercent: -50, duration: 30, repeat: -1, ease: 'none' });
        ticker.totalTime(300);
      }

      let headerTween = null;
      let tickerSpeedTween = null;
      let lastDirection = 1;
      let headerHidden = false;
      const tiltInk = gsap.quickTo('.hero-ink', 'skewY', { duration: 0.45, ease: 'power3.out' });
      const resetInk = gsap.delayedCall(0.12, () => tiltInk(0)).pause();

      ScrollTrigger.create({
        id: 'direction-motion',
        start: 0,
        end: 'max',
        onUpdate: self => {
          const velocity = self.getVelocity();
          const direction = self.direction;

          if (ticker && direction !== lastDirection) {
            lastDirection = direction;
            tickerSpeedTween?.kill();
            tickerSpeedTween = gsap.to(ticker, { timeScale: direction, duration: 0.4 });
          }

          if (header) {
            const scrolled = window.scrollY > 80;
            header.classList.toggle('header-scrolled', scrolled);
            const lockedOpen =
              header.classList.contains('has-open-popover') ||
              header.matches(':focus-within') ||
              Boolean(document.querySelector('dialog[open]'));
            const shouldHide = scrolled && direction > 0 && !lockedOpen;
            if (shouldHide !== headerHidden) {
              headerHidden = shouldHide;
              header.classList.toggle('header-away', shouldHide);
              headerTween?.kill();
              headerTween = gsap.to(header, {
                yPercent: shouldHide ? -105 : 0,
                duration: 0.32,
                ease: 'power2.out'
              });
            }
          }

          if (pinHero && hero && hero.getBoundingClientRect().bottom > 0) {
            tiltInk(gsap.utils.clamp(-0.6, 0.6, velocity / -4200));
            resetInk.restart(true);
          }
        }
      });

      const reversible = { toggleActions: 'play none none reverse' };

      document.querySelectorAll('.section-kicker').forEach(kicker => {
        gsap.fromTo(
          kicker,
          { '--rule-progress': 0 },
          {
            '--rule-progress': 1,
            ease: 'none',
            scrollTrigger: { trigger: kicker, start: 'top 92%', end: 'top 60%', scrub: 0.4 }
          }
        );
      });

      const aboutLead = document.querySelector('.about-lead');
      if (aboutLead) {
        gsap.fromTo(
          aboutLead,
          { '--read-progress': '18%' },
          {
            '--read-progress': '100%',
            ease: 'none',
            scrollTrigger: { trigger: '.about-copy', start: 'top 86%', end: 'top 38%', scrub: 0.4 }
          }
        );
      }

      const asterisk = document.querySelector('.asterisk');
      if (asterisk) {
        gsap.to(asterisk, {
          rotation: 180,
          ease: 'none',
          scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: 0.55 }
        });
      }

      const giantStar = document.querySelector('.giant-star');
      if (giantStar) {
        gsap.to(giantStar, {
          rotation: -140,
          ease: 'none',
          scrollTrigger: { trigger: '.expertise', start: 'top bottom', end: 'bottom top', scrub: 0.55 }
        });
      }

      gsap.from('.skills-list details', {
        y: 44,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.skills-list', start: 'top 86%', ...reversible }
      });

      document.querySelectorAll('.manifesto-line').forEach((line, i) => {
        gsap.fromTo(
          line,
          { xPercent: i % 2 ? 6 : -6 },
          {
            xPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.manifesto', start: 'top 88%', end: 'top 20%', scrub: 0.5 }
          }
        );
      });

      gsap.from('.social-flaps > a', {
        rotationX: -28,
        opacity: 0,
        transformOrigin: '50% 0%',
        stagger: 0.1,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.social-flaps', start: 'top 92%', ...reversible }
      });

      return () => {
        resetInk.kill();
        headerTween?.kill();
        tiltInk.tween.kill();
        tickerSpeedTween?.kill();
      };
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  // Hover micro-interactions (mouse pointer only, touch never triggers hover sticks).
  const listeners = [];
  document.querySelectorAll('.cta-primary,.contact-title>b').forEach(element => {
    const move = event => {
      if (!enabled || event.pointerType !== 'mouse') return;
      const r = element.getBoundingClientRect();
      gsap.to(element, {
        x: (event.clientX - r.left - r.width / 2) * 0.1,
        y: (event.clientY - r.top - r.height / 2) * 0.1,
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    };
    const leave = () => {
      if (enabled) gsap.to(element, { x: 0, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    };
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerleave', leave);
    listeners.push(() => {
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', leave);
    });
  });

  const manifesto = document.querySelector('.manifesto');
  const onManifestoMove = event => {
    if (!enabled || event.pointerType !== 'mouse') return;
    const face = document.querySelector('.manifesto-eyes');
    if (!face) return;
    const r = face.getBoundingClientRect();
    const x = Math.max(-12, Math.min(12, (event.clientX - r.left - r.width / 2) / 28));
    const y = Math.max(-10, Math.min(10, (event.clientY - r.top - r.height / 2) / 30));
    gsap.to('.manifesto-eyes b', { x, y, duration: 0.3 });
  };
  manifesto?.addEventListener('pointermove', onManifestoMove, { passive: true });

  const onResize = () => {
    const nextEligible = canPinHero();
    const widthChanged = window.innerWidth !== lastWidth;
    if (!widthChanged && nextEligible === lastPinEligible) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => build(), 160);
  };
  window.addEventListener('resize', onResize);

  build();

  return {
    setEnabled(value) {
      const next = Boolean(value);
      if (enabled === next) return;
      enabled = next;
      build();
    },
    refresh() {
      ScrollTrigger.refresh();
    },
    destroy() {
      clearTimeout(resizeTimer);
      clearTimeout(chapterSettleTimer);
      window.removeEventListener('resize', onResize);
      context?.revert();
      gsap.killTweensOf(interactiveSelector);
      listeners.forEach(fn => fn());
      manifesto?.removeEventListener('pointermove', onManifestoMove);
    }
  };
}
