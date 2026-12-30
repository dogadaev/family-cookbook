# UI Overhaul: Modern Look-Maxing Redesign — Progress Spec

Branch: `vibe/ui-overhaul-69986e`
PR: draft, updated on every push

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

## Tasks

- [x] **Spec + branch + draft PR** — commit 1, PR #8
- [x] **Design system** — rewrite `docs/styles.css` (tokens, components, dark
  mode, responsive, animations)
- [ ] **Templates** — `scripts/build.mjs`: page shell (fonts, responsive
  header), hero, image cards, recipe hero overlay, list/empty states;
  regenerate `docs/*.html`
- [ ] **Tests** — update `tests/build.test.cjs` for image cards (old
  "no images in cards" assertions superseded by this redesign); full suite
  green
- [ ] **Final** — verification checklist ticked, PR marked ready

## Verification checklist

- [ ] `node scripts/build.mjs` regenerates all pages cleanly
- [x] `node --test tests/*.test.cjs` passes (8/8, re-run after styles.css)
- [ ] Generated index.html cards contain image + title + meta + add button
- [ ] Recipe pages keep photo, h1, meta, description, add button
- [ ] No theme toggle in output
- [ ] Visual check in browser (mobile/desktop) — manual

## Log

- **Session 1 (this)**:
  - Commit 1: spec + branch `vibe/ui-overhaul-69986e` + draft PR #8 opened.
  - Commit 2: full `docs/styles.css` design system rewrite — warm cream /
    paprika gradient tokens + dark mode, Manrope/Playfair type scale, glass
    nav + chips, image cards with overlapping add FAB, recipe hero overlay,
    timeline steps, gradient progress, animated checkboxes, staggered rise
    animations, hover gated by (hover: hover), reduced-motion support.
    Verified: 8/8 tests still pass (tests don't inspect CSS).
  - Next: build.mjs templates + regenerated pages + test updates.
