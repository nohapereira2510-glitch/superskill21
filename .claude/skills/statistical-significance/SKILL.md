---
name: statistical-significance
description: "Confidence intervals, sample sizes and fair comparison of two strategies. Use when deciding whether a difference between strategies is real."
user-invocable: false
---

# Statistical significance

- **Sample size for a target precision:** N = (z·σ / E)². σ ≈ 1.15, 95% (z = 1.96): ±0.5% needs ~20k hands · ±0.1% needs ~510k · ±0.05% needs ~2M.
- **Comparing two independent runs:** difference d = EV_A − EV_B, SE_d = √(SE_A² + SE_B²). It's significant at 95% if |d| > 1.96·SE_d.
- **With common random numbers:** compute per-round differences and use their SD. It's much tighter.
- **Language rule:** if the CI of the difference includes 0, say "no detectable difference at N hands". Never say "A is better".
- **Count strategies:** EV depends on the bet spread and penetration. Always show those alongside the result.
- **Multiple comparisons:** when comparing more than 3 strategies, note that some "wins" are chance (or apply a Bonferroni correction).
