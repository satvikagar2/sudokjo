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
- `vite.config.ts` · base `/sudokjo/` for Pages + vitest config
- `.github/workflows/deploy.yml` · build + deploy to GitHub Pages on push to main
- `.claude/skills/*` · session protocol + spec skills
- `src/main.tsx` · entry
- `src/App.tsx` · placeholder shell (replaced in Phase 2)
- `src/index.css` · global reset, imports tokens
- `src/styles/tokens.css` · design tokens (colours, type, spacing, motion)
- `src/engine/fixtures.ts` · real puzzle states + expected deductions for tests

## State Log (newest first, max 8 lines, each ≤ 1 line)
- Phase 0 done: scaffold, tokens, fixtures, Pages workflow, skills. Next: Phase 1 engine.
