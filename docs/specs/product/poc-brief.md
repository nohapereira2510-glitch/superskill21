# POC brief: Blackjack Strategy Lab (first draft)

**Owner:** Morgan (product owner) · **Date:** 2026-12-01 · **Status:** approved for the first-draft build (see Approval)

## Approval
The user told Vera to build the first draft now and that they will deploy it to Netlify by hand.
**That instruction counts as approval of this brief for the first draft.** Anything below marked
ASSUMPTION or OPEN QUESTION can still change after the user has seen the draft.

## Problem / why
Blackjack edges are fractions of a percent, so you can't feel them by playing a few hands. People
hear that card counting "beats the house" and that Martingale "can't lose", and they have no easy way
to check either claim. The lab lets someone play a hand comfortably in the browser, and then run
about 100,000 simulated hands to see what each strategy really earns. That includes the lesson that
betting systems don't change the edge.

The POC has to prove two things:
1. You can play blackjack pleasantly in the browser.
2. You can compare strategies over many simulated hands and trust the result.

## Target users
Juno's personas, once written (`docs/specs/ux/`). Until then we use these working names:
- **Curious learner:** wants to play and learn the right move, with no money at stake.
- **Strategy experimenter:** wants to compare strategies with real numbers.

## In scope (first draft)
- **Play mode:** one player against the dealer. Cards come from the Deck of Cards API, and a
  local shoe takes over automatically when the API fails. Actions are hit, stand, double, split
  and surrender, using mouse or keyboard.
- **Default rules:** 6 decks, dealer stands on soft 17, blackjack pays 3:2, double after split,
  late surrender, dealer peeks for blackjack.
- **Minimal rules panel:** decks, S17/H17, 3:2 or 6:5, and surrender on/off.
- **Strategy hint toggle** in play mode, showing the basic-strategy move.
- **Sim mode:** about 100,000 hands per strategy, run in a Web Worker on a local shoe, with progress
  shown and the UI staying responsive.
- **Strategies to compare:** basic strategy with flat betting (the baseline), Hi-Lo counting with
  a bet spread, and Martingale betting on top of basic play (to show that betting systems don't
  change the edge).
- **Results:** EV per 100 hands with a 95% confidence interval, win/loss/push rates, and a
  bankroll chart.
- **Glassmorphic, Apple-inspired UI** with a few key micro-interactions (Iris and Juno own the details).
- **Disclaimer:** an educational positioning statement, chips and units only.
- **Netlify-ready static build.** The user deploys it themselves.

## Out of scope (for now)
- Real money, deposits, payouts or prizes. **Never.**
- Accounts, saving or sharing runs, multiplayer, side bets, native app.
- European no-hole-card rules (Could, later).
- Sound (later).
- Other betting systems (Paroli, 1-3-2-6, D'Alembert), KO and Omega II counts, Illustrious 18
  deviations, and risk of ruin (later).
- The full rules matrix (penetration, re-splitting aces, hitting split aces, double on 9–11 only,
  insurance, table limits in the UI).
- Netlify Functions and Blobs, and automated deploy (the user deploys manually).

## Success metrics
| # | Metric | First-draft target | Measured by | Recorded in |
|---|---|---|---|---|
| 1 | Correctness | Basic strategy over 100k hands lands within Priya's benchmark CI for the default rules. The full 10M-hand check comes after the draft. | Priya, with Quinn | `docs/specs/math/`, `docs/specs/qa/` |
| 2 | Comparison | At least 3 strategies side by side, each with EV/100 and a 95% CI | Quinn | `docs/specs/qa/` |
| 3 | Usability | A first-time user plays a hand within 30 s and runs a simulation within 2 min, without help | Juno | `docs/specs/ux/` |
| 4 | Quality | No open must-fix bugs. A full hand can be played with the keyboard only. WCAG AA contrast on text. | Quinn | `docs/specs/qa/` |
| 5 | Delivery | `npm run build` produces a static site that runs on Netlify (deployed by the user) | Skye | `docs/specs/platform/` |
| 6 | Positioning | The disclaimer is visible on every screen. No currency symbols or "win big"/"guaranteed" anywhere. | Morgan | `acceptance-log.md` |

## Risks and assumptions
- **Risk: the API is unavailable or rate-limited.** We mitigate this with the automatic local-shoe
  fallback (US-004). The simulator never calls the API.
- **Risk: wrong blackjack rules or payouts** would make every number wrong. Lou reviews the rules,
  and Kai writes engine tests first.
- **Risk: sim results look precise but aren't.** We always show the CI, and Priya supplies the benchmark.
- **Risk: one-day scope.** The Musts are limited to the core loop, and polish is a Should, so it can slip.
- **ASSUMPTION:** a starting bankroll of 1,000 units and a base bet of 1 unit. The Hi-Lo spread is
  1–8 units by true count. Martingale is capped at a table maximum of 500 units. Reshuffle at 75%
  penetration. Insurance is not offered in this draft. Lou and Priya may change any of these.
- **ASSUMPTION:** Juno's personas and Priya's benchmark numbers will exist before acceptance.
- **OPEN QUESTION (for Vera / the user):** should Martingale be shown as its own strategy, or as a
  "betting system" layer on top of basic play? The draft does the second.
