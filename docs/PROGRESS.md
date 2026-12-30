# Russian UI + Narrow Cards + No Theme Toggle — Progress Spec

Branch: `vibe/russian-narrow-cards-b3fb6d`

Workflow: per `AGENTS.md`, every push includes an updated progress spec.
PR is created at the start and updated after every push.

## Goal

1. Translate the entire demo UI and recipe data into Russian.
2. Make recipe cards significantly narrower (text-only, no photos on menu).
3. Images appear only on the individual recipe page.
4. Remove the theme toggle button (light/dark follows `prefers-color-scheme` only).
5. Make the test suite less heavy.

## Tasks

- [ ] **Russian translation** — `docs/js/data.js` (names, categories, descriptions,
  ingredients, steps, units) and all UI strings in `scripts/build.mjs`
- [ ] **Narrower cards, no menu images** — cards become compact text-only rows;
  photos only on `recipe-<id>.html` pages
- [ ] **Remove theme toggle** — drop button from nav/bottom-nav, drop
  `initThemeToggle`/`toggleTheme` from `app.js`, drop `data-theme` override CSS
- [ ] **Lighter tests** — trim `tests/` to essential assertions only
- [ ] **Rebuild + verify** — `node scripts/build.mjs`, `node --test tests/*.test.cjs`

## Verification checklist

- [ ] `node scripts/build.mjs` generates all pages cleanly
- [ ] `node --test tests/*.test.cjs` passes
- [ ] No `data-theme-toggle` anywhere in generated HTML
- [ ] No `<img>` inside `.card` on index.html; hero image present on recipe pages
- [ ] All visible strings are Russian

## Log

- **Session 1 (this)**: spec written, draft PR opened. Starting with data.js
  translation.
