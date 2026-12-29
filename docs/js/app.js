(function (root) {
  const THEME_KEY = 'fc-theme';

  function getPreferredTheme() {
    try {
      const stored = root.localStorage.getItem(THEME_KEY);
      if (stored === 'light' || stored === 'dark') return stored;
    } catch (error) { /* localStorage unavailable */ }
    return null;
  }

  function applyTheme(theme) {
    if (theme) {
      document.documentElement.setAttribute('data-theme', theme);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const resolved = current || (root.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = resolved === 'dark' ? 'light' : 'dark';
    try {
      root.localStorage.setItem(THEME_KEY, next);
    } catch (error) { /* localStorage unavailable */ }
    applyTheme(next);
  }

  function initThemeToggle() {
    const stored = getPreferredTheme();
    if (stored) applyTheme(stored);
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.addEventListener('click', toggleTheme);
    });
  }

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

  root.FCApp = { initThemeToggle, refreshBadge, toggleTheme, initScrollSpy };
})(typeof self !== 'undefined' ? self : this);
