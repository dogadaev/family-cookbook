# Category Chips as Filters — Progress Spec

Branch: `vibe/category-filters-8cf13c`
PR: #7 (draft, updated on every push)

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

Category chips on the menu page must work as **filters**, not scroll anchors.
Previously chips were `<a href="#cat-...">` links and `FCApp.initScrollSpy()`
only highlighted the chip of the section currently scrolled into view. Now:
clicking a chip shows only that category's recipes; a "Все" (All) chip clears
the filter and shows every category again.

## Tasks

- [x] **Chips become filter buttons** — `scripts/build.mjs`: chips rendered as
  `<button type="button" class="chip" data-filter="...">` plus a "Все" chip
  with `data-filter="all"`, active by default; scroll-spy init replaced by
  filter init
- [x] **Filter logic** — `docs/js/app.js`: `initScrollSpy` replaced by
  `initCategoryFilter` — click toggles `.active` on chips and `hidden` on
  `.category` sections so only the selected category (or all) is visible
- [x] **Styles** — `docs/styles.css`: pruned now-unused `scroll-margin-top`
  on `.category` (anchor scrolling is gone); chip styles work on `<button>`
  via the existing reset + `.chip` class
- [x] **Tests** — `tests/build.test.cjs` extended (2 new tests, 10 total):
  chips HTML contract (All + one per category, buttons not anchors, wired to
  sections, filter init present, no scroll-spy) + behavior test clicking chips
  against a fake DOM asserting section visibility and active states
- [x] **Rebuild + verify** — done, see checklist

## Verification checklist

- [x] `node scripts/build.mjs` generates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (10/10)
- [x] Chips in index.html are `data-filter` buttons incl. `data-filter="all"`
  (asserted in test)
- [x] No `initScrollSpy` / `IntersectionObserver` / `href="#cat-` left in
  generated pages, `docs/js/` or `scripts/` (grepped: none)
- [x] Filter behavior verified by fake-DOM click test (soups/main/All)
- [ ] Manual browser check: clicking a chip filters, "Все" resets

## Log

- **Session 1 (this)**:
  - Commit 1: spec + draft PR #7 opened immediately.
  - Commit 2: implementation — build.mjs chips are now filter buttons with a
    "Все" all-chip (active by default), init switched to
    `FCApp.initCategoryFilter()`; app.js scroll-spy replaced with click-based
    filtering (`.active` on chips, `hidden` on sections); styles.css pruned
    `scroll-margin-top`. Rebuilt docs, build clean, existing 8/8 tests pass.
  - Commit 3: tests — chips HTML contract test + fake-DOM behavior test
    (click soups → only soups visible; click main → only main; click All →
    all visible, All active). Full run 10/10 pass, build clean, greps clean.
    Only remaining: manual visual check in browser; PR stays draft until then
    per `AGENTS.md`.
