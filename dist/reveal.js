import { createAsciiReveal } from './vendor/ascii-reveal.js';

/**
 * Hardened ASCII reveal lifecycle manager.
 * Contract:
 *   play(target, { kind, preset, origin, signal }) -> Promise<'done' | 'canceled' | 'skipped'>
 *   cancel(target)
 *   cancelAll(filterKind?) // omit for all, or pass 'media' | 'image' | 'detail' | 'heading' | 'hero'
 *
 * Guarantees:
 * - Single owner token per target; no stale decode can hide or overlay a replaced/hidden image.
 * - Max one concurrent media ('image' | 'detail') reveal; 'detail' preempts background media.
 * - Max 700ms cancelable decode waiter; zero artificial delay when image is already cached/decoded.
 * - Two-RAF stableRect verification (<= 2px drift) and clip-ancestor check before painting glyphs.
 * - Narrow error handling and guaranteed cleanup of controller, [data-ar-m], --ar-o, and .ar-overlay.
 */
const DECODE_DEADLINE_MS = 700;

class RevealAbortError extends Error {}
class RevealTimeoutError extends Error {}
class RevealMediaError extends Error {}

export function createReveals(isEnabled) {
  const runs = new Map();
  const isCoarsePointer = () => window.matchMedia?.('(pointer: coarse)').matches ?? false;

  const isMediaKind = kind => kind === 'image' || kind === 'detail';

  function owns(run) {
    return (
      runs.get(run.target) === run &&
      !run.aborted &&
      !run.abortController.signal.aborted &&
      !run.externalSignal?.aborted
    );
  }

  function cleanupDomResidue(target) {
    if (!target || !target.isConnected) return;
    target.querySelectorAll('.ar-overlay').forEach(node => node.remove());
    const release = el => {
      el.removeAttribute('data-ar-m');
      el.removeAttribute('data-ar-t');
      el.removeAttribute('data-ar-tc');
      el.removeAttribute('data-ar-s');
      el.removeAttribute('data-ar-f');
      el.style.removeProperty('--ar-o');
    };
    release(target);
    target.querySelectorAll('[data-ar-m],[data-ar-t],[data-ar-tc],[data-ar-s],[data-ar-f]').forEach(release);
  }

  function disposeOwnedRun(run) {
    run.aborted = true;
    if (run.externalSignal && run.onExternalAbort) {
      run.externalSignal.removeEventListener('abort', run.onExternalAbort);
      run.onExternalAbort = null;
    }
    const controller = run.controller;
    run.controller = null;
    if (controller) {
      try {
        controller.destroy();
      } catch {
        // Ensure residue cleanup still runs even if vendor controller throws during teardown.
      }
    }
    if (runs.get(run.target) === run) {
      runs.delete(run.target);
      cleanupDomResidue(run.target);
    }
  }

  function cancel(target) {
    const run = runs.get(target);
    if (!run) return;
    run.aborted = true;
    run.abortController.abort();
    disposeOwnedRun(run);
  }

  function cancelAll(filterKind) {
    for (const [target, run] of [...runs.entries()]) {
      if (!filterKind) {
        cancel(target);
      } else if (filterKind === 'media') {
        if (run.media) cancel(target);
      } else if (run.kind === filterKind) {
        cancel(target);
      }
    }
  }

  function claim(target, options) {
    const kind = options.kind || 'heading';
    const media = isMediaKind(kind);

    // Preempt any prior run on the same target.
    cancel(target);

    // Enforce single active media reveal; dialog user-triggered ('detail') also preempts headings.
    if (media) {
      cancelAll('media');
    }
    if (kind === 'detail') {
      cancelAll('heading');
    }

    const image = media ? (target.matches('img') ? target : target.querySelector('img')) : null;
    const abortController = new AbortController();
    const run = {
      target,
      kind,
      preset: options.preset || (media ? 'dither' : 'decode'),
      origin: options.origin || 'center',
      speed: options.speed,
      allowTranslation: options.allowTranslation === true,
      media,
      image,
      expectedSrcAttr: image ? image.getAttribute('src') : null,
      expectedCurrentSrc: image ? image.currentSrc : null,
      controller: null,
      abortController,
      externalSignal: options.signal || null,
      onExternalAbort: null,
      aborted: false
    };

    if (run.externalSignal) {
      if (run.externalSignal.aborted) {
        run.aborted = true;
        abortController.abort();
      } else {
        run.onExternalAbort = () => {
          if (runs.get(target) === run) cancel(target);
        };
        run.externalSignal.addEventListener('abort', run.onExternalAbort, { once: true });
      }
    }

    runs.set(target, run);
    return run;
  }

  function waitUntilDecoded(run, timeoutMs = DECODE_DEADLINE_MS) {
    const img = run.image;
    if (!img) return Promise.reject(new RevealMediaError('Missing image target'));
    if (!owns(run)) return Promise.reject(new RevealAbortError('Canceled before decode'));
    if (img.complete && img.naturalWidth > 0) {
      run.expectedCurrentSrc = img.currentSrc || img.src;
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        img.removeEventListener('load', onLoad);
        img.removeEventListener('error', onError);
        run.abortController.signal.removeEventListener('abort', onAbort);
        fn(value);
      };

      const onAbort = () => done(reject, new RevealAbortError('Aborted while waiting for image decode'));
      const onError = () => done(reject, new RevealMediaError('Image failed to load'));
      const onLoad = () => {
        if (!img.naturalWidth) return done(reject, new RevealMediaError('Image loaded with zero width'));
        run.expectedCurrentSrc = img.currentSrc || img.src;
        done(resolve);
      };

      const timer = window.setTimeout(() => {
        done(reject, new RevealTimeoutError('Image decode exceeded deadline'));
      }, timeoutMs);

      run.abortController.signal.addEventListener('abort', onAbort, { once: true });
      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', onError, { once: true });

      if (typeof img.decode === 'function') {
        img.decode().then(
          () => {
            if (!img.naturalWidth) done(reject, new RevealMediaError('Decoded image has zero width'));
            else {
              run.expectedCurrentSrc = img.currentSrc || img.src;
              done(resolve);
            }
          },
          () => {
            // If decode() rejects while still loading, let load/error or deadline settle it;
            // if already complete with 0 naturalWidth, fail immediately.
            if (img.complete && !img.naturalWidth) {
              done(reject, new RevealMediaError('Image decode failed'));
            }
          }
        );
      }
    });
  }

  function findClipBounds(el) {
    let left = 0;
    let top = 0;
    let right = window.innerWidth;
    let bottom = window.innerHeight;
    let node = el.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = window.getComputedStyle(node);
      const ox = style.overflowX;
      const oy = style.overflowY;
      if (ox === 'hidden' || ox === 'auto' || ox === 'scroll' || ox === 'clip' ||
          oy === 'hidden' || oy === 'auto' || oy === 'scroll' || oy === 'clip') {
        const r = node.getBoundingClientRect();
        left = Math.max(left, r.left);
        top = Math.max(top, r.top);
        right = Math.min(right, r.right);
        bottom = Math.min(bottom, r.bottom);
      }
      node = node.parentElement;
    }
    return { left, top, right, bottom };
  }

  function eligible(run, rect) {
    if (!isEnabled() || document.hidden) return false;
    const { target, kind, media, image } = run;
    if (!target || !target.isConnected) return false;
    if (target.closest('[hidden]')) return false;

    const ownerDialog = target.closest('dialog');
    if (ownerDialog && !ownerDialog.open) return false;
    if (kind !== 'detail' && document.querySelector('dialog[open]')) return false;

    if (media) {
      if (!image || !image.isConnected || !image.complete || image.naturalWidth <= 0) return false;
      if (run.expectedSrcAttr && image.getAttribute('src') !== run.expectedSrcAttr) return false;
      if (run.expectedCurrentSrc && image.currentSrc && image.currentSrc !== run.expectedCurrentSrc) return false;
    }

    const r = rect || (media ? image.getBoundingClientRect() : target.getBoundingClientRect());
    if (!r || r.width < 2 || r.height < 2) return false;

    // Must intersect viewport.
    if (r.bottom <= 0 || r.top >= window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) {
      return false;
    }

    if (media) {
      const clip = findClipBounds(image);
      const visW = Math.min(r.right, clip.right) - Math.max(r.left, clip.left);
      const visH = Math.min(r.bottom, clip.bottom) - Math.max(r.top, clip.top);
      // Require meaningful visible fraction inside clip + viewport (at least 45% area visible).
      if (visW <= 0 || visH <= 0) return false;
      const visibleRatio = (visW * visH) / (r.width * r.height);
      if (visibleRatio < 0.45) return false;
    }

    return true;
  }

  function stableRect(run, maxDrift = 2) {
    const measureEl = run.media && run.image ? run.image : run.target;
    return new Promise(resolve => {
      if (!owns(run) || !measureEl?.isConnected) return resolve(null);
      requestAnimationFrame(() => {
        if (!owns(run) || !measureEl.isConnected) return resolve(null);
        const r1 = measureEl.getBoundingClientRect();
        requestAnimationFrame(() => {
          if (!owns(run) || !measureEl.isConnected) return resolve(null);
          const r2 = measureEl.getBoundingClientRect();
          const drift = Math.max(
            run.allowTranslation ? 0 : Math.abs(r2.left - r1.left),
            run.allowTranslation ? 0 : Math.abs(r2.top - r1.top),
            Math.abs(r2.width - r1.width),
            Math.abs(r2.height - r1.height)
          );
          resolve(drift <= maxDrift ? r2 : null);
        });
      });
    });
  }

  function normalizeOrigin(origin, rect) {
    if (origin === 'pointer') {
      return isCoarsePointer() ? 'center' : 'pointer';
    }
    if (origin === 'center' || origin === 'top-left') return origin;
    if (origin === 'bottom-right') {
      return { x: rect.right, y: rect.bottom };
    }
    if (origin && typeof origin === 'object' && Number.isFinite(origin.x) && Number.isFinite(origin.y)) {
      return { x: origin.x, y: origin.y };
    }
    return 'center';
  }

  function controllerOptions(run) {
    const speed = run.speed ?? (run.media ? 0.9 : (run.kind === 'hero' ? 0.8 : 1));
    return {
      preset: run.preset,
      lazy: false,
      duration: 'fast',
      speed,
      fallback: true,
      ...(run.media ? { selector: 'img', media: 'img' } : {})
    };
  }

  function runOptions(run, rect) {
    return {
      origin: normalizeOrigin(run.origin, rect),
      preset: run.preset,
      duration: 'fast'
    };
  }

  async function play(target, options = {}) {
    if (!target || !isEnabled()) return 'skipped';
    const run = claim(target, options);

    try {
      if (!owns(run)) return 'canceled';

      if (run.media) {
        await waitUntilDecoded(run, DECODE_DEADLINE_MS);
      }
      if (!owns(run)) return 'canceled';
      if (!eligible(run)) return 'skipped';

      const snapshot = await stableRect(run, 2);
      if (!owns(run)) return 'canceled';
      if (!snapshot || !eligible(run, snapshot)) return 'skipped';

      run.controller = createAsciiReveal(target, controllerOptions(run));
      await run.controller.reveal(runOptions(run, snapshot));
      return owns(run) ? 'done' : 'canceled';
    } catch (error) {
      if (error instanceof RevealAbortError || !owns(run)) {
        return 'canceled';
      }
      if (error instanceof RevealTimeoutError || error instanceof RevealMediaError) {
        return 'skipped';
      }
      if (!run.media) {
        console.warn('ASCII reveal skipped; content stays visible.', error);
      }
      return 'skipped';
    } finally {
      disposeOwnedRun(run);
    }
  }

  return {
    play,
    cancel,
    cancelAll,
    isRunning: target => runs.has(target)
  };
}
