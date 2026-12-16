---
name: solve
description: Plan a change with the user, implement it, self-review and open a PR.
---

# Solve

1. **Plan together.** Request Plan mode before investigating. Bring the user
   one decision at a time with a recommendation. Agree on scope and success
   criteria before editing, unless the user delegated planning.
2. **Implement and test.** When planning is complete, request Autopilot
   for the remaining steps. Work on a dedicated branch and check
   with the user before expanding scope.
3. **Self-review** the full diff against the plan. Fix findings and verify the result.
4. **Open or update the PR.** Explain why the change matters and what it does.
   Return the link, check results and remaining risks. Stop before merge.

If a mode switch needs user input, prompt for it. If the client lacks that
mode, follow the same steps in the current mode.
