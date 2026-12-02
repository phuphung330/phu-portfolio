/**
 * Vertical scannable Work index and delegated filter controller.
 * Export contract: createGallery({ onFilterChange, onRevealRequest }) -> { showProject, getVisibleCards, destroy }
 */
export function createGallery({ onFilterChange, onRevealRequest } = {}) {
  const indexEl = document.querySelector('#project-index');
  const filterGroup = document.querySelector('.filters');
  const countEl = document.querySelector('#project-count');
  if (!indexEl) {
    return { showProject: () => null, getVisibleCards: () => [], destroy: () => {} };
  }

  const cards = [...indexEl.querySelectorAll('article[data-project]')];
  const filterButtons = filterGroup ? [...filterGroup.querySelectorAll('button[data-filter]')] : [];
  let activeFilter = 'all';

  // Track slow/failed image loads cleanly without fake skeleton delays on cached images.
  const imageCleanups = [];
  cards.forEach(card => {
    const stage = card.querySelector('.screen-stage');
    const img = card.querySelector('img');
    if (!stage || !img) return;
    if (img.complete && img.naturalWidth > 0) return;

    let timer = window.setTimeout(() => {
      if (!img.complete) stage.classList.add('is-loading');
    }, 150);

    const clearLoading = () => {
      clearTimeout(timer);
      timer = 0;
      stage.classList.remove('is-loading');
    };
    const onLoad = () => {
      clearLoading();
      stage.classList.remove('is-error');
    };
    const onError = () => {
      clearLoading();
      stage.classList.add('is-error');
    };

    if (img.complete && img.naturalWidth === 0) onError();
    else {
      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', onError, { once: true });
      imageCleanups.push(() => {
        clearTimeout(timer);
        img.removeEventListener('load', onLoad);
        img.removeEventListener('error', onError);
      });
    }
  });

  function applyFilter(nextFilter) {
    const valid = filterButtons.some(btn => btn.dataset.filter === nextFilter) ? nextFilter : 'all';
    activeFilter = valid;

    filterButtons.forEach(btn => {
      const pressed = btn.dataset.filter === valid;
      btn.classList.toggle('is-active', pressed);
      btn.setAttribute('aria-pressed', String(pressed));
    });

    onFilterChange?.(valid);

    let visibleCount = 0;
    cards.forEach(card => {
      const categories = (card.dataset.category || '').split(/\s+/).filter(Boolean);
      const show = valid === 'all' || categories.includes(valid);
      card.hidden = !show;
      if (show) visibleCount++;
    });

    indexEl.classList.toggle('is-filtered', valid !== 'all');
    if (countEl) {
      const pad = n => String(n).padStart(2, '0');
      countEl.textContent = `Hiển thị ${pad(visibleCount)} / ${pad(cards.length)} dự án`;
    }
  }

  const onFilterClick = event => {
    const button = event.target.closest('button[data-filter]');
    if (!button || !filterGroup?.contains(button)) return;
    applyFilter(button.dataset.filter);
    // Preserve focus on the chosen filter button.
    button.focus({ preventScroll: true });
  };

  const onIndexClick = event => {
    const replayBtn = event.target.closest('button[data-ascii-replay]');
    if (!replayBtn || !indexEl.contains(replayBtn)) return;
    const projectId = replayBtn.dataset.asciiReplay;
    const card = replayBtn.closest('article[data-project]');
    const frame = card?.querySelector('.screen-frame');
    if (!frame || !projectId) return;
    onRevealRequest?.(frame, projectId, replayBtn);
  };

  filterGroup?.addEventListener('click', onFilterClick);
  indexEl.addEventListener('click', onIndexClick);

  function showProject(id) {
    if (typeof id !== 'string') return null;
    const card = cards.find(item => item.dataset.project === id);
    if (!card) return null;
    if (card.hidden) applyFilter('all');
    return card;
  }

  function getVisibleCards() {
    return cards.filter(card => !card.hidden);
  }

  return {
    showProject,
    getVisibleCards,
    destroy() {
      filterGroup?.removeEventListener('click', onFilterClick);
      indexEl.removeEventListener('click', onIndexClick);
      imageCleanups.forEach(fn => fn());
    }
  };
}
