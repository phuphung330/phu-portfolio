/**
 * Accessible project case-study dialog with deep-link hash routing (#project-<slug>),
 * Back/Forward synchronization, Escape & backdrop close, 1:1 zoom, and explicit ASCII replay.
 *
 * Export contract:
 * createProjectDialog({ getProject, showProject, reveals, isMotionEnabled }) -> { open, close, syncFromLocation, destroy }
 */
const PROJECT_HASH_RE = /^#project-([a-z0-9-]+)$/i;

export function createProjectDialog({ getProject, showProject, reveals, isMotionEnabled } = {}) {
  const dialog = document.querySelector('#project-dialog');
  if (!dialog) {
    return { open: () => false, close: () => {}, syncFromLocation: () => {}, destroy: () => {} };
  }

  const indexEl = dialog.querySelector('#dialog-index');
  const closeBtn = dialog.querySelector('#dialog-close');
  const viewRealBtn = dialog.querySelector('#dialog-view-real');
  const viewAsciiBtn = dialog.querySelector('#dialog-view-ascii');
  const zoomBtn = dialog.querySelector('#image-zoom');
  const originalTopLink = dialog.querySelector('#image-original');
  const imageWrap = dialog.querySelector('#dialog-image-wrap');
  const imageEl = dialog.querySelector('#dialog-image');
  const categoryEl = dialog.querySelector('#dialog-category');
  const titleEl = dialog.querySelector('#dialog-title');
  const descEl = dialog.querySelector('#dialog-description');
  const approachEl = dialog.querySelector('#dialog-approach');
  const featuresEl = dialog.querySelector('#dialog-features');
  const techEl = dialog.querySelector('#dialog-tech');
  const liveLinkEl = dialog.querySelector('#dialog-link');
  const rawBottomLink = dialog.querySelector('#dialog-raw-bottom');

  let activeProjectId = null;
  let triggerEl = null;
  let openedDirect = false;
  let returnHash = '#work';
  let generation = 0;
  let asciiAbort = null;

  const isVisibleFocusable = el =>
    Boolean(el && el.isConnected && !el.closest('[hidden]') && el.getClientRects().length > 0);

  function setAsciiButtonState(running) {
    if (!viewRealBtn || !viewAsciiBtn) return;
    const motionOn = typeof isMotionEnabled === 'function' ? isMotionEnabled() : true;
    viewAsciiBtn.disabled = !motionOn;
    if (running) {
      viewRealBtn.classList.remove('is-active');
      viewRealBtn.setAttribute('aria-pressed', 'false');
      viewAsciiBtn.classList.add('is-active');
      viewAsciiBtn.setAttribute('aria-pressed', 'true');
      viewAsciiBtn.textContent = 'Đang chạy ASCII…';
    } else {
      viewRealBtn.classList.add('is-active');
      viewRealBtn.setAttribute('aria-pressed', 'true');
      viewAsciiBtn.classList.remove('is-active');
      viewAsciiBtn.setAttribute('aria-pressed', 'false');
      viewAsciiBtn.textContent = motionOn ? 'Xem hiệu ứng ASCII' : 'ASCII (đang tắt)';
    }
  }

  function cancelDialogAscii() {
    generation++;
    if (asciiAbort) {
      asciiAbort.abort();
      asciiAbort = null;
    }
    reveals?.cancel(imageWrap);
    setAsciiButtonState(false);
  }

  function setZoom(zoomed) {
    if (!imageWrap || !zoomBtn) return;
    cancelDialogAscii();
    imageWrap.classList.toggle('zoomed', zoomed);
    zoomBtn.setAttribute('aria-pressed', String(zoomed));
    zoomBtn.textContent = zoomed ? 'Thu về vừa khung ⤡' : 'Phóng to 1:1 ⤢';
  }

  function renderProject(project) {
    if (indexEl) indexEl.textContent = `SELECTED WORK / ${project.index}`;
    if (categoryEl) categoryEl.textContent = project.categoryLabel;
    if (titleEl) titleEl.textContent = project.title;
    if (descEl) descEl.textContent = project.context;
    if (approachEl) approachEl.textContent = project.approach;

    if (imageEl) {
      imageEl.src = project.image.src;
      imageEl.alt = project.image.alt;
      imageEl.width = project.image.width;
      imageEl.height = project.image.height;
    }
    if (originalTopLink) originalTopLink.href = project.image.src;
    if (rawBottomLink) rawBottomLink.href = project.image.src;

    if (featuresEl) {
      featuresEl.replaceChildren();
      project.features.forEach(text => {
        const li = document.createElement('li');
        li.textContent = text;
        featuresEl.append(li);
      });
    }

    if (techEl) {
      techEl.replaceChildren();
      project.tech.forEach(label => {
        const span = document.createElement('span');
        span.textContent = label;
        techEl.append(span);
      });
    }

    if (liveLinkEl) {
      if (project.liveUrl) {
        liveLinkEl.hidden = false;
        liveLinkEl.href = project.liveUrl;
      } else {
        liveLinkEl.hidden = true;
        liveLinkEl.removeAttribute('href');
      }
    }

    setZoom(false);
    setAsciiButtonState(false);
  }

  function open(id, trigger = null, { pushHistory = true, direct = false } = {}) {
    const project = getProject?.(id);
    if (!project) return false;
    if (typeof dialog.showModal !== 'function') return false;

    const card = showProject?.(id);
    cancelDialogAscii();
    reveals?.cancelAll('image');

    activeProjectId = id;
    triggerEl = trigger || card?.querySelector('a[data-open]') || null;
    openedDirect = direct;
    if (pushHistory) {
      const currentHash = window.location.hash;
      returnHash = currentHash && !PROJECT_HASH_RE.test(currentHash) ? currentHash : '#work';
      const targetHash = `#project-${id}`;
      if (window.location.hash !== targetHash || window.history.state?.portfolioProjectId !== id) {
        window.history.pushState(
          { portfolioProjectId: id, returnHash },
          '',
          `${window.location.pathname}${window.location.search}${targetHash}`
        );
      }
    }

    renderProject(project);

    if (!dialog.open) {
      dialog.showModal();
    }
    dialog.scrollTop = 0;
    if (imageWrap) imageWrap.scrollTop = 0;
    document.body.classList.add('dialog-open');
    closeBtn?.focus({ preventScroll: true });
    return true;
  }

  function restoreFocus(closedId) {
    if (isVisibleFocusable(triggerEl)) {
      triggerEl.focus({ preventScroll: true });
      return;
    }
    const card = closedId ? document.querySelector(`#project-${closedId}`) : null;
    if (isVisibleFocusable(card)) {
      card.focus({ preventScroll: true });
      return;
    }
    const workTitle = document.querySelector('#work-title');
    if (workTitle) {
      if (!workTitle.hasAttribute('tabindex')) workTitle.setAttribute('tabindex', '-1');
      workTitle.focus({ preventScroll: true });
    }
  }

  function finalizeClose({ updateHistory = true } = {}) {
    // Guard against stale close events fired after another project has reopened the dialog.
    if (dialog.open) return;

    const closedId = activeProjectId;
    activeProjectId = null;
    cancelDialogAscii();
    document.body.classList.remove('dialog-open');

    if (updateHistory && PROJECT_HASH_RE.test(window.location.hash)) {
      const nextHash = openedDirect ? '#work' : (returnHash || '#work');
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}${nextHash}`
      );
    }

    restoreFocus(closedId);
  }

  let suppressHistoryOnClose = false;
  function close({ updateHistory = true } = {}) {
    if (!dialog.open) return;
    suppressHistoryOnClose = !updateHistory;
    cancelDialogAscii();
    dialog.close();
    document.body.classList.remove('dialog-open');
  }

  function syncFromLocation({ initial = false } = {}) {
    const match = PROJECT_HASH_RE.exec(window.location.hash);
    if (match) {
      const id = match[1].toLowerCase();
      const project = getProject?.(id);
      if (project) {
        if (activeProjectId === id && dialog.open) return;
        const card = showProject?.(id);
        if (initial && card) {
          card.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
        const isDirect = initial && window.history.state?.portfolioProjectId !== id;
        open(id, card?.querySelector('a[data-open]') || null, {
          pushHistory: false,
          direct: isDirect
        });
        return;
      }
    }

    if (dialog.open) {
      close({ updateHistory: false });
    }
  }

  // Event listeners
  const onDocumentClick = event => {
    const link = event.target.closest('a[data-open]');
    if (!link) return;
    // Allow modifier clicks (new tab/window) to keep native link behavior.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const id = link.dataset.open;
    if (!getProject?.(id)) return;
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    open(id, link, { pushHistory: true, direct: false });
  };

  const onCloseClick = () => close({ updateHistory: true });

  const onBackdropClick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) close({ updateHistory: true });
  };

  const onNativeClose = () => {
    const updateHistory = !suppressHistoryOnClose;
    suppressHistoryOnClose = false;
    finalizeClose({ updateHistory });
  };

  const onZoomClick = () => {
    const nextZoom = !imageWrap.classList.contains('zoomed');
    setZoom(nextZoom);
  };

  const onViewRealClick = () => {
    cancelDialogAscii();
  };

  const onViewAsciiClick = async () => {
    if (!dialog.open || !imageWrap || !reveals) return;
    if (typeof isMotionEnabled === 'function' && !isMotionEnabled()) {
      setAsciiButtonState(false);
      return;
    }
    if (imageWrap.classList.contains('zoomed')) {
      setZoom(false);
    }
    cancelDialogAscii();
    const runGen = ++generation;
    const controller = new AbortController();
    asciiAbort = controller;
    setAsciiButtonState(true);
    try {
      await reveals.play(imageWrap, {
        kind: 'detail',
        preset: 'dither',
        origin: 'center',
        signal: controller.signal
      });
    } finally {
      if (runGen === generation) {
        asciiAbort = null;
        setAsciiButtonState(false);
      }
    }
  };

  const onScrollCancel = () => {
    if (asciiAbort) cancelDialogAscii();
  };

  const onPopState = () => syncFromLocation({ initial: false });
  const onHashChange = () => syncFromLocation({ initial: false });

  document.addEventListener('click', onDocumentClick);
  closeBtn?.addEventListener('click', onCloseClick);
  dialog.addEventListener('click', onBackdropClick);
  dialog.addEventListener('close', onNativeClose);
  dialog.addEventListener('scroll', onScrollCancel, { passive: true });
  imageWrap?.addEventListener('scroll', onScrollCancel, { passive: true });
  zoomBtn?.addEventListener('click', onZoomClick);
  viewRealBtn?.addEventListener('click', onViewRealClick);
  viewAsciiBtn?.addEventListener('click', onViewAsciiClick);
  window.addEventListener('popstate', onPopState);
  window.addEventListener('hashchange', onHashChange);

  return {
    open,
    close,
    syncFromLocation,
    refreshMotionState: () => setAsciiButtonState(Boolean(asciiAbort)),
    destroy() {
      cancelDialogAscii();
      document.removeEventListener('click', onDocumentClick);
      closeBtn?.removeEventListener('click', onCloseClick);
      dialog.removeEventListener('click', onBackdropClick);
      dialog.removeEventListener('close', onNativeClose);
      dialog.removeEventListener('scroll', onScrollCancel);
      imageWrap?.removeEventListener('scroll', onScrollCancel);
      zoomBtn?.removeEventListener('click', onZoomClick);
      viewRealBtn?.removeEventListener('click', onViewRealClick);
      viewAsciiBtn?.removeEventListener('click', onViewAsciiClick);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    }
  };
}
