# 0002. Results: "Perfect basic strategy gains about X units" when a short run happens to be positive
Severity: minor   ·   Owner: Remy (src/ui/lib/takeaway.ts); Juno to confirm the wording   ·   Status: fixed (Remy, 2026-12-02, uncommitted)
Environment: local `vite preview` :4173, commit 7b36ee8, Chromium, 1440×900, seed 1528960292 (100,000 hands, Basic + Flat, default rules)
Steps to reproduce:
1. Simulate: Basic strategy, Flat betting, 100,000 hands, seed 1528960292.
2. Open Results.
Expected: the copy never suggests that basic strategy wins money (US-006 "never misled"; benchmarks.md: flat basic strategy is negative EV, about −0.35% for these rules). A positive sample should be described as the sample, not as the strategy.
Actual: the result reads "Perfect basic strategy **gains** about 0.09 units per 100 hands (95% CI −0.61 to +0.80). The published house edge for these rules is about 0.35%." The `strategyTemplate()` verb is chosen from the sign of the point estimate (`e.value < 0 ? "loses" : "gains"`), unlike `verdict()`, which uses the CI. The neighboring sentences ("Not enough hands to tell…", "A positive result on a negative-EV strategy is short-run variance") soften it, but the sentence itself is a claim about the strategy.
Notes: happens on roughly 1 run in 4 at 100k hands. Suggested fix: use the CI-based verdict, or phrase it as "This run gained…", and leave the final wording to Juno.
