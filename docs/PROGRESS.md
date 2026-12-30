# UI Overhaul: Modern Look-Maxing Redesign — Progress Spec

Branch: `vibe/ui-overhaul-69986e`
PR: #8 (draft, updated on every push)

Workflow: per `AGENTS.md`, every push includes an updated progress spec.

## Goal

Complete visual overhaul of the static demo (`docs/`): a modern, responsive,
"looks-maxing" design. Structure, routes and domain logic stay unchanged —
this is a design and template overhaul only.

## Design direction

- **Typography**: Manrope (UI/body) + Playfair Display italic (display
  accents) via Google Fonts with system fallbacks; fluid clamp() type scale.
- **Palette**: warm cream background, paprika-orange gradient accent, herb
  green success states; matching warm dark mode via prefers-color-scheme.
- **Index**: hero with gradient serif accent + stats, sticky glass chips,
  image-rich recipe cards (glass time pill, overlapping add FAB, hover lift +
  image zoom, staggered load animation).
- **Recipe page**: full-width hero image with overlaid title/meta glass pills,
  two-column desktop layout (sticky ingredients card + CTA), timeline steps.
- **Shopping list**: gradient progress bar with big percent, quantity pills,
  animated round checkboxes, tilted empty-state icon.
- **Responsive**: mobile top bar + bottom tab bar, desktop top nav; single
  column → two columns at 900px; hover styles gated by (hover: hover);
  prefers-reduced-motion respected.

## Integrated from main (PR #7, merged mid-task)

- Category chips are **filter buttons** (`data-filter`, "Все" all-chip
  starts active), not anchor links; `FCApp.initCategoryFilter()` replaces
  scroll-spy; `.category` scroll-margin pruned (kept pruned in the new
  stylesheet). Filter behavior works unchanged with the new design; card
  rise animations replay on filter change (hidden → shown).

## Tasks

- [x] **Spec + branch + draft PR** — commit 1, PR #8
- [x] **Design system** — rewrite `docs/styles.css` (tokens, components, dark
  mode, responsive, animations)
- [x] **Templates** — `scripts/build.mjs`: page shell (fonts, responsive
  header), hero, image cards, recipe hero overlay, list/empty states;
  regenerate `docs/*.html`
- [x] **Tests** — `tests/build.test.cjs` updated for image cards (old
  "no images in cards" assertions superseded by this redesign)
- [x] **Merge origin/main (PR #7 category filters)** — conflicts resolved
  keeping both intents: new design + filter chips/init/tests; scroll-margin
  prune kept
- [ ] **Final** — verification checklist ticked, PR marked ready

## Verification checklist

- [x] `node scripts/build.mjs` regenerates all pages cleanly (re-run after merge)
- [x] `node --test tests/*.test.cjs` passes (10/10 after merge: 8 overhaul +
  2 filter tests from PR #7)
- [x] Generated index.html cards contain image + title + meta + add button
  (asserted in build.test.cjs; 5 cards = 5 recipes)
- [x] Recipe pages keep photo, h1, meta, description, add button
  (asserted in build.test.cjs)
- [x] No theme toggle in output (asserted in build.test.cjs)
- [x] Filter chips contract + behavior (asserted by PR #7 tests, kept)
- [ ] Visual check in browser (mobile/desktop) — manual (no headless
  browser in sandbox)

## Log

- **Session 1**:
  - Commit 1: spec + branch `vibe/ui-overhaul-69986e` + draft PR #8 opened.
  - Commit 2: full `docs/styles.css` design system rewrite — warm cream /
    paprika gradient tokens + dark mode, Manrope/Playfair type scale, glass
    nav + chips, image cards with overlapping add FAB, recipe hero overlay,
    timeline steps, gradient progress, animated checkboxes, staggered rise
    animations, hover gated by (hover: hover), reduced-motion support.
    Verified: 8/8 tests pass.
  - Commit 3: build.mjs template overhaul + regenerated pages + tests
    updated for image cards. Verified: build clean, 8/8 tests pass.
  - Commit 4 (merge): integrated origin/main (PR #7 category filters).
    Conflicts in styles.css (.category block: kept new design, dropped
    scroll-margin per PR #7) and PROGRESS.md (this file). Auto-merged
    build.mjs/tests/app.js inspected and confirmed semantically correct:
    filter chips + initCategoryFilter + both test sets present.
