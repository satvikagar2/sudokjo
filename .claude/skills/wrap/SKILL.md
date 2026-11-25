---
name: wrap
description: Session closer. Use when a session's work passes /test. Updates docs, commits, hands over.
---
1. Tick finished items in `PLAN.md`. Do not edit items or "Done when" lines.
2. Update `CLAUDE.md` File Map: add/remove files, one line each. Keep it accurate; this replaces reading code.
3. Add one State Log line (newest first, keep max 8 lines; drop the oldest).
4. `git add -A && git commit -m "<phase>: <what changed>"`. Push only if the user says so.
5. Reply with exactly:
   - what was done (≤ 3 bullets)
   - the next prompt to paste after /clear (starting with `/kickoff`), in a code block
   - "Run /clear now."
