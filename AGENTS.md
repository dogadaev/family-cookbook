# Agent Workflow Spec

## Push with progress — always

Every agent working in this repository **must commit and push frequently**, not
just at the end of a task. Sessions can crash or hit platform limits at any
moment; unpushed work is lost work (this repo lost a full redesign session that
way).

Rules:

1. **Push after every meaningful unit of work** — a finished stylesheet, a
   working page template, a passing test run. Do not batch everything into one
   final commit.
2. **Every push includes a progress spec.** Keep `docs/PROGRESS.md` (or the
   task's own spec file) updated in the same commit: what is done, what is
   next, what is verified. Check boxes get ticked as they are verified, never
   ahead of verification.
3. **Commit messages state what changed and what was verified** (e.g. the test
   counts), so the remote history alone tells the story of the task.
4. **Push to the task branch only** (`vibe/<slug>-<suffix>`). Never push to
   `main` directly.
5. **Open the PR at task start, not at the end.** As soon as the branch and
   the first spec commit are pushed, open a **draft** PR. Update its
   description after every push so it always mirrors `docs/PROGRESS.md`:
   current state, what is verified, what is next. Mark it ready for review
   only when the spec's verification checklist is fully ticked.
6. If a session dies, the next session resumes from the last push: read
   `docs/PROGRESS.md` and the branch history to reconstruct state.

## Verify before committing

```bash
node scripts/build.mjs                  # regenerate docs/ pages after editing recipes or templates
node --test tests/*.test.cjs            # demo logic + generated-page tests
cd app/api && python3 -m unittest test_logic test_api   # API tests (if app/ changed)
```

Do not mark a spec item as verified until the corresponding check has actually
run and passed.

## Keep tests light

The test suite must stay **small and fast** — the verification phase is a
smoke check, not an exhaustive audit. Guidelines:

- A handful of essential assertions per area is enough. Prefer extending
  existing test files over creating new ones.
- Test behavior the user asked for (e.g. "cards have no images", "no theme
  toggle in output") rather than incidental implementation details.
- When a change makes tests redundant, **prune them** in the same commit
  instead of letting the suite grow monotonically.
- If a full browser/E2E pass is needed, do it once manually before marking
  the PR ready — do not add heavy automated E2E infrastructure.
