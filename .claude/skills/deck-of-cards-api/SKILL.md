---
name: deck-of-cards-api
description: "Deck of Cards API endpoints, card codes, limits, error handling and pitfalls (piles fail on multi-deck shoes, overdraw behavior). Use when designing or implementing anything that draws cards from the API."
user-invocable: false
---

# Deck of Cards API (summary; the full reference is in docs/deck-of-cards-api.md)

Base: `https://deckofcardsapi.com/api/deck/`. No key needed, free, CORS `*` (callable from the browser). GET or POST.
- New shoe: `new/shuffle/?deck_count=6` → `{success, deck_id, shuffled, remaining}`. `deck_count` is 1–20.
- Draw: `<deck_id>/draw/?count=N` → `{success, cards[], remaining}`. Batch the opening deal (count=4).
- Reshuffle everything: `<deck_id>/shuffle/`. Only the remaining cards: `<deck_id>/shuffle/?remaining=true`.
- Info (undocumented): `<deck_id>/` returns remaining and shuffled without changing anything.
- Card: `{code:"0H", value:"10", suit:"HEARTS", image, images:{svg,png}}`. Code `0` = ten. Values are `ACE`, `2`–`10`, `JACK`, `QUEEN`, `KING`. The Ace of Diamonds image is `aceDiamonds.png`. Back: `/static/img/back.png`.

**Pitfalls (from the server source):**
1. **Never use piles with deck_count > 1.** Adding to a pile silently ignores codes still in the stack, and still returns `success: true`. Track hands in our own state.
2. **Overdraw:** asking for more than `remaining` returns `success:false` *and* still hands out the cards that were left, emptying the deck. Check `remaining` first.
3. **Always check `success`.** Some errors return HTTP 200. An unknown or expired deck returns 404 "Deck ID does not exist." Decks expire after 2 weeks idle, so create a new one on a 404.
4. There's no automatic reshuffle or cut card. `LocalShoe` and `ApiShoe` both implement `needsShuffle()` from the penetration setting.
5. Each call is a network round trip of ~100–300ms. **Never use the API in the simulator.** Fall back to LocalShoe on errors or timeouts (3s).
