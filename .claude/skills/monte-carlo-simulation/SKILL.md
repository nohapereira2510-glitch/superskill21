---
name: monte-carlo-simulation
description: "Design Monte Carlo blackjack simulations with seeded RNG, reproducibility, shoe handling and convergence checks. Use when specifying or reviewing the simulator."
user-invocable: false
---

# Monte Carlo simulation

- **RNG:** a seeded, fast pseudo-random number generator (for example xoshiro128** or a 32-bit generator like mulberry32 for the POC) with a Fisher–Yates shuffle. The same seed and config give identical results.
- **Shoe:** build N decks, shuffle, deal until remaining < (1 − penetration) × total, then reshuffle between rounds.
- **Independence:** count hands within a shoe as rounds. Statistics are per round. Don't reset the shoe for each hand unless you're testing infinite-deck behavior.
- **Configuration recorded with each result:** seed, rules, strategy, bet strategy, hands, penetration, engine version.
- **Convergence:** report a running EV ± SE. Stop rules can be fixed-N (the default) or SE-based ("until SE < 0.05%").
- **Comparing strategies:** use common random numbers (the same seed and card sequence) when comparing playing strategies, to reduce variance in the difference.
- **Throughput target:** at least 1M hands/second in Node, for the benchmark tests. The browser runs in a Web Worker, posting progress every ~50k hands.
- **Sanity checks:** card totals are conserved each shoe · RC = 0 after a full shoe · no negative bankroll unless allowed.
