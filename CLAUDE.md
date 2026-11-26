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
- `brand/icon.svg` + `icon-small.svg` · logo (speech box, 3×3, red centre) · small = favicon ≤ 32 px
- `public/` · favicon.svg/-16/-32.png, apple-touch-icon, icon-192/512 (maskable), og.png 1200×630, manifest.webmanifest
- `src/main.tsx` · entry
- `src/App.tsx` · shell: home ↔ game · stats · learn, loads bank, picks puzzles (MotionConfig reducedMotion=user) + Backdrop
- `src/ui/Backdrop.tsx` · lazy-loads scene/Scene after first paint + idle; none with reduced motion; failed load → nothing
- `src/scene/Scene.tsx` + `.css` · r3f canvas fixed behind app (z −1, no pointer events), motes shader, demand frameloop + ticker
- `src/scene/motes.ts` · mote data (≤ 400, seeded) + CPU mirror of the drift · `ticker.ts` · fps-capped rAF, stops while hidden
- `src/index.css` · global reset, lacquer background, imports tokens + keys
- `src/styles/tokens.css` · design tokens (colours, type scale, spacing, shadows, motion) + `[data-theme='morning']`
- `src/styles/keys.css` · shared physical-key styles (`.key`, `[data-primary]`, `aria-pressed`) + `.chip` paper tags
- `src/state/game.ts` · pure game logic: input/notes/erase/undo/redo/applyStep → {game, events} (applyStep adds 'ink'); conflicts, win, mistakes
- `src/state/controls.ts` · deepenHint (counts hints), reset, reveal (Solve → revealed), setAutoNotes, filledFraction, remaining
- `src/state/autoNotes.ts` · basic candidates for auto notes; refill after erase
- `src/state/highlight.ts` · focusDigit, blocked, gridMarks/marked (dim/hatch sets; painted by ui/useGridPainter)
- `src/state/finish.ts` · Finish rule: ≤ 6 empty, no wrong digits, singles finish it (finishPlan) · `engine/singles.ts`
- `src/state/gameStore.ts` · Zustand store: active game + one saved game per level, padDigit, pause + clock, stats side effects; hint/hintTo (level 2 records 'technique' = seal); win fx 2 frames later
- `src/state/saves.ts` · persistedGame/validGame/stash/without/validSaved (save-file shape)
- `src/state/clock.ts` · pure elapsed-only clock (playDelta ignores gaps > 4 s: sleep can't inflate)
- `src/state/stats.ts` + `statsStore.ts` · stats reducer, streaks, techniques, migrateStats; key `sudokjo.stats` (v1)
- `src/state/backup.ts` · export/import JSON (stats, solved, settings, saved games)
- `src/state/uiStore.ts` · transient UI: coachOpen (portrait sheet), labelsHeld (Alt/long-press), term (glossary popover)
- `src/state/coach.ts` · engineStateOf(game): givens + correct entries − coachElims (never user notes); stepFor
- `src/state/coachStore.ts` · transient coach: chip notes (per entries ref), pick mode, link cells/region, check count
- `src/state/coachActions.ts` · chips: askHint / askWhy / askChoose+explainPicked / askCheck (+ tests)
- `src/state/practice.ts` · practicePuzzle(bank, technique) from engine/practice.json · `replay.test.ts` = START acceptance + chat XY moment (coach gives easier pointing)
- `src/state/fx.ts` + `fxStore.ts` · events → animation plan: worm path/delays, solveTimeline (launch/hang/rain, ≤ 25 moving), reveal, ink (coach placements)
- `src/state/progressStore.ts` · persisted settings (tilt, timer, showLabels, shortNotation) + solved times
- `src/state/bank.ts` · fetch public/puzzles.json (cached), pickPuzzle (prefers unsolved), countSolved
- `src/state/safeStorage.ts` · localStorage that never throws
- `src/ui/GameScreen.tsx` + `.css` · 100dvh no-scroll layout (≥1200: board flush left + pad col + coach col; landscape side column; portrait strip + coach sheet capped below the board)
- `src/ui/GameMenu.tsx` · ⋯ menu: auto notes, label settings, Reset/Solve (Confirm) · `Confirm.tsx` · native dialog slip
- `src/ui/PauseCover.tsx` · frosted board cover · `useGameClock.ts` · 1 s clock tick, pause on hidden/blur
- `src/ui/SavedTick.tsx` · "Saved ✓" after each move · `StatsScreen.tsx` · stats, seals, export/import/reset
- `src/ui/Board.tsx` · tilted tray (useTilt), 9×9 ARIA grid (static GridCells memo), long-press = labels
- `src/ui/useGridPainter.ts` · writes data-dim/hatch/gold/gn onto tiles from a store subscription (no React render)
- `src/ui/paperTexture.ts` · newsprint grain PNG rendered once, installed as one stylesheet rule
- `src/ui/BoardLabels.tsx` · row/col numbers in tray margin, box watermarks (coach box / Alt / Show labels)
- `src/ui/Tile.tsx` · one cell: shadows + lift › wave › body; re-renders only for its own state; no preserve-3d
- `src/ui/useLift.ts` · interruptible pop (z 60, y −6, ×1.14) + landing squish; depth via transformPerspective · `useWave.ts` · worm + solve (WAAPI, imperative fx subscribe)
- `src/ui/frameBatch.ts` · inFrames: ≤ 12 jobs per frame (wave starts), wait taken off delays
- `src/ui/useCoachPainter.ts` · data-pick / data-link / data-flag on tiles + `.link-region` grid-area outline
- `src/ui/SolvedCard.tsx` · card after the solve sequence · `FinishKey.tsx` · Finish key above the pad
- `src/ui/Notes.tsx` · pencil marks pop/fade; struck: drawn vermilion line, dim, sink+fade on apply (grid stays mounted until exits end)
- `src/ui/Tile.tsx` ink-in: coach-placed digit fades/settles + `.tile-ink` bloom (fx ink seq; none with reduced motion)
- `src/ui/Pad.tsx` · 9 digit keys with remaining counts · `ToolKeys.tsx` · Notes/Erase/Undo/Redo/Hint
- `src/ui/CoachPanel.tsx` + `.css` · header (SealRow) · NoteStack (ladder + intro + chip notes) · CoachChips; won note
- `src/ui/CoachText.tsx` · markup → text; BoardRef (hover/focus → gold link), TermButton (opens TermPopover)
- `src/ui/TermPopover.tsx` · glossary popover: short def + MiniBoard · `SealRow.tsx` · earned seals, stamp-in
- `src/ui/MiniBoard.tsx` + `miniFrames.ts` · tiny animated example (look → why → result), visible-only loop
- `src/ui/LearnScreen.tsx` · card per technique: idea, MiniBoard, Practise this (Confirm if it replaces a save)
- `src/ui/Wordmark.tsx` · "Sudokj" + icon.svg as the o (top bar)
- `src/ui/HomeScreen.tsx` · vertical wordmark, 4 level tiles, resume, settings toggles, Stats/Learn
- `src/ui/useKeyboard.ts` · global keys (handleKey is unit-tested) · `useTilt.ts` · rest 9° / engaged 3° / idle 4 s
- `src/ui/tilt.ts` · TILT constants + topToBottomScale (≥ 92% rule, tested) · `motion.ts` · spring presets, useSprings
- `src/ui/hintView.ts` · useHintView derived store (not context): roles/struck/ghost per cell at level ≥ 3
- `src/ui/smoke.test.ts` · SSR render smoke tests (81 gridcells, labels, hint roles, home, stats)
- `src/ui/{Timer,RichText}.tsx`, `time.ts`, `seals.ts`, `levels.ts`, `useMediaQuery.ts` · small helpers
- `src/engine/fixtures.ts` · real puzzle states + expected deductions for tests
- `src/engine/types.ts` · Grid, Cands, EngineState, Step, TechniqueId, Focus, Level
- `src/engine/grid.ts` · parse/serialise, UNITS/PEERS/CELL_UNITS, bitmask helpers, candidatesFromGrid
- `src/engine/notation.ts` · cellName r#c#, parseCell, boxNumber, focusName, list phrasing
- `src/engine/rng.ts` · mulberry32 + shuffle (only randomness in the engine)
- `src/engine/solver.ts` · backtracking solve, countSolutions(limit=2), randomSolution(rng)
- `src/engine/state.ts` · createState (computes solution), applyStep, blankState
- `src/engine/techniques/*.ts` · one finder per technique; shared util/subsets/fish; index = LADDER, weights, levels, names
- `src/engine/nextStep.ts` · nextStep (easiest step or NO_STEP), solveByLogic
- `src/engine/hints/` · templates.ts (hintMarkup / hintTexts(step, style)), phrases.ts, hint.ts (buildHint/hintLadder)
- `src/engine/markup.ts` · coach-text tokens [[c:]] [[row:]] [[col:]] [[box:]] [[t:id:text]] → words or short; segments
- `src/engine/explainCells.ts` · decided / lockedSet / notYet answers for selected cells (markup + short text)
- `src/engine/check.ts` · wrongEntries, badNotes, conflicts · `checkText.ts` · checkReport: boxes first, cells when exact
- `src/engine/glossary.ts` · TermId, GLOSSARY (short / idea / brief), introFor(id, uses)
- `src/engine/examples.ts` + `.json` · one real step per technique · `practice.json` · technique → bank ids
- `src/engine/grade.ts` · grade(puzzle): level, hardest, score, usage; techniqueRank
- `src/engine/generate.ts` · carve (symmetric pairs, level-capped) + climb (local search) → generate(rng, level)
- `src/engine/generate.slow.test.ts` · 20-puzzle + Expert-timing generator checks (test:slow only)
- `src/engine/testing.ts` · test-only helpers for hand-made candidate grids
- `scripts/gen-bank.ts` · `npm run gen:bank [-- n]` → public/puzzles.json (Node ≥ 22.18; engine imports use `.ts` so plain node runs it)
- `index.html` · meta: canonical + og:url/og:image/twitter:image absolute to https://satvikagar2.github.io/sudokjo/
- `scripts/gen-examples.ts` · `node scripts/gen-examples.ts` → engine/examples.json + practice.json (rerun after bank/engine changes)
- `scripts/hit-test.ts` · `npm run test:hit [url]`: headless Edge/Chrome (CDP, no deps), elementFromPoint on all 81 tiles, 4 sizes × 6 states; HIT_SHOT=dir screenshots (CI)
- `scripts/check-bundle.ts` · `npm run check:bundle` after build: initial JS < 200 KB gz, three.js only in lazy chunk (CI)
- `public/puzzles.json` · bank: 160 puzzles (40/level), verified by `src/engine/bank.test.ts`

## State Log (newest first, max 8 lines, each ≤ 1 line)
- Row-9 bug fixed (nested `perspective` broke hit-testing on the tilted board; test:hit guards it). Phase 4 item 1 done (motes backdrop, 152 KB initial). Next: Phase 4 item 2.
- Phase 3 ✅ (elim fade + ink-in, OG URLs). Done-when accepted: at the chat's XY moment the coach gives easier pointing.
- Part B done (layout ≥1200, win frame ≤33 ms, logo, coach panel+chips, links, terms, Learn, START replay test). Left: animated elims fade; lvl-3 raster frames 130–340 ms (headless).
- Fixes pass: perf (539→19 layers; profile via headless Edge CDP), newsprint board, bigger board, pop/worm/solve, auto-notes mask, Finish. Next: Phase 3 Part B 10–13.
- Perf rules: no preserve-3d or `perspective` on resting tiles inside the board (hit-testing); no data URIs in CSS vars; waves = WAAPI transform strings; promote wave tiles together.
- Phase 3 Part A done (flicker fix, rise, gold/hatch, worm, saves+stats, pause, no-scroll layout, ⋯ menu, labels+words). Next: Part B items 10–13.
- Phase 2 built (board, motion, input, store, persistence, home); needs user's visual pass on desktop + phone. Next: Phase 3.
- Direction picked: C "Depth" — 9° resting tilt → 3° on input, back after 4 s; top row ≥ 92% size; off on phones. /lab deleted.