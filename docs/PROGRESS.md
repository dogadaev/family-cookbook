# Category Chips as Filters — Progress Spec

Branch: `vibe/category-filters-8cf13c`
PR: draft, opened at task start per `AGENTS.md`, updated on every push.

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

Category chips on the menu page must work as **filters**, not scroll anchors.
Today chips are `<a href="#cat-...">` links and `FCApp.initScrollSpy()` only
highlights the chip of the section currently scrolled into view. Required
behavior: clicking a chip shows only that category's recipes; a "Все" (All)
chip clears the filter and shows every category again.

## Tasks

- [ ] **Chips become filter buttons** — `scripts/build.mjs`: chips rendered as
  `<button type="button" class="chip" data-filter="...">` plus a "Все" chip
  with `data-filter="all"`, active by default; scroll-spy init replaced by
  filter init
- [ ] **Filter logic** — `docs/js/app.js`: `initScrollSpy` replaced by
  `initCategoryFilter` — click toggles `.active` on chips and `hidden` on
  `.category` sections so only the selected category (or all) is visible
- [ ] **Styles** — `docs/styles.css`: prune now-unused `scroll-margin-top`
  on `.category` (anchor scrolling is gone); chip styles keep working on
  `<button>` elements
- [ ] **Tests** — `tests/build.test.cjs` extended: index.html has an
  all-chip and one filter chip per category, filter init is wired
- [ ] **Rebuild + verify** — done, see checklist

## Verification checklist

- [ ] `node scripts/build.mjs` generates all pages cleanly
- [ ] `node --test tests/*.test.cjs` passes
- [ ] Chips in index.html are `data-filter` buttons incl. `data-filter="all"`
- [ ] No `initScrollSpy` left in generated pages or `docs/js/app.js`
- [ ] Manual browser check: clicking a chip filters, "Все" resets

## Log

- **Session 1 (this)**:
  - Commit 1: this spec + draft PR opened immediately.
