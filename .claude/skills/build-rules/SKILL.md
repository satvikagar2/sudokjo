---
name: build-rules
description: Coding conventions for Sudokjo. Use whenever writing or modifying code.
---
- TypeScript strict. No `any`. Named exports. Files ≤ 250 lines; split by responsibility.
- `src/engine/`: pure functions, no React/DOM, no randomness without an injected seeded RNG.
  Every technique has a unit test with a hand-made grid that needs exactly that technique.
- Components: function components, one per file, colocated `.css` file using tokens only
  (`var(--…)`). No hard-coded colours, fonts, radii, durations.
- State lives in Zustand stores in `src/state/`. Components read with selectors, never whole store.
- Heavy work (generation, grading) runs in a Web Worker (`src/workers/`), never on the main thread.
- 3D code only in `src/scene/`, loaded with `React.lazy`. Board must render before 3D loads.
- Accessibility: board is a `role="grid"`, cells have `aria-label="r3c5, 7"` / "empty, notes 2 5".
- Commit messages: `phaseN: what`. Never commit secrets; `.dev.vars` and `.env*` are git-ignored.
- Don't add dependencies without a one-line reason and the user's yes.
