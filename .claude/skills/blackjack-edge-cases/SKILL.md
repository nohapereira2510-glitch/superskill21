---
name: blackjack-edge-cases
description: "Numbered list of tricky blackjack rulings that commonly break implementations, each with an example hand. Use when implementing, testing or reviewing game logic."
user-invocable: false
---

# Blackjack edge cases

1. **Multiple aces:** A,A = soft 12 · A,A,9 = soft 21 · A,A,A,A,7 = soft 21 · A,6,10 = hard 17 (soft becomes hard).
2. **Blackjack only on two unsplit cards:** A,K = blackjack · split A then K = 21, which pays 1:1 · A,5,5 = 21, not blackjack.
3. **Player blackjack vs dealer blackjack:** push. Player blackjack vs dealer 21 (3+ cards): the player's blackjack wins 3:2.
4. **Peek:** dealer shows A or 10 → the dealer checks the hole card *before* the player acts. If it's blackjack, the hand ends and the player loses the original stake only (no doubles or splits have happened yet).
5. **Insurance:** offered only on a dealer A, up to half the stake, pays 2:1, settled at the peek. **Even money** on a player blackjack = insurance and pays 1:1 immediately.
6. **Player bust loses first:** if the player busts and the dealer busts later, the player still loses.
7. **All player hands bust:** the dealer doesn't draw, but **reveals the hole card** (it still counts for card counting).
8. **S17 vs H17:** soft 17 = A,6 · A,2,4 · A,A,5 · A,3,3. H17 hits all of these.
9. **Double:** exactly one card, then the hand ends. A double on soft 18 that draws a 10 becomes hard 18.
10. **Split aces:** one card each, no further hits (unless `hitSplitAces`). Re-split only if `resplitAces`.
11. **Re-splits:** up to `maxSplitHands` total hands. 8,8 → 8,8 again → re-split if under the limit.
12. **10-value splits:** any two 10-value cards can be split (K,Q). Basic strategy never does, but deviations might.
13. **Double after split:** only if `doubleAfterSplit`.
14. **Surrender:** late only, first two cards, before any other action, never after a split. Returns half the stake.
15. **Fractional payouts:** 6:5 on 5 units = 6 units. 3:2 on 1 unit = 1.5. Keep amounts as decimals (or cents). Never round away halves.
16. **Shoe exhaustion:** reshuffle only *between* rounds, when remaining < cut-card position. If a round would empty the shoe (rare, deep penetration), reshuffle the discards. With ApiShoe, check `remaining` before every draw.
17. **Counting reset:** the running count resets at a shuffle, never mid-round.
Quinn turns each of these into at least one test.
