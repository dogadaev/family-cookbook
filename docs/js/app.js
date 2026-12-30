(function (root) {
  function refreshBadge() {
    if (!root.FCLogic || !root.FCStore) return;
    const count = root.FCLogic.uncheckedCount(root.FCStore.load());
    document.querySelectorAll('.badge').forEach((badge) => {
      badge.textContent = count ? String(count) : '';
    });
  }

  function initScrollSpy() {
    const chips = document.querySelectorAll('[data-chips] .chip');
    if (!chips.length || !('IntersectionObserver' in root)) return;
    const byId = {};
    chips.forEach((chip) => {
      byId[chip.getAttribute('href').slice(1)] = chip;
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          chips.forEach((chip) => chip.classList.remove('active'));
          const chip = byId[entry.target.id];
          if (chip) chip.classList.add('active');
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    document.querySelectorAll('.category[id]').forEach((section) => observer.observe(section));
  }

  root.FCApp = { refreshBadge, initScrollSpy };
})(typeof self !== 'undefined' ? self : this);
