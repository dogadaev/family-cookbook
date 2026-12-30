# Category Chips as Filters — Progress Spec

Branch: `vibe/category-filters-8cf13c`
PR: #7 (draft, updated on every push)

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

Category chips on the menu page must work as **filters**, not scroll anchors.
Today chips are `<a href="#cat-...">` links and `FCApp.initScrollSpy()` only
highlights the chip of the section currently scrolled into view. Required
behavior: clicking a chip shows only that category's recipes; a "Все" (All)
chip clears the filter and shows every category again.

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
- [ ] **Tests** — `tests/build.test.cjs` extended: index.html has an
  all-chip and one filter chip per category, filter init is wired, and a
  behavior test clicks chips against a fake DOM to assert section visibility
- [ ] **Rebuild + verify** — done, see checklist

## Verification checklist

- [x] `node scripts/build.mjs` generates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (8/8 existing; new tests pending)
- [x] Chips in index.html are `data-filter` buttons incl. `data-filter="all"`
  (grepped: Все/soups/main/salads/breakfast)
- [x] No `initScrollSpy` / `IntersectionObserver` left in generated pages,
  `docs/js/app.js` or `scripts/` (grepped; only this spec mentions them)
- [ ] New filter tests added and passing
- [ ] Manual browser check: clicking a chip filters, "Все" resets

## Log

- **Session 1 (this)**:
  - Commit 1: spec + draft PR #7 opened immediately.
  - Commit 2: implementation — build.mjs chips are now filter buttons with a
    "Все" all-chip (active by default), init switched to
    `FCApp.initCategoryFilter()`; app.js scroll-spy replaced with click-based
    filtering (`.active` on chips, `hidden` on sections); styles.css pruned
    `scroll-margin-top`. Rebuilt docs, build clean, existing 8/8 tests pass,
    greps verified. Next: new tests + final verification.
