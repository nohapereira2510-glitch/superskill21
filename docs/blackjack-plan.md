# Blackjack Strategy Lab: Planning Notes

Planning notes for a future blackjack game used to experiment with strategies.
**Nothing here is built yet.** See [deck-of-cards-api.md](deck-of-cards-api.md)
for the API reference.

## Recommended approach: two modes, one shoe interface

The Deck of Cards API is great for a game you play by hand, but every card is a
network round trip. Testing a strategy properly takes tens of thousands to
millions of hands, because blackjack edges are fractions of a percent. That
volume would take days through the API and would abuse a free service.

So the plan is to put the deck behind one small interface with two
implementations:

| Mode | Shoe | Used for |
|---|---|---|
| **Play mode** | `ApiShoe`: Deck of Cards API, with card images | Playing by hand, watching a strategy play hand by hand, demos |
| **Sim mode** | `LocalShoe`: an in-memory shuffled array | Running 100k+ hands quickly to compare strategies |

```
interface Shoe {
  draw(): Card           // one card
  remaining(): number
  needsShuffle(): boolean  // the penetration rule
  shuffle(): void
}
```

The game engine and strategies only talk to `Shoe`, so the same strategy code runs
in both modes. Card objects should use the API's shape (`code`, `value`, `suit`),
so `LocalShoe` can build image URLs from the code and the UI works the same either way.

## Using the API for play mode

- Create the shoe once with `deck/new/shuffle/?deck_count=6`, and store the `deck_id`.
- Deal with `draw/?count=N`. Draw the opening 4 cards in one call
  (player, dealer, player, dealer) to cut down on round trips.
- **Don't use piles** to hold hands. They silently fail with multi-deck shoes.
  Keep the hands in the game's own state.
- Reshuffle with `deck/<id>/shuffle/` when `remaining` falls below the cut card
  (for example 75% penetration means reshuffling at 78 of 312 cards left).
- If any call returns 404 "Deck ID does not exist", create a new shoe.

## Rules to make configurable

These change the house edge and the correct play, so experiments need to vary them:

- Number of decks (1, 2, 6, 8)
- Penetration / cut-card position
- Dealer hits or stands on soft 17 (H17 / S17)
- Blackjack payout (3:2 vs 6:5)
- Double: any two cards vs 9–11 only; double after split (DAS)
- Splits: max hands, re-split aces, hit split aces
- Surrender: none / late
- Insurance offered
- Table min / max bet

## Strategies worth experimenting with

**Playing decisions (hit, stand, double, split, surrender)**
- Basic strategy (the mathematically optimal table for the chosen rules)
- "Never bust" (stand on 12+)
- Mimic the dealer (hit until 17)
- Basic strategy plus count-based deviations (the "Illustrious 18")

**Card counting (bet sizing based on the shoe)**
- Hi-Lo: 2–6 = +1, 7–9 = 0, 10–A = −1. True count = running count / decks remaining
- KO (unbalanced, no true-count conversion needed)
- Omega II / Wong Halves (more accurate, harder to do in your head)

**Betting systems (these don't change the edge, which is worth showing)**
- Flat betting (the baseline)
- Martingale, Paroli, 1-3-2-6, D'Alembert
- Count-based bet spread (for example 1–8 units by true count)

## Metrics to record per strategy

- Hands played, total wagered, net result
- **Expected value (EV) per hand and per 100 hands**, which is the main comparison
- Standard deviation, and the risk of ruin for a given bankroll
- Win / loss / push / blackjack / bust rates
- Bankroll curve over time (a chart)
- For counting: EV broken down by true count

## Suggested build order (when we start)

1. Card and hand scoring (soft/hard totals, blackjack, bust), with tests
2. `LocalShoe` and the game engine (deal, player actions, dealer play, payouts)
3. A strategy interface, `decide(hand, dealerUpCard, shoeState) -> action`, plus basic strategy
4. A simulator that runs N hands per strategy and reports the metrics above
5. `ApiShoe` and a play-mode UI using the API's card images
6. Counting strategies and betting systems
7. Charts that compare strategies side by side
