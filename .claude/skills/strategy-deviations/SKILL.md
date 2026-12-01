---
name: strategy-deviations
description: "Count-based index plays, the Illustrious 18 and Fab 4 surrenders for Hi-Lo in multi-deck S17 games. Use when specifying or implementing deviations from basic strategy."
user-invocable: false
---

# Strategy deviations (Hi-Lo, multi-deck, S17)

Rule: when **TC ≥ index**, make the deviation play. Otherwise use basic strategy.
(Negative indices: deviate when TC ≥ the index, else hit. For example 13 vs 2 hits only when TC < −1.)

## Illustrious 18
| # | Hand | Play at TC ≥ index | Index |
|---|---|---|---|
| 1 | Insurance | Take insurance | +3 |
| 2 | 16 vs 10 | Stand | 0 |
| 3 | 15 vs 10 | Stand | +4 |
| 4 | 10,10 vs 5 | Split | +5 |
| 5 | 10,10 vs 6 | Split | +4 |
| 6 | 10 vs 10 | Double | +4 |
| 7 | 12 vs 3 | Stand | +2 |
| 8 | 12 vs 2 | Stand | +3 |
| 9 | 11 vs A | Double | +1 |
| 10 | 9 vs 2 | Double | +1 |
| 11 | 10 vs A | Double | +4 |
| 12 | 9 vs 7 | Double | +3 |
| 13 | 16 vs 9 | Stand | +5 |
| 14 | 13 vs 2 | Stand | −1 |
| 15 | 12 vs 4 | Stand | 0 |
| 16 | 12 vs 5 | Stand | −2 |
| 17 | 12 vs 6 | Stand | −1 |
| 18 | 13 vs 3 | Stand | −2 |

## Fab 4 surrenders (late surrender games)
14 vs 10: surrender at +3 · 15 vs 10: surrender at 0 · 15 vs 9: surrender at +2 · 15 vs A: surrender at +1.

## Notes
- With surrender available, 16 vs 10 is surrendered by basic strategy. The +0 stand index applies when surrender isn't available or isn't taken.
- Indices are for S17. H17 games shift a few values. Mark these as OPEN QUESTION until Lou verifies them against a source (Schlesinger, *Blackjack Attack*).
- Store as JSON: `{ "hand": "16", "dealer": "10", "play": "S", "index": 0, "dir": ">=" }`.
