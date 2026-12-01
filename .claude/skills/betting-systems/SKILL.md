---
name: betting-systems
description: "Betting progressions (flat, Martingale, Paroli, 1-3-2-6, D'Alembert) and why none of them changes the house edge. Use when specifying or explaining bet-sizing strategies."
user-invocable: false
---

# Betting systems

Each system is a function `(history, bankroll, rules) → nextBet`, clamped to the table minimum and maximum and to the bankroll.

| System | Rule |
|---|---|
| Flat | Always bet 1 unit. **The baseline.** |
| Martingale | Double after a loss, reset to 1 after a win. Hits the table maximum or the bankroll limit, which leads to catastrophic losses. |
| Paroli (reverse Martingale) | Double after a win, reset after 3 wins in a row or after a loss. |
| 1-3-2-6 | Win sequence bets of 1, 3, 2, 6 units. Reset after a loss or after completing the sequence. |
| D'Alembert | +1 unit after a loss, −1 after a win (minimum 1). |
| Count-based spread | Bet by true count (see card-counting). **The only one here that changes EV.** |

## The key lesson (show it in the results)
Every hand has the same negative expected value whatever you bet, so **EV per unit wagered is unchanged** by any
progression. Progressions only reshape the distribution: lots of small wins and rare huge losses (Martingale),
or the reverse. Only bet sizing driven by the count can shift the edge, because it puts more money down when the shoe favors the player.

Edge rulings: a push doesn't count as a win or a loss for progressions (keep the bet the same).
A blackjack or a doubled win counts as one win. A split hand counts as separate results, resolved in hand order.
