---
name: expected-value-and-variance
description: "Formulas for EV, standard deviation, standard error and risk of ruin in blackjack simulations. Use when defining or computing metrics."
user-invocable: false
---

# Expected value and variance

Let x_i = the net result of round i, in units of the initial bet (including doubles, splits and insurance).
- **EV per hand** = mean(x). Report it as % of the initial bet, and as **units per 100 hands** = 100 × mean(x).
- **EV per unit wagered** = Σx ÷ Σ(total amount wagered). Use this when comparing betting systems.
- **Standard deviation per hand** σ = stdev(x). For flat-bet basic strategy σ ≈ **1.15 units** (doubles and splits make it larger than 1).
- **Standard error of EV** = σ / √N. 1M hands → ±0.115% · 10M hands → ±0.036% (1 SE).
- **95% confidence interval** = mean ± 1.96 × SE.
- **Hourly-style figures (optional):** EV and SD per 100 hands = 100·mean and 10·σ.
- **Risk of ruin (approximation)** for a bankroll B with positive EV μ and SD σ per hand: RoR ≈ exp(−2μB / σ²). It's 100% eventually when μ ≤ 0. Check with simulation.
- **Outcome rates:** win, loss, push, blackjack and bust percentages, counted per hand (split hands counted separately) and labelled as such.
Use Welford's online algorithm in the simulator so mean and variance stream without storing every result.
