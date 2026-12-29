# Modern UI Redesign — Progress Spec

Branch: `vibe/modern-ui-5a2f4b`

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal
Replace the outdated demo UI with a modern, mobile-first design. The previous
session reached visual verification before crashing; this spec captures the
target state so the work can be rebuilt and verified incrementally.

## Design targets

- [x] **Mobile-first layout** — bottom tab bar on small screens, top nav on desktop
- [x] **Modern recipe cards** — larger images, better typography, subtle shadows, hover lift
- [x] **Dark mode** — follows `prefers-color-scheme`, manual toggle persisted in localStorage
- [x] **Sticky add-to-list CTA** — on recipe pages, stays visible while scrolling on mobile
- [x] **Round checkboxes** — custom-styled on the shopping list
- [x] **Shopping-list progress summary** — "X of Y items checked" with a progress bar
- [x] **Safe-area padding** — bottom nav respects `env(safe-area-inset-bottom)`
- [x] **Desktop reading width** — constrained line length on recipe pages, balanced hero

## Verification checklist

- [x] `node scripts/build.mjs` generates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (14/14)
- [x] Mobile viewport (390px): bottom tab bar visible, cards stack, CTA reachable
- [x] Desktop viewport (1280px): top nav, multi-column card grid, constrained reading width
- [x] Dark mode: all pages render correctly with system dark preference
- [x] Flow: add ingredients from menu → badge updates → list shows items → check off → progress updates
- [x] No JavaScript errors, no horizontal overflow at any viewport
- [x] Theme toggle persists across page loads via localStorage
- [x] Headless Chromium: 22/22 automated checks pass
- [x] Visual review of screenshots (mobile/desktop, light/dark) — clean

## Log

- **Session 1 (lost)**: Prior session reached visual verification, identified two refinements (safe-area padding, desktop hero balance), then crashed. No work was saved.
- **Session 2 (this)**: Rebuilt from clean `main`.
  - Commit 1: New `styles.css` (design tokens, dark mode, bottom nav, cards, round checkboxes, progress bar, sticky CTA) + `PROGRESS.md`
  - Commit 2: New `build.mjs` (page shell, SVG icons, theme init), `js/app.js` (shared theme/badge logic), rebuilt `list.html` (progress summary, round checkboxes, empty state), updated `recipe.html` redirect. All 14 tests pass.
  - Verification: Playwright + headless Chromium. 22/22 automated checks pass. Screenshots reviewed at 390px and 1280px, light and dark. Sticky CTA sits correctly above bottom tab bar. Theme toggle works and persists.
  - Added root `AGENTS.md`: standing spec that agents always push frequently with an updated progress spec (requested by user after this redesign was rebuilt following a lost session).
