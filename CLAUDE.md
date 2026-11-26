# Sudokjo — CLAUDE.md (single context file)

Sudoku web app with a built-in coach that teaches solving techniques the way a human tutor does:
nudge first ("look at box 3, digit 4"), then the reason, then show, then the answer.
Hosted free on GitHub Pages. Optional AI chat via a Cloudflare Worker (Phase 5).

## Token rules (read first, follow always)
1. This file + PLAN.md are the only files read at session start. Do not explore the repo.
2. Use the File Map below instead of opening files. Open a source file only to modify it.
3. One phase (or one PLAN item group) per session. Then `/wrap` and `/clear`.
4. Load a spec skill only when the task needs it (hint-engine, design-system, motion-3d, coach-chat).
5. Never paste whole files back to the user. Report diffs in one line per file.
6. If something fails three times the same way, stop and use the `debug` skill.

## Hard architecture rules
- **All Sudoku logic is deterministic TypeScript in `src/engine/`.** Solving, hint finding, difficulty,
  mistake checks. The LLM never decides anything; it only rephrases an engine step (Phase 5).
- The app must work 100% with no network and no API key. AI chat is an optional layer.
- `src/engine/` has zero React/DOM imports. Pure functions, fully unit-tested.
- The board is DOM (crisp text, accessible). 3D is decoration behind/around it, lazy-loaded.
- Animate only `transform` and `opacity`. Respect `prefers-reduced-motion`.
- No new dependencies without saying why in one line and getting a yes.
- Windows: run npm/vitest via PowerShell, not Git Bash (drive-letter casing loads vitest twice).

## Stack
Vite + React 19 + TypeScript (strict) · Zustand (state) · Motion (`motion/react`, springs) ·
three + @react-three/fiber + drei (3D, lazy) · Vitest · plain CSS with tokens in `src/styles/tokens.css`
(no Tailwind, no component libraries). Deploy: GitHub Actions → GitHub Pages.

## Cell notation
Cells are indexed 0–80 in code (`i = r*9 + c`, 0-based). Everything shown to the user uses
1-based `r1c1`…`r9c9`, boxes 1–9 left-to-right, top-to-bottom. Helper: `engine/notation.ts`.

## File Map (update in /wrap — path · one-line purpose)
- `CLAUDE.md` · this file
- `PLAN.md` · phases, checklists, "Done when"
- `vite.config.ts` · base `/sudokjo/` for Pages + vitest projects: `unit` (npm test) and `slow` (*.slow.test.ts, npm run test:slow)
- `.github/workflows/deploy.yml` · build + deploy to GitHub Pages on push to main
- `.claude/skills/*` · session protocol + spec skills
- `src/main.tsx` · entry
- `src/App.tsx` · placeholder shell (replaced in Phase 2)
- `src/index.css` · global reset, imports tokens
- `src/styles/tokens.css` · design tokens (colours, type, spacing, motion)
- `src/engine/fixtures.ts` · real puzzle states + expected deductions for tests
- `src/engine/types.ts` · Grid, Cands, EngineState, Step, TechniqueId, Focus, Level
- `src/engine/grid.ts` · parse/serialise, UNITS/PEERS/CELL_UNITS, bitmask helpers, candidatesFromGrid
- `src/engine/notation.ts` · cellName r#c#, parseCell, boxNumber, focusName, list phrasing
- `src/engine/rng.ts` · mulberry32 + shuffle (only randomness in the engine)
- `src/engine/solver.ts` · backtracking solve, countSolutions(limit=2), randomSolution(rng)
- `src/engine/state.ts` · createState (computes solution), applyStep, blankState
- `src/engine/techniques/*.ts` · one finder per technique; shared util/subsets/fish; index = LADDER, weights, levels, names
- `src/engine/nextStep.ts` · nextStep (easiest step or NO_STEP), solveByLogic
- `src/engine/hints/` · templates.ts (4 texts per technique), phrases.ts, hint.ts (buildHint/hintLadder data)
- `src/engine/explainCells.ts` · decided / lockedSet / notYet answers for selected cells
- `src/engine/check.ts` · wrongEntries, badNotes, conflicts
- `src/engine/grade.ts` · grade(puzzle): level, hardest, score, usage; techniqueRank
- `src/engine/generate.ts` · carve (symmetric pairs, level-capped) + climb (local search) → generate(rng, level)
- `src/engine/generate.slow.test.ts` · 20-puzzle + Expert-timing generator checks (test:slow only)
- `src/engine/testing.ts` · test-only helpers for hand-made candidate grids
- `scripts/gen-bank.ts` · `npm run gen:bank [-- n]` → public/puzzles.json (Node ≥ 22.18)
- `public/puzzles.json` · bank: 160 puzzles (40/level), verified by `src/engine/bank.test.ts`

## State Log (newest first, max 8 lines, each ≤ 1 line)
- Direction picked: C "Depth" — 9° resting tilt → 3° on input, back after 4 s; top row ≥ 92% size; off on phones. /lab deleted.
- Phase 1 complete: bank 160 (40/level) committed + tested; slow generator tests in `npm run test:slow`, CI runs both.
- Decision: engine imports use `.ts` extensions so gen-bank runs on plain `node` (no tsx dependency).
- Decision: generator adds a local-search climb; greedy carving alone gave ~0% Hard. Hard ≈ 2–3 s/puzzle, Expert ≈ 0.3 s.
- Decision: grade ranks by ladder order, not weight (hiddenPair and nakedTriple both weigh 3).
- Env: run npm via PowerShell; Git Bash's path casing loads vitest twice ("reading 'config'").
- Phase 0 done: scaffold, tokens, fixtures, Pages workflow, skills. Next: Phase 1 engine.
