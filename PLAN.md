# PLAN — frozen phases

Model guide: Sonnet by default. Opus for Phase 1 (engine) and Phase 4 (3D) if Sonnet stalls.
Each phase ends with `/test` then `/wrap`. Stretch ideas go in "Later", never into a live phase.

## Phase 0 — Scaffold ✅
- [x] Vite + React + TS, deps installed, template removed
- [x] Tokens, fixtures, Pages workflow, CLAUDE.md, skills

## Phase 1 — Engine (skill: hint-engine) · Opus recommended
- [x] `grid.ts`: parse/serialise 81-char strings, units, peers, bitmask candidates
- [x] `solver.ts`: fast backtracking solver + `countSolutions(grid, limit=2)`
- [x] `techniques/*`: full house, hidden single, naked single, pointing, claiming, naked/hidden pair,
      naked/hidden triple, X-wing, XY-wing, swordfish — each returns `Step | null`
- [x] `nextStep(state)`: tries techniques in ladder order, returns the easiest step
- [x] `hints.ts`: four hint levels per step (nudge, reason, show, answer) as structured data + text
- [x] `explainCells(state, cells)`: answers "how do I choose between these?" (locked sets etc.)
- [x] `check.ts`: wrong digit vs solution, user pencil marks that delete the true digit
- [x] `grade.ts` + `generate.ts`: difficulty = hardest technique needed; generator with symmetry
- [x] `scripts/gen-bank.ts` → `public/puzzles.json` (≥ 40 per level: Easy/Medium/Hard/Expert)
- Done when: `npm test` green incl. fixtures; START solves by logic alone; XY-wing fixture passes.

## Phase 2 — Board + design system (skill: design-system)
- [x] First: build 3 static direction studies at `/lab` (board + coach slip only), user picks one
- [x] Board component: 9×9, box rules, givens vs user digits vs candidates, selection, peers,
      same-digit highlight, conflicts
- [x] Input: keyboard (arrows, 1–9, Shift/N = notes, Backspace, Ctrl+Z/Y), mouse, touch number pad
- [x] Store (Zustand): puzzle, entries, notes, history (undo/redo), timer, settings
- [x] Persistence: current game + settings in localStorage
- [x] Home: pick difficulty, resume game
- Done when: a full puzzle can be played on desktop and phone, nothing generic-looking.

## Phase 3 — Coach (skill: hint-engine + design-system) ✅
- [x] Coach slip beside board (bottom sheet on mobile)
- [x] Hint ladder button: each press goes one level deeper; level 3 highlights roles on the board
- [x] Animated eliminations (candidate struck through, then fades) and placement
- [x] Quick chips: "Hint", "Why?", "How do I choose?" (select cells first), "Check my work"
- [x] Technique glossary: one card per technique with a mini animated example
- [x] Mistake handling: tells region, not cell, unless asked twice
- [x] Done when: replaying this chat's puzzle, the coach gives the same hints I got from Claude.
      (Accepted 2026-11-26: at the XY-wing point the coach gives an easier, valid pointing step.)

## Phase 4 — 3D + motion (skill: motion-3d) · Opus if needed
- [ ] Lazy r3f scene behind the board, pauses when tab hidden
- [ ] Board tilt toward pointer (≤ 4°), tile press springs, digit ink-in
- [ ] Completion sequence; level-up moment when a new technique is first used
- [ ] Reduced-motion + low-power fallback; 60 fps on a mid laptop, no jank on input
- Done when: Lighthouse performance ≥ 90 on the deployed site, input never waits on 3D.

## Phase 5 — AI chat (skill: coach-chat)
- [ ] `worker/` Cloudflare Worker proxy, secret API key, CORS locked to Pages URL, rate limit
- [ ] Grounded prompt: grid, candidates, engine step, hint level, user question
- [ ] Free-text box in coach slip; offline/template fallback when worker is unreachable
- Done when: chat answers the four question types in the skill without ever giving a wrong deduction.

## Phase 6 — Ship
- [ ] PWA (installable, offline), favicon/OG image, mobile pass, keyboard a11y, screen-reader labels
- [ ] README with GIF, live link, "how the coach works" section
- [ ] Custom domain hook (optional)
- Done when: live at `https://<username>.github.io/sudokjo/` and shared.

## Later
Daily puzzle · streaks · stats per technique · import puzzle from photo · killer/variant sudoku ·
multiplayer race · Hindi language toggle
