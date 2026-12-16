---
name: approval-loop
description: Review a GitHub PR, follow up on fixes and automatically approve when clear.
---

# Approval loop

1. **Review.** Post only material regressions or unmet requirements inline.
   Explain when they fail and why it matters. Reuse existing threads.
2. **Watch** for updates while findings remain or required checks are pending.
   If polling, check every five minutes. Stop on closure, merge, cancellation
   or timeout (default one hour). Report any remaining blockers.
3. **Re-review** each update. Verify fixes in code, not by thread status.
   Resolve only your own findings. Focus on new changes unless the PR was
   rebased or retargeted. Repeat until clear.
4. **Approve automatically** once no blockers remain and required checks pass,
   even on the first review. Approve only the exact commit reviewed. If the
   head changed, review it first. Return the review link. Never merge.
