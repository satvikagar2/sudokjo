---
name: hint-engine
description: Full spec of the Sudoku engine (grid, solver, techniques, hint ladder, grading, generator). Load for Phase 1 and any engine change.
---
# Hint engine spec

## Data
- `Grid` = `Uint8Array(81)`, 0 = empty. `Cands` = `Uint16Array(81)`, bit d (1–9) set if digit possible.
- Precompute once: `UNITS` (27 arrays of 9 cells: rows 0–8, cols 9–17, boxes 18–26), `PEERS` (20 per cell),
  `CELL_UNITS[i]` = its 3 unit ids.
- `EngineState = { grid, cands, solution }`. `cands` starts from grid and only ever shrinks by applied steps.
- The coach always uses the engine's own candidates, never the user's pencil marks (users make mistakes).

## Step (what every technique returns)
```ts
type Step = {
  technique: TechniqueId;                 // 'hiddenSingle' | 'xyWing' | ...
  placements: { cell: number; digit: number }[];
  eliminations: { cell: number; digit: number }[];
  focus: { kind: 'row'|'col'|'box'; index: number }[];   // where to look (level 1)
  digits: number[];                                      // digits involved
  roles: { cell: number; role: 'source'|'pivot'|'pincer'|'base'|'cover'|'target' }[]; // level 3 highlights
}
```

## Ladder order (easiest first; difficulty weight in brackets)
fullHouse (1) · hiddenSingle box (1) · hiddenSingle row/col (1.2) · nakedSingle (1.5) · pointing (2) ·
claiming/box-line (2) · nakedPair (2.5) · hiddenPair (3) · nakedTriple (3) · hiddenTriple (3.5) ·
xWing (4) · xyWing (4.5) · swordfish (5).
`nextStep` returns the first technique that yields a placement or at least one elimination.
If none: return `{ technique: 'none' }`. Never guess, never fall back to the solver in a hint.

## Hint levels (mirror how a human tutor hinted in the chat this project came from)
1. **Nudge**: region + digit only. "Look at box 3 and the digit 4."
2. **Reason**: the logic in one or two sentences, still no answer. "r2c9 and r7c9 hold 4 and 6 between them,
   so no other cell in column 9 can be 4. Where can row 6's 4 go?"
3. **Show**: highlight `roles` on the board, animate eliminations.
4. **Answer**: the placement/elimination in words + apply on confirm.
Text comes from per-technique template functions in `hints/templates.ts`, plain words, `r#c#` notation,
technique name introduced at level 2 in bold once ("this is called an **XY-wing**").

## explainCells(state, cells[])
For "how do I know which one to choose?" questions. Return one of:
- `decided`: one cell has a forced digit → point to the technique.
- `lockedSet`: cells form a naked/hidden pair/triple → "nothing decides it yet; they hold {3,6,7} between them;
  use that to eliminate elsewhere" + any eliminations the set gives + which units will eventually settle it.
- `notYet`: no relation found → give the current `nextStep` nudge instead.

## check.ts
- `wrongEntries(state, entries)` vs solution.
- `badNotes(state, notes)`: user pencil marks that are missing the true digit → coach warns.
- `conflicts(entries)`: same digit twice in a unit (shown immediately in UI, separate from wrongness).

## Grading and generation
- `grade(puzzle)`: run the ladder to completion; return hardest technique used + score (sum of weights).
  If stuck before solved → "beyond engine" (exclude from bank).
- Levels: Easy = singles only · Medium = ≤ pairs/pointing · Hard = triples/X-wing · Expert = XY-wing/swordfish.
- `generate(rng, target)`: random full solution by shuffled backtracking → remove clues in 180°-symmetric
  pairs while `countSolutions === 1` → grade → keep if level matches. Seeded RNG (mulberry32).
- Bank script writes `public/puzzles.json`: `{ id, level, puzzle, solution, score, hardest }[]`.

## Tests (must exist)
- One unit test per technique with a minimal grid where it fires, asserting exact eliminations/placement.
- `fixtures.ts`:
  - `START` solves by `nextStep` loop alone and equals `START_SOLUTION`.
  - `XY_STATE`: `xyWing` finds pivot r1c3 {5,6}, pincers r1c8 {6,8} and r3c1 {5,8},
    eliminates 8 from r1c2 and r3c8. After that, row 1's only 8 is r1c8.
- Generator: 20 seeded puzzles all unique and graded into the requested level.
- Perf: `nextStep` < 5 ms on any bank puzzle; generate one Expert < 2 s in the worker.
