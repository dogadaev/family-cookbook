# Modern UI Redesign — Progress Spec

Branch: `vibe/modern-ui-5a2f4b`

## Goal
Replace the outdated demo UI with a modern, mobile-first design. The previous
session reached visual verification before crashing; this spec captures the
target state so the work can be rebuilt and verified incrementally.

## Design targets

- [ ] **Mobile-first layout** — bottom tab bar on small screens, top nav on desktop
- [ ] **Modern recipe cards** — larger images, better typography, subtle shadows, hover lift
- [ ] **Dark mode** — follows `prefers-color-scheme`, manual toggle persisted in localStorage
- [ ] **Sticky add-to-list CTA** — on recipe pages, stays visible while scrolling on mobile
- [ ] **Round checkboxes** — custom-styled on the shopping list
- [ ] **Shopping-list progress summary** — "X of Y items checked" with a progress bar
- [ ] **Safe-area padding** — bottom nav respects `env(safe-area-inset-bottom)`
- [ ] **Desktop reading width** — constrained line length on recipe pages, balanced hero

## Verification checklist

- [ ] `node scripts/build.mjs` generates all pages cleanly
- [ ] `node --test tests/*.test.cjs` passes
- [ ] Mobile viewport (390px): bottom tab bar visible, cards stack, CTA reachable
- [ ] Desktop viewport (1280px): top nav, multi-column card grid, constrained reading width
- [ ] Dark mode: all pages render correctly with system dark preference
- [ ] Flow: add ingredients from menu → badge updates → list shows items → check off → progress updates
- [ ] No JavaScript errors, no horizontal overflow at any viewport

## Log

- **Session start**: Rebuilding from clean `main`. Prior session's uncommitted work was lost to platform crashes.
