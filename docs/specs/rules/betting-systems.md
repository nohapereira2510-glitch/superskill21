# Betting systems spec (draft 1)

Rules assumed: 6 decks · S17 · 3:2 · DAS · late surrender · peek (see `rules.md`).

**The point of the lab:** no progression changes the expected loss per unit wagered. Every hand has the same negative expectation whatever you bet.
Progressions only reshape the results: Martingale gives many small wins and rare huge losses, and Paroli gives the reverse.
**Only count-driven bet sizing (Hi-Lo spread) can move the edge**, and only modestly, because it puts more money down when the remaining shoe favors the player.
Never label any progression as "winning".

## 1. Common definitions
- `unit` = `tableMin` (default 1). Every system outputs a **level** L (an integer number of units). `desiredBet = L × unit`.
- `cap = min(tableMax, bankroll)`. If `bankroll < tableMin`, the player is **ruined** and the session stops.
- **Clamp:** `bet = min(max(desiredBet, tableMin), cap)`. For Martingale, see `onCap` below.
- **Hand result** (for progressions), from the hand's net including doubles: `net > 0` → **win**, `net < 0` → **loss**, `net = 0` → **push**.
  - Natural (3:2 or 6:5) = one win. Doubled win = one win. Doubled loss = one loss.
  - Surrender (−0.5) = loss. Losing to a dealer natural = loss. Natural vs natural = push.
  - Even money (+1) = win.
  - Insurance is a side bet and is **ignored** for progression updates. Progression players use plain basic strategy, so they never insure anyway.
- **Splits:** each split hand is a separate result. Apply the updates **one at a time, in hand order (left to right)**. The level after the last hand sets the next round's bet.
- **Push:** no state change. The bet stays the same and any streak is preserved.
- Doubles and splits need extra bankroll. If the bankroll can't cover them, the action falls back (rules.md §5), and the progression is unaffected.

## 2. Systems (state machines)

| System | State | Start | Win | Loss | Push | Bet |
|---|---|---|---|---|---|---|
| Flat | none | — | — | — | — | 1 |
| Martingale | L | 1 | L = 1 | L = 2L | same | L |
| Paroli | streak s ∈ {0,1,2} | 0 | s = s+1, and if s = 3 then s = 0 | s = 0 | same | 2^s (1, 2, 4) |
| 1-3-2-6 | step i ∈ {0..3} | 0 | i = i+1, and if i = 4 then i = 0 | i = 0 | same | [1,3,2,6][i] |
| D'Alembert | L | 1 | L = max(1, L−1) | L = L+1 | same | L |
| Hi-Lo spread | none (reads TC) | — | — | — | — | spread(TC) from counting.md §4 |

**Martingale `onCap`** (config `"reset" | "clamp"`, default **`"reset"`**). If `desiredBet > cap`, the progression is broken:
- `"reset"`: record a `capHit` event, set L = 1, and bet 1 unit. This is the catastrophic loss made visible.
- `"clamp"`: bet `cap` and keep L (it keeps doubling until a win).

The other systems always clamp and keep their state.

## 3. Worked sequences (unit = 1, tableMax = 100, ample bankroll)
Results W = win, L = loss, P = push.

| System | Results | Bets placed | Net |
|---|---|---|---|
| Martingale | L, L, P, L, W | 1, 2, 4, 4, 8 | −1−2+0−4+8 = +1 |
| Martingale (cap) | 7 losses in a row | 1, 2, 4, 8, 16, 32, 64 → next desired 128 > 100 → `capHit`, bet 1 | −127 |
| Paroli | W, W, W, W, L | 1, 2, 4, 1, 2 | +1+2+4+1−2 = +6 |
| Paroli | W, P, W, L | 1, 2, 2, 4 | +1+0+2−4 = −1 |
| 1-3-2-6 | W, W, W, W, W | 1, 3, 2, 6, 1 | +13 |
| 1-3-2-6 | W, L, W | 1, 3, 1 | +1−3+1 = −1 |
| D'Alembert | L, L, W, P, W, W | 1, 2, 3, 2, 2, 1 | −1−2+3+0+2+1 = +3 |

**Split example (Martingale):** L = 4, the player splits 8s (two hands of 4). Hand 1 loses (L → 8), then hand 2 wins (L → 1). Next bet = 1. Reverse order (win, then loss) → L = 2.
**Doubled win (Paroli):** s = 0, bet 1, the player doubles and wins +2 → one win, s = 1, next bet 2.
**Natural (1-3-2-6):** step 1 (bet 3) is won by a natural (+4.5) → one win, next bet 2.

## 4. Hi-Lo spread
Stateless. Before each deal, `bet = spread(TC) × unit`, clamped. Default spread 1/2/4/6/8 at TC ≤1/+2/+3/+4/≥+5 (counting.md §4).
To be a fair comparison, the counter should also use the deviations (`deviations.json`). Run "spread + basic" and "spread + deviations" as separate strategies so the two effects can be seen separately.

## 5. What to report (owned by Priya; listed here so the rules stay consistent)
Total wagered, net result, **EV per unit wagered**, standard deviation, risk of ruin, and the largest drawdown. The EV per unit wagered for every progression should match flat betting within sampling error.
