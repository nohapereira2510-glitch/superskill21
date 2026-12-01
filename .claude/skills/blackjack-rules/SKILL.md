---
name: blackjack-rules
description: "Complete blackjack rules, common variations as a configurable RuleSet, and how each changes play. Use whenever implementing, specifying or checking game rules."
user-invocable: false
---

# Blackjack rules

## Core rules
- Card values: 2–10 are face value, J/Q/K = 10, Ace = 1 or 11. A hand is **soft** if it holds an Ace counted as 11.
- **Blackjack (natural):** Ace + a 10-value as the first two cards of an *unsplit* hand. It beats any non-blackjack 21.
- **Round order:** bets → deal (player, dealer up, player, dealer hole) → dealer **peeks** for blackjack when showing A or 10 (insurance is offered first on an A) → player acts on each hand → dealer plays → settle.
- **Player actions:** hit · stand · double (one more card, stake doubled, first two cards only) · split (pair → two hands, stake matched) · surrender (late: forfeit half, first two cards only, after the peek) · insurance (side bet up to half the stake, pays 2:1 if the dealer has blackjack).
- **Dealer:** draws to 17. On soft 17, it stands (S17) or hits (H17), depending on the rules.
- **Settlement:** a player bust always loses, even if the dealer busts afterwards. Higher total wins, and equal totals push. Blackjack pays 3:2 (or 6:5), a regular win pays 1:1.

## RuleSet (configurable, with defaults)
```ts
{ decks: 6, dealerHitsSoft17: false, blackjackPays: 1.5, doubleOn: "any2",  // "any2" | "9-11" | "10-11"
  doubleAfterSplit: true, maxSplitHands: 4, resplitAces: false, hitSplitAces: false,
  surrender: "late",  // "none" | "late"
  dealerPeeks: true, insurance: true, penetration: 0.75, tableMin: 1, tableMax: 100 }
```
Defaults = 6 decks, S17, 3:2, DAS, late surrender, peek. A common, player-friendly shoe game.

## How the rules move the house edge (approximate, 6–8 decks)
H17 +0.2% · 6:5 blackjack +1.4% · no DAS +0.14% · doubling 10–11 only +0.18% · late surrender −0.08% · resplit aces −0.08% · no peek (European no-hole-card) +0.11%.
Positive means worse for the player. Exact figures are in known-house-edge-benchmarks.

Tricky rulings are in blackjack-edge-cases.
