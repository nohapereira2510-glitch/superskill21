---
name: known-house-edge-benchmarks
description: "Reference house-edge values by rule set, used to validate the simulator, with tolerances and sources. Use when writing or running benchmark tests."
user-invocable: false
---

# Known house-edge benchmarks (approximate, verify before relying on them)

| Rule set (basic strategy, flat bet) | House edge (approx.) |
|---|---|
| 6 decks, S17, DAS, no surrender, 3:2, peek | ≈ 0.40–0.45% |
| 6 decks, S17, DAS, late surrender | ≈ 0.35% |
| 6 decks, H17, DAS, late surrender | ≈ 0.55–0.60% |
| 8 decks, S17, DAS | ≈ 0.43–0.48% |
| 6 decks, S17, DAS, **6:5 blackjack** | ≈ 1.8% |
Rule effects: see blackjack-rules.

**Verify** the exact values for our default ruleset with the house-edge calculator at https://wizardofodds.com (blackjack section)
and record the source and date in `docs/specs/math/benchmarks.md` before using them as test tolerances.

**Benchmark test design:**
- 10M hands, fixed seed. SE ≈ 0.036%.
- Pass if |simulated − reference| ≤ 3 × SE (≈ 0.11%), plus the reference's own uncertainty (±0.02% for calculator values).
- Also check that the blackjack frequency is ≈ 4.75% of rounds (6 decks), the dealer bust rate is ≈ 28% (S17), and the player win/loss/push rates are about 42/49/9%. If any are far off, there's a bug.
