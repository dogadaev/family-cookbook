(function (root) {
  function refreshBadge() {
    if (!root.FCLogic || !root.FCStore) return;
    const count = root.FCLogic.uncheckedCount(root.FCStore.load());
    document.querySelectorAll('.badge').forEach((badge) => {
      badge.textContent = count ? String(count) : '';
    });
  }

  function initCategoryFilter() {
    const chips = document.querySelectorAll('[data-chips] .chip');
    const sections = document.querySelectorAll('.category[id]');
    if (!chips.length || !sections.length) return;
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.dataset.filter;
        chips.forEach((c) => c.classList.toggle('active', c === chip));
        sections.forEach((section) => {
          section.hidden = filter !== 'all' && section.id !== 'cat-' + filter;
        });
      });
    });
  }

  root.FCApp = { refreshBadge, initCategoryFilter };
})(typeof self !== 'undefined' ? self : this);
