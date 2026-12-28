---
name: check-haq
description: Runs Haq's lint, type check, tests and production build. Use before every commit and after any code change.
---

# Check Haq

Run each command and read its output. Fix failures and run it again.

1. `npm run lint`
2. `npm run typecheck`
3. `npm test`
4. `npm run build`

Do not run the type check and the build at the same time, because both write to `.next`.

If a test fails once and then passes, find out why. One such failure revealed that AI time limits could stop working.

Report the number of tests that passed. Say plainly what you did not run.
