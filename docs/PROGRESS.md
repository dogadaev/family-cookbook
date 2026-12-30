# Minimal Cards: Title + Button Only — Progress Spec

Branch: `vibe/title-button-cards-aecf11`
PR: #6 (draft, updated on every push)

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

Make recipe cards very narrow so each card fits only the dish title and the
add-to-list button. Remove the meta row (servings/time) and the description
from menu cards; both stay on the individual recipe pages.

## Tasks

- [x] **Card template** — `scripts/build.mjs`: card keeps only `<h3>` title
  link and the round add button; `.card-meta` and `.description` removed
- [x] **Very narrow grid** — `docs/styles.css`: cards grid now uses
  `repeat(auto-fill, minmax(160px, 1fr))` at all widths (replaces fixed
  1/3/4/5 columns); card padding 8px 10px, gap 8px; unused `.card-meta` /
  `.card-body .description` styles pruned
- [x] **Tests** — existing build test extended: cards contain no meta, no
  description, no images, but do contain title + add button; recipe-page test
  now also asserts meta + description are still present there
- [x] **Rebuild + verify** — done, see checklist

## Verification checklist

- [x] `node scripts/build.mjs` generates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (8/8)
- [x] No `card-meta` / `description` inside cards on index.html (grepped: 0 matches)
- [x] Recipe pages still show meta + description (grepped, asserted in tests)
- [ ] Visual check in browser (mobile/desktop)

## Log

- **Session 1 (this)**:
  - Commit 1: spec + draft PR #6 opened immediately.
  - Commit 2: full implementation — card template stripped to title + button,
    styles.css narrow auto-fill grid (minmax 160px) + pruned unused styles,
    tests extended (still 8 total). Build clean, 8/8 tests pass, greps
    verified. Only remaining: manual visual check in browser.
