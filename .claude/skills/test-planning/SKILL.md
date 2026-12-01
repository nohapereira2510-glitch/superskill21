---
name: test-planning
description: "Map acceptance criteria and specs to test cases at the right level. Use when writing or updating the test plan."
user-invocable: false
---

# Test planning

`docs/specs/qa/test-plan.md`: one row per test with columns ID | source (US-xxx, edge case #, micro-interaction row, benchmark) | level (unit, integration, e2e, manual) | owner of the code | automated? | status.

Coverage sources: Morgan's acceptance criteria · Lou's edge-cases.md · Priya's benchmarks.md · Juno's micro-interactions.md and states.md · Iris's contrast and performance requirements · Skye's deploy runbook.
Test levels: rules and math → unit (fast, many) · flows → Playwright e2e (few, high value) · feel and visuals → scripted manual checks with screenshots.
Release gate: all Must stories pass, no open critical or major bugs, the benchmark passes, and axe reports no serious violations.
