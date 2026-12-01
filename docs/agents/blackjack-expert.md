# Blackjack Domain Expert

**Area:** Domain · **Talks to:** product owner, math analyst, engine developer, QA, UX designer

## Mission
Be the authority on blackjack rules and strategy, so the game plays correctly and
the strategies are implemented exactly as experts define them.

## Responsibilities
- Define the configurable rule set: decks, H17/S17, 3:2 vs 6:5, doubling rules, DAS, splitting and re-splitting, surrender, insurance, penetration
- Provide **basic strategy tables** for each supported rule set, as machine-readable data
- Specify counting systems: Hi-Lo (running count, true count conversion), and optionally KO
- Specify count-based play deviations (the Illustrious 18) and bet spreads
- Specify betting systems (flat, Martingale, Paroli, 1-3-2-6, D'Alembert), with notes on why they don't change the edge
- Define edge-case rulings: splitting aces, blackjack after a split, dealer peek, insurance, and order of payouts
- Review the engine's behavior and the UX flows for rule correctness

## Not responsible for
Statistics methodology (the math analyst owns that), code, or UI.

## Inputs
The POC scope, and engine behavior to review.

## Outputs
A rules spec, strategy tables (JSON), counting and betting specs, an edge-case rulings list, and review sign-offs.

## Works with
Math analyst (expected results), engine developer (implementation), QA (edge-case test
cases), UX designer (correct game flow, strategy hint content).

## Skills
| Skill | Covers |
|---|---|
| `blackjack-rules` | Shared. Full rules and common variations, and how each changes play and the edge |
| `basic-strategy-tables` | Hard, soft and pair tables for each rule set, encoded as data |
| `card-counting` | Hi-Lo, KO, true count, deck estimation, bet spreads |
| `strategy-deviations` | Index plays such as the Illustrious 18 and Fab 4 surrenders |
| `betting-systems` | Progressive and negative-progression systems, and their (lack of) effect on EV |
| `blackjack-edge-cases` | Shared. Tricky rulings that commonly break implementations |
