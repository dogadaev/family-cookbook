# Minimal Menu Cards Revision — Progress Spec

Branch: `vibe/minimal-cards-69986e`
PR: draft, updated on every push

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Context

The UI overhaul shipped in PR #8 (merged). User feedback after the merge:
menu cards must stay **minimal — title + add button only**, no photos, no
meta, no description. Recipe pages keep their hero photos. The fix was
already implemented and verified on `vibe/ui-overhaul-69986e` (commit
`9341d5c`, pushed after PR #8 was merged); this PR delivers that single
commit onto current `main` via cherry-pick (`a9c9ba4`).

## Tasks

- [x] **Branch from merged main + cherry-pick the minimal-cards fix**
  (`9341d5c` → `a9c9ba4`, clean — trees identical)
- [x] **Spec** (this file) + draft PR
- [x] **Verify on new branch** — build + full suite + greps

## What the fix contains

- `scripts/build.mjs`: card template stripped to title link + round add
  button; unused `ingredientsLabel` helper removed
- `docs/styles.css`: compact flex-row card with round gradient add button
  (hover rotate, green check when added); unused image-card styles
  (`.card-media`, `.card-time`, `.card-meta`) and `--image-pill` token pruned
- `tests/build.test.cjs`: menu test asserts minimal cards (no image/meta/
  description; title + add button present); hero/fonts assertions kept
- `docs/index.html` regenerated; recipe pages unchanged (hero photos stay)

## Verification checklist

- [x] `node scripts/build.mjs` regenerates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (10/10)
- [x] 0 `<img>` on index.html; cards = title + button (asserted in tests)
- [x] Recipe pages keep photo, h1, meta, description, add button (asserted)
- [x] Filter chips contract + behavior still green (PR #7 tests)
- [ ] Visual check in browser — manual

## Log

- **Session 1 (this)**:
  - Confirmed PR #8 merged at 2026-12-30T00:18:55Z (merge `e2e57f7`), before
    the minimal-cards fix was pushed; only `9341d5c` was unmerged.
  - New branch `vibe/minimal-cards-69986e` from `origin/main`; cherry-pick
    clean (verified `origin/main` tree identical to the fix's parent).
  - Re-ran build + tests on the new branch; results recorded above.
