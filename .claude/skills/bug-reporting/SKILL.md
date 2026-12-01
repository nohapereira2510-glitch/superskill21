---
name: bug-reporting
description: "Write clear, reproducible bug reports with severity and the right owner. Use whenever a test or check fails."
user-invocable: false
---

# Bug reporting

File: `docs/specs/qa/bugs/NNNN-short-title.md`
```
# NNNN. <Title: what is wrong, where>
Severity: critical | major | minor | trivial   ·   Owner: <agent>   ·   Status: open | fixed | verified
Environment: <local/preview URL, commit, browser, viewport, seed>
Steps to reproduce: 1… 2… 3…
Expected: <per spec — link the spec line>
Actual: <what happened; screenshot/trace path>
Notes: <frequency, suspected cause (optional)>
```
Severity: **critical** = wrong payout or rule, crash, or data loss · **major** = a flow is blocked or an accessibility failure · **minor** = it works but is wrong or janky · **trivial** = cosmetic.
Owner is the agent who owns the code or spec (see agent-routing). Verify the fix and update the status. Never close your own bug without re-testing.
