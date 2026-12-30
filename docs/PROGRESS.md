# Minimal Cards: Title + Button Only — Progress Spec

Branch: `vibe/title-button-cards-aecf11`
PR: (draft, opened at task start, updated on every push)

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

Make recipe cards very narrow so each card fits only the dish title and the
add-to-list button. Remove the meta row (servings/time) and the description
from menu cards; both stay on the individual recipe pages.

## Tasks

- [ ] **Card template** — `scripts/build.mjs`: card keeps only `<h3>` title
  link and the round add button; `.card-meta` and `.description` removed
- [ ] **Very narrow grid** — `docs/styles.css`: cards grid uses narrow
  auto-fill columns (minmax ~170px) instead of fixed 1/3/4/5 columns; card
  padding/gap tightened; unused `.card-meta` / `.description` styles pruned
- [ ] **Tests** — extend the existing build test: cards contain no meta, no
  description, no images; still link every recipe page
- [ ] **Rebuild + verify** — see checklist

## Verification checklist

- [ ] `node scripts/build.mjs` generates all pages cleanly
- [ ] `node --test tests/*.test.cjs` passes
- [ ] No `card-meta` / `description` inside cards on index.html (grepped)
- [ ] Recipe pages still show meta + description (unchanged)
- [ ] Visual check in browser (mobile/desktop)

## Log

- **Session 1 (this)**:
  - Commit 1: this spec + draft PR opened immediately.
  - Next: implementation (template + styles + tests), rebuild, verify.
