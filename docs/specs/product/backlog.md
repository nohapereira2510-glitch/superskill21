# Backlog: Blackjack Strategy Lab (first draft)

**Owner:** Morgan · **Date:** 2026-12-01 · Brief: [poc-brief.md](poc-brief.md)

**Personas** (working names until Juno publishes them): *curious learner*, *strategy experimenter*.
**Builders:** Kai (engine, sim, strategies), Remy (UI). Quinn verifies every criterion.

**Default rules** for all stories unless a story says otherwise: 6 decks, S17, 3:2, DAS, late
surrender, peek, reshuffle at 75% penetration, no insurance (ASSUMPTION).

## Summary
| ID | Story | Priority | Builder | Effort (sessions) |
|---|---|---|---|---|
| US-001 | Play a hand (deal, hit, stand, settle) | Must | Kai + Remy | 1 |
| US-002 | Double and split | Must | Kai + Remy | 0.5 |
| US-003 | Late surrender | Must | Kai + Remy | 0.25 |
| US-004 | API fallback to a local deck | Must | Kai + Remy | 0.5 |
| US-005 | Keyboard play | Must | Remy | 0.25 |
| US-006 | Disclaimer | Must | Remy | 0.1 |
| US-007 | Run a simulation in a Web Worker | Must | Kai + Remy | 1 |
| US-008 | Compare strategies (EV, CI, win rate) | Must | Kai + Remy | 1 |
| US-009 | Bankroll chart | Should | Remy | 0.5 |
| US-010 | Strategy hint toggle | Should | Remy (Kai supplies `decide`) | 0.25 |
| US-011 | Minimal rules settings panel | Should | Kai + Remy | 0.5 |
| US-012 | "Betting systems don't change the edge" callout | Should | Remy | 0.1 |
| US-013 | Glass UI and key micro-interactions | Should | Remy | 1 |
| US-014 | EV by true count for Hi-Lo | Could | Kai + Remy | 0.5 |

The Musts add up to about 4.6 sessions and the Shoulds to about 2.35, so the Musts are roughly 60%
of the effort. **Build order:** US-001 → 002 → 003 → 007 → 008 → 004 → 005 → 006, then the Shoulds.
All 6 Musts in play and sim must work before any Should is started.
**Note:** the bankroll chart (US-009) is part of the user's described scope. It's a Should only
because EV and CI (US-008) already prove the comparison. It should still ship today if at all possible.

---

## Must

### US-001: Play a hand
As a **curious learner**, I want to deal a hand and hit or stand against the dealer, so that I can
play blackjack in the browser.
- Given play mode with a bankroll of 1,000 units, When I place a 1-unit bet and press Deal, Then I
  get 2 face-up cards and the dealer gets 1 face-up card and 1 face-down card, and my total is shown
  (soft totals as, for example, "Soft 17").
- Given my turn, When I press Hit, Then I get 1 card and my total updates. When my total goes over 21,
  Then the hand ends as "Bust" and the bet is lost.
- Given my turn, When I press Stand, Then the dealer reveals the hole card and draws until reaching
  hard 17 or soft 17 or more (S17), and the result (Win, Lose or Push) is shown with the bankroll change.
- Given I'm dealt a blackjack and the dealer doesn't have one, Then I'm paid 3:2 (a 2-unit bet wins 3 units).
- Given the dealer's up card is an ace or a 10-value card, When the dealer has blackjack, Then the
  dealer reveals it right away (peek), and the hand ends before I act (a push if I also have blackjack).
- Edge: given the bankroll is lower than the bet, When I press Deal, Then Deal is disabled and a
  message explains why.

### US-002: Double and split
As a **curious learner**, I want to double and split, so that I can make every standard move.
- Given my first two cards, When I press Double, Then my bet is doubled, I get exactly 1 card, and
  my turn ends.
- Given a pair, When I press Split, Then two hands are created, each with the original bet, and I
  play them one after the other.
- Given a split hand of two cards, When I press Double, Then it's allowed (DAS).
- Given split aces, Then each ace gets exactly 1 card, and a 21 made this way pays 1:1, not 3:2.
- Edge: given there isn't enough bankroll to cover the extra bet, Then Double and Split are disabled.
- Edge: given a hand of 3 or more cards, Then Double, Split and Surrender are not offered.

### US-003: Late surrender
As a **curious learner**, I want to surrender, so that I can give up half my bet on a bad hand.
- Given my first two cards and the dealer has no blackjack (after the peek), When I press Surrender,
  Then half the bet is returned and the hand ends as "Surrendered".
- Edge: given a split hand, Then Surrender is not offered.

### US-004: API fallback to a local deck
As a **curious learner**, I want the game to keep working when the card API is down, so that I'm
never stuck.
- Given the Deck of Cards API is reachable, When play mode starts, Then cards come from a 6-deck API
  shoe and show the API's card images.
- Given the API call fails or times out (more than 5 s, ASSUMPTION), When I deal, Then the game
  switches to a local shoe without an error screen. A short note says "Offline deck in use". Cards
  still show (a local or text rendering is fine).
- Given the API returns 404 "Deck ID does not exist", Then a new API shoe is created and play continues.
- Given the API shoe falls below the cut card, When the hand ends, Then the shoe is reshuffled
  before the next deal.
- Given the API is down, When I run a simulation, Then the simulation works normally (sim never uses the API).

### US-005: Keyboard play
As a **curious learner**, I want to play with the keyboard, so that I can play quickly and the
game is accessible.
- Given play mode, When I press the keys D (Deal), H (Hit), S (Stand), B (Double), P (Split) or
  R (Surrender), Then the matching action happens, but only when that action is currently allowed.
  (The key letters are an ASSUMPTION; Juno may change them.)
