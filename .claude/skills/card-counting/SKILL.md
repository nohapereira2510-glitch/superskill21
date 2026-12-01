---
name: card-counting
description: "Card counting systems (Hi-Lo, KO), true count, deck estimation, player advantage and bet spreads. Use when specifying or implementing counting strategies."
user-invocable: false
---

# Card counting

## Hi-Lo (balanced, the default)
- Tags: 2–6 = **+1** · 7–9 = **0** · 10, J, Q, K, A = **−1**. A full shoe sums to 0.
- **Running count (RC):** sum of the tags of every card seen. That includes the dealer's hole card when it's revealed, and cards from busted hands.
- **True count (TC):** RC ÷ decks remaining. Estimate decks remaining to the nearest half deck (exact is fine in simulation, but make it configurable). Round TC toward zero (floor for positive values) for index decisions.
- **Rule of thumb:** the player's edge ≈ −(house edge) + ~0.5% per +1 TC. So in a typical 6D S17 game you break even around TC +1.
- Reset the RC to 0 at each shuffle.

## Bet spread (example, 1–8 units, 6 decks)
| TC | ≤ +1 | +2 | +3 | +4 | ≥ +5 |
|---|---|---|---|---|---|
| Units | 1 | 2 | 4 | 6 | 8 |
Make it configurable. Wonging (leaving at a negative count) is optional and off by default.

## KO (unbalanced, optional)
Tags: 2–7 = +1 · 8–9 = 0 · 10–A = −1. **Initial running count = 4 − 4 × decks** (−20 for 6 decks). There's no true-count conversion. Raise the bet at the **key count** (about +4 relative to the pivot, for multi-deck).

## Implementation notes
Counting is an observer: it updates on every `cardDealt` and `holeCardRevealed` event. Strategy and bet decisions read `{ runningCount, trueCount, decksRemaining }` from the shoe state.
Index plays are in strategy-deviations.
