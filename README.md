# Sudokjo

A Sudoku you play with a coach beside you. Ask for a hint and it doesn't hand you the answer: it says
where to look, then why, then shows you, and only then gives the answer. Every hint comes from a logic
engine that solves like a person does (singles, pairs, X-wings, XY-wings), so it never guesses.

Live: `https://<your-username>.github.io/sudokjo/` (after Phase 0 setup below)

## Setup (once)
1. Install **Node.js LTS** (nodejs.org) and **Git**. Check: `node -v`, `git --version`.
2. Unzip this folder somewhere permanent and open it in VS Code.
3. Terminal: `npm install` then `npm run dev` → open the link. You should see the board preview.
4. Create an empty public repo on GitHub named **sudokjo** (no README).
5. In the terminal:
   ```
   git init -b main
   git add -A && git commit -m "phase0: scaffold"
   git remote add origin https://github.com/<your-username>/sudokjo.git
   git push -u origin main
   ```
6. On GitHub: repo → Settings → Pages → Source: **GitHub Actions**. The next push deploys the site.
   If you name the repo something else, change `base` in `vite.config.ts` to match.

## Session routine (Claude Code)
`/clear` → `/kickoff` → paste/approve the task → `/test` → `/wrap` → `/clear`.
One phase per session. Sonnet by default; Opus for Phase 1 and Phase 4 if it stalls.

## Scripts
`npm run dev` · `npm test` · `npm run typecheck` · `npm run build`
