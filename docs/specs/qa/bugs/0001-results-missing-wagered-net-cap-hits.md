# 0001. Results: total wagered, net units and Martingale "cap hits" are not shown (US-008)
Severity: minor   ·   Owner: Remy (UI); Kai (cap hits not plumbed into SimResult)   ·   Status: fixed (Remy, 2026-12-02, uncommitted)
Environment: local `vite preview` :4173, commit 7b36ee8, Chromium (Playwright), 1440×900, seeds random
Steps to reproduce:
1. Simulate: run 100,000 hands of Basic strategy + Flat betting.
2. Run 100,000 hands of Basic + Illustrious 18 + Hi-Lo bet spread (1-8).
3. Run 100,000 hands of Basic strategy + Martingale.
4. Open Results and read the run detail and the "Compare runs" table.
Expected: per docs/specs/product/backlog.md US-008: the table shows hands played, **total wagered**, **net units**, EV per hand, EV/100 with 95% CI, and W/L/P/BJ rates; and when Martingale's bet is capped, "the cap hits count is shown in the results".
Actual: the compare table columns are Run | EV/100 ± CI | EV per unit bet | Win/loss/push | Blackjack | Hands. No total wagered, no net units, and no cap-hit count anywhere on the Results screen (the page text contains no "cap"). `SimResult` already has `netUnits` and `totalWagered` (src/sim/run-simulation.ts); `capHits()` exists on the Martingale policy (src/strategies/betting/martingale.ts) but is not carried into `SimResult`, so the UI cannot show it.
Notes: always reproducible. It doesn't block a flow and the numbers that are shown are correct, but it leaves a Must criterion unmet. Fix: Kai adds `capHits` to `SimResult`; Remy adds the three fields to the run detail and/or compare table. Screenshot: scratchpad compare.png (not kept in the repo).
