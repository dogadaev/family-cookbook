# Russian UI + Narrow Cards + No Theme Toggle — Progress Spec

Branch: `vibe/russian-narrow-cards-b3fb6d`
PR: #5 (draft, updated on every push)

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

1. Translate the entire demo UI and recipe data into Russian.
2. Make recipe cards significantly narrower (text-only, no photos on menu).
3. Images appear only on the individual recipe page.
4. Remove the theme toggle button (light/dark follows `prefers-color-scheme` only).
5. Make the test suite less heavy.

## Tasks

- [x] **Russian translation** — `docs/js/data.js` (names, categories, descriptions,
  ingredients, steps, units) and all UI strings in `scripts/build.mjs`; `lang="ru"`
- [x] **Narrower cards, no menu images** — cards are compact text-only rows;
  grid went from 2–3 columns to 3/4/5 columns (720/1000/1280px); photos only on
  `recipe-<id>.html` pages. Category slugs use an explicit map (Cyrillic-safe).
- [x] **Remove theme toggle** — button dropped from nav/bottom-nav, theme logic
  removed from `app.js`, `data-theme` override CSS and inline init script removed;
  dark mode is now automatic via `prefers-color-scheme` only
- [x] **Lighter tests** — 14 → 8 tests; new assertions: cards contain no `<img>`,
  no theme toggle in any generated page
- [x] **Rebuild + verify** — done, see checklist

## Verification checklist

- [x] `node scripts/build.mjs` generates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (8/8)
- [x] No `data-theme-toggle` / `fc-theme` / sun/moon icons anywhere (grepped)
- [x] No `<img>` inside cards on index.html (0 matches); hero image present on recipe pages
- [x] All visible strings are Russian (`lang="ru"`, headings checked)
- [ ] Visual check in browser (mobile/desktop)

## Log

- **Session 1 (this)**:
  - Commit 1: spec + draft PR #5 opened immediately.
  - Commit 3: `AGENTS.md` updated per user request — new rule 5 (draft PR at
    task start, description updated after every push) and a new "Keep tests
    light" section (small fast suite, prune redundant tests, no heavy E2E
    infrastructure).
  - Commit 2: full implementation — Russian `data.js`, rewritten
    `build.mjs` (Russian UI, no theme toggle, no card images, Cyrillic-safe
    category slugs), trimmed `app.js` (theme logic removed), `styles.css`
    (narrower text-only cards 3/4/5 columns, theme styles removed, automatic
    dark mode only), tests trimmed 14 → 8. Build clean, 8/8 tests pass.
