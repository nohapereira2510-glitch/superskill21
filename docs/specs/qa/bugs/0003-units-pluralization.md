# 0003. "1 units" / "−1 units" pluralization in Play and the live region
Severity: trivial   ·   Owner: Remy   ·   Status: fixed (Remy, 2026-12-02, uncommitted)
Environment: local `vite preview` :4173, commit 7b36ee8, Chromium, 1440×900 and 390×844
Steps to reproduce: 1. Play: press 1 (1-unit chip), then N. 2. Stand. 3. Read the outcome or the polite live region.
Expected: "1 unit" / "−1 unit" (docs/specs/ux/microcopy.md style).
Actual: the announcer reads "Loss −1 units. Round: −1 units. Bankroll 999 units." The bet readout also shows "1 units".
Notes: cosmetic. Screen-reader users hear it on every 1-unit hand.
