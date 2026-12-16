---
name: solve
description: Plan and implement a change, self-review, open a PR, address feedback and optionally merge.
---

# Solve

1. **Plan together.** Request Plan mode before investigating. Bring the user
   one decision at a time with a recommendation. Agree on scope and success
   criteria before editing, unless the user delegated planning. Ask whether
   to merge this PR automatically after approval and required checks pass. Default to no.
2. **Implement and test.** When planning is complete, request Autopilot
   for the remaining steps. Work on a dedicated branch and check
   with the user before expanding scope.
3. **Self-review** the full diff against the plan. Fix findings and verify the result.
4. **Open or update the PR.** Explain why the change matters and what it does.
   Share the link, check results and remaining risks.
5. **Follow the PR.** Watch for comments, commits and check results. Verify
   each finding against the latest code and the agreed plan.
   - **Fix** only proven regressions introduced by this PR or missed requirements
     from the plan, and only when the fix stays in scope. Test, self-review,
     push and reply in the original threads.
   - **For anything else**, explain privately to the user why you're not acting.
     Show the proposed reply and ask, "Should I post this in the PR?" Post only
     if they agree. Ask before changing scope or making a new product decision.
6. **Finish** when the latest commit is approved, required checks pass and no
   blockers remain. If the head changes, resume review. Merge only the approved
   commit if the user opted in. Otherwise leave the PR open. Report the final
   status or any blockers if monitoring stops early.

If a mode switch needs user input, prompt for it. If the client lacks that
mode, follow the same steps in the current mode.
