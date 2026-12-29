# Flagship UI Rebuild — Progress Spec

Branch: `vibe/flagship-ui-935039`

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

The user reports the UI is broken and dated. Rebuild it as a modern, compact,
snappy flagship interface, and fix the underlying fragility that caused the
breakage.

## Breakage fixes

- [x] **`[hidden]` overridden by `display: flex`** — `.list-actions` set
  `display: flex`, which beat the UA `[hidden]` rule, so "Clear checked" /
  "Clear all" rendered on an empty list. Fixed with a global
  `[hidden] { display: none !important; }` reset rule.
- [x] **Fragile icons** — SVGs had no inline size/fill/stroke attributes, so a
  stale or missing stylesheet rendered them as giant black shapes. Every icon
  now carries inline `width`/`height`/`fill="none"`/`stroke="currentColor"`.
- [x] **Hand-edited HTML drifting from templates** — `list.html` and
  `recipe.html` were static files with a duplicated shell. All pages (menu,
  recipe pages, list, redirect) are now generated from one shell in
  `scripts/build.mjs`.
- [x] **Emoji branding** — 🍲 brand mark and 🛒 empty state replaced with
  inline SVG icons.

## Design targets

- [x] **Compact horizontal recipe cards on mobile** — 92px thumbnail, title,
  meta, 2-line description, round add button; vertical photo grid on desktop
- [x] **Sticky category chips with scroll-spy** on the menu page
- [x] **Modern token system** — warm neutrals, deep green accent, hairline
  borders, layered subtle shadows, `color-scheme`, dark mode with manual
  toggle persisted in localStorage
- [x] **Compact recipe page** — divider-row ingredients in one card, meta
  chips, sticky CTA above the tab bar, tighter steps
- [x] **Shopping list** — single-card divided rows, round checkboxes, progress
  summary, SVG empty state, actions hidden when empty
- [x] **Snappy** — 140ms transitions, `:active` press feedback, smooth anchor
  scrolling, `prefers-reduced-motion` guard, lazy + async-decoding images,
  backdrop-blur nav bars
- [x] **Safe-area padding** — bottom nav and sticky CTA respect
  `env(safe-area-inset-bottom)`

## Verification checklist

- [x] `node scripts/build.mjs` generates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (14/14)
- [ ] Playwright: no JS errors, no horizontal overflow at 390px and 1280px
- [ ] Flow: add ingredients from menu → badge updates → list shows items →
  check off → progress updates → clear checked/all
- [ ] Empty list: actions and summary hidden, SVG empty state visible
- [ ] Theme toggle works and persists across page loads
- [ ] Screenshots reviewed: mobile/desktop × light/dark, all page types

## Log

- **Session 1 (lost)**: first modern UI pass, crashed before saving.
- **Session 2**: rebuilt and merged modern-ui PR (#3); user reports the result
  is still broken and dated.
- **Session 3 (this)**: flagship rebuild from clean `main`.
  - Commit 1: new `scripts/build.mjs` (single shell, inline-sized SVG icons,
    generated list/redirect pages, category chips), new `docs/styles.css`
    (flagship token system, compact cards, `[hidden]` fix), `js/app.js`
    scroll-spy, regenerated pages, this spec. Build clean, 14/14 node tests
    pass. Visual verification in progress.
