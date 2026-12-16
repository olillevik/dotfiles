---
name: solve
description: Use when the user wants to take a problem from a guided plan through implementation, self-review and a pull request.
---

# Solve

Work in the user's checkout. Follow its instructions and coding principles.
Use the user's tools and permissions; the skills server cannot edit or publish code.

## Agree on the outcome

1. Read the request, the relevant code and tests, and the current working tree.
   Identify the target repository and base branch. Preserve unrelated local work.
2. Explain the problem in plain language. Ask about decisions that affect scope
   or behavior, one at a time, with a recommended default. Don't ask for facts
   you can find in the repo.
3. Present a short plan: intended behavior, what won't change, and how you'll
   prove it works. Wait for agreement before editing unless the user has already
   approved the plan or explicitly delegated planning. Revisit material scope changes.

## Implement and check

1. Use a dedicated branch. For a bug, reproduce it with a failing test when practical.
2. Make the smallest complete change. Test observable behavior, including relevant
   edge cases. Run the repo's required checks, full test suite and typecheck where available.
3. Review the complete proposed diff against the agreed outcome as a reviewer would.
   Check for regressions, missed requirements, accidental files and weak tests.
   Fix material findings and rerun affected checks. Report any checks you couldn't run.

## Open the PR

Confirm the target, author identity and permission to publish. If blocked, stop
and explain what's needed. Commit only the intended changes with a short imperative
subject. Push the branch and open a PR, or update the existing PR for that branch.
Explain why it is needed and what changes for users. Return the PR link, checks
and remaining risks. Don't approve or merge your own work.