- Given keyboard-only use, When I Tab through play mode, Then every control can be reached in a
  logical order, with a visible focus ring.
- Given a key for an action that isn't allowed (for example P without a pair), Then nothing happens
  and no error appears.
- The key letters are shown on or next to each action button.

### US-006: Disclaimer
As a **curious learner**, I want to know clearly that this is educational, so that I'm never misled
about money.
- Given any screen, Then the footer shows the standard disclaimer text from the
  responsible-gaming-disclaimer skill.
- Given any screen, Then amounts are shown in "units" or chips. No currency symbols appear, and
  neither do the words "win big" or "guaranteed".
- There are no deposit, payout, purchase or prize features anywhere.

### US-007: Run a simulation in a Web Worker
As a **strategy experimenter**, I want to run 100,000 hands of a strategy, so that I can see results
that are big enough to mean something.
- Given sim mode, When I choose basic strategy with 100,000 hands and press Run, Then a live progress
  indicator shows the number of hands completed.
- Given a simulation is running, Then the UI stays responsive (buttons and scrolling work, and play
  mode can still be opened). The simulation runs in a Web Worker on a local shoe.
- Given a simulation is running, When I press Cancel, Then it stops within 1 s and no partial result
  is shown as final.
- Given the default rules, When basic strategy with flat 1-unit bets finishes 100k hands, Then its
  EV/100 is within Priya's benchmark 95% CI for those rules (Quinn checks this against
  `docs/specs/math/`).
- Edge: given a hand count outside 1,000–1,000,000 (ASSUMPTION), Then Run is disabled and the allowed
  range is shown.

### US-008: Compare strategies
As a **strategy experimenter**, I want to compare strategies side by side, so that I can see which
one actually has the better edge.
- Given sim mode, Then I can select any of these: (a) basic strategy with flat betting, (b) Hi-Lo with
  basic play and a 1–8 unit spread by true count, and (c) basic play with Martingale betting
  (capped at 500 units, starting bankroll 1,000 units).
- Given 3 strategies are selected, When the run finishes, Then a table shows each strategy's hands
  played, total wagered, net units, EV per hand, EV/100 hands with a 95% CI, and win/loss/push/blackjack rates.
- Given the same settings and the same seed (ASSUMPTION: a seed is shown and can be re-used), When I
  run again, Then the results are identical.
- Edge: given no strategy is selected, Then Run is disabled.
- Edge: given Martingale's next bet would be more than the bankroll or the table maximum, Then the
  bet is capped and this is counted (the "cap hits" count is shown in the results).

## Should

### US-009: Bankroll chart
As a **strategy experimenter**, I want a bankroll-over-time chart for each strategy, so that I can
see variance, not just the average.
- Given a finished run, Then a line chart shows the bankroll (in units) against hands played, with
  one line per strategy and a legend.
- The chart is downsampled (for example to about 1,000 points or fewer) so it shows 100k hands
  without lag.
- Edge: given a strategy's bankroll reaches 0, Then its line stops there and is labeled "Bankrupt".

### US-010: Strategy hint toggle
As a **curious learner**, I want to switch on a hint showing the basic-strategy move, so that I can
learn the correct play.
- Given hints are ON and it's my turn, Then the recommended action button is highlighted and labeled
  (for example "Hint: Double").
- Given hints are OFF (the default), Then no hint is shown.
- Given the rules change (US-011), Then the hint follows the current rules.
- The toggle is reachable by keyboard, and its state is kept for the session.

### US-011: Minimal rules settings panel
As a **strategy experimenter**, I want to change a few key rules, so that I can see how they move
the edge.
- Given the settings panel, Then I can set: decks (1, 2, 6, 8), dealer S17/H17, blackjack payout
  3:2 or 6:5, and late surrender on/off. Defaults: 6, S17, 3:2, on.
- Given I change a rule, When I start the next hand or the next simulation, Then the new rule applies.
  A hand already in progress isn't affected.
- Given finished sim results, Then the rules used are shown alongside them.

### US-012: "Betting systems don't change the edge" callout
As a **strategy experimenter**, I want the results to explain the betting-system lesson, so that I
don't draw the wrong conclusion.
- Given a run that includes Martingale and flat betting, Then a callout next to the results says
  that EV per unit wagered is the same within the CI, and that Martingale only changes the variance
  and the risk. (Lou and Priya approve the wording.)

### US-013: Glass UI and key micro-interactions
As a **curious learner**, I want a polished, calm interface, so that playing feels pleasant.
- The UI follows Iris's glass design system (`docs/specs/ui/`). All text meets WCAG AA contrast.
- Card deal and flip animations and result feedback follow Juno's specs (`docs/specs/ux/`).
- Given the OS setting "prefers-reduced-motion", Then animations are reduced or removed.

## Could
- **US-014: EV by true count for Hi-Lo.** Given a Hi-Lo run, Then a chart shows EV by true count bucket.
- European no-hole-card rules option.
- Sound effects.
- More betting systems (Paroli, 1-3-2-6, D'Alembert) and the "never bust" and "mimic the dealer" strategies.
- More rules (penetration, insurance, re-splitting aces, double on 9–11 only, table limits in the UI).

## Won't (now)
Real money (never), accounts, saving or sharing runs, multiplayer, side bets, native app, risk of
ruin, KO/Omega II, Illustrious 18, Netlify Functions and Blobs.

## Change log
- 2026-12-01: First version. Scoped to one build pass today, as the user asked.
