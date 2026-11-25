---
name: debug
description: Error-first debugging. Use when a test/build/runtime error persists or a bug is reported.
---
1. Get the exact error text or exact repro steps. If the user only says "it's broken", ask for them once.
2. Form one hypothesis about the root cause before touching code. State it in one line.
3. Open only the file(s) the stack trace or File Map points to.
4. Prove the cause with a failing test or a minimal log, then fix, then rerun /test.
5. Three strikes: if three fixes fail, stop. Write what you tried, what you ruled out, and the next
   hypothesis, and suggest switching to Opus for one session.
Never "fix" by deleting tests, loosening types, or catching and ignoring errors.
