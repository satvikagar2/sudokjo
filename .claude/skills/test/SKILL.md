---
name: test
description: Verify the current work. Use after implementing a PLAN item group and before /wrap.
---
Run, in order, stopping at the first failure:
1. `npm run typecheck`
2. `npm test`
3. `npm run build`

Report as a 3-line table (check · pass/fail · one-line reason). On failure: fix if the cause is obvious
and local, rerun; otherwise hand off to the `debug` skill.

For UI work also run `npm run dev` and give the user a checklist of max 6 things to look at in the
browser (specific: "press N then 5 on r1c1: small 5 appears top-middle"). Do not claim visual
quality yourself; ask.
