# Deck of Cards API: Research Notes

Researched 2026-12-01 from the official docs (https://deckofcardsapi.com/) and the
open-source server code (https://github.com/crobertsbmw/deckofcards, files
`deck/views.py`, `deck/urls.py`, `deck/models.py`). Where the code differs from
the docs or adds details the docs leave out, the code is treated as the source
of truth and marked **(from source)**.

## At a glance

| Item | Detail |
|---|---|
| Base URL | `https://deckofcardsapi.com/api/` |
| Auth | None. No API key and no sign-up. |
| Cost | Free |
| Format | JSON over HTTPS. GET or POST both work for every endpoint. |
| CORS | Every response sends `Access-Control-Allow-Origin: *`, so it can be called straight from browser JavaScript **(from source)**. |
| Rate limit | None is published. Use it fairly: reuse one `deck_id` and don't call it in tight loops. |
| Deck lifetime | A deck is deleted after **2 weeks** with no activity. |
| Max decks per shoe | 20 (`deck_count` 1–20). More or fewer returns `success: false` **(from source)**. |
| Self-hosting | It's a small Django app (MIT-style open source), so you can run your own copy if you need guaranteed uptime or heavy use. |

## Card codes

Every card is a 2-character, case-insensitive code: **value + suit**.

- **Values:** `A`, `2`–`9`, `0` (this means **ten**, not zero), `J`, `Q`, `K`
- **Suits:** `S` Spades, `D` Diamonds, `C` Clubs, `H` Hearts
- **Jokers:** `X1` (black) and `X2` (red), only when `jokers_enabled=true`

The order of a new, unshuffled deck is: Spades A→K, then Diamonds, then Clubs, then Hearts.

### Card object

```json
{
  "code": "0H",
  "image": "https://deckofcardsapi.com/static/img/0H.png",
  "images": {
    "svg": "https://deckofcardsapi.com/static/img/0H.svg",
    "png": "https://deckofcardsapi.com/static/img/0H.png"
  },
  "value": "10",
  "suit": "HEARTS"
}
```

The `value` strings are `"ACE"`, `"2"`…`"10"`, `"JACK"`, `"QUEEN"`, `"KING"` (and
`"JOKER"`). Ten's code is `0` but its `value` is `"10"`. **(from source)**

The Ace of Diamonds image is a special case: `aceDiamonds.png` / `.svg`, not `AD.png`. **(from source)**

Card back image: `https://deckofcardsapi.com/static/img/back.png`

## Endpoints

All paths are relative to `https://deckofcardsapi.com/api/`. Trailing slashes matter.

### Create a deck

| Call | What it does |
|---|---|
| `deck/new/` | New deck in order, **not** shuffled. |
| `deck/new/shuffle/?deck_count=6` | New shuffled shoe. `deck_count` defaults to 1. |
| `deck/new/shuffle/?cards=AS,2S,KS,...` | Partial deck with only the listed cards. |
| `deck/new/?jokers_enabled=true` | Adds the two jokers. |

Response:

```json
{ "success": true, "deck_id": "3p40paa87x90", "shuffled": true, "remaining": 312 }
```

`deck_id` is a random 12-character string. Save it, because every later call needs it.

### Draw cards

| Call | What it does |
|---|---|
| `deck/<deck_id>/draw/?count=2` | Draw from the top of the deck. `count` defaults to 1. |
| `deck/new/draw/?count=2` | Create a shuffled deck and draw in one request. Accepts `deck_count`. |

```json
{
  "success": true,
  "deck_id": "kxozasf3edqu",
  "cards": [ { "code": "6H", ... }, { "code": "5S", ... } ],
  "remaining": 50
}
```

**Overdraw behavior (from source):** if `count` is more than `remaining`, the
response has `success: false` and `error: "Not enough cards remaining to draw N additional"`,
but it still **returns whatever cards were left and empties the deck**. Check
`remaining` before you draw so you aren't caught by this.

### Reshuffle

| Call | What it does |
|---|---|
| `deck/<deck_id>/shuffle/` | Puts **all** cards back (drawn cards and piles too), clears every pile, and reshuffles. Keeps the original `deck_count` and partial-deck card list. |
| `deck/<deck_id>/shuffle/?remaining=true` | Shuffles only the cards still in the deck. Drawn cards and piles stay where they are. |

### Deck info (undocumented, from source)

`deck/<deck_id>/` returns `{ success, deck_id, remaining, shuffled }` without
changing anything. It's useful for checking that a saved deck still exists.

### Return cards to the deck

| Call | What it does |
|---|---|
| `deck/<deck_id>/return/` | Returns every drawn card that isn't in a pile to the bottom of the deck. |
| `deck/<deck_id>/return/?cards=AS,2S` | Returns only those cards, if they were drawn. |
| `deck/<deck_id>/pile/<pile>/return/` | Moves a whole pile back to the deck. |
| `deck/<deck_id>/pile/<pile>/return/?cards=AS` | Moves specific cards from a pile back to the deck. |

Returned cards go on the **bottom** of the deck and are **not** reshuffled. **(from source)**

### Piles

Piles are named groups of drawn cards, such as `player1`, `dealer` or `discard`.
A pile is created the first time you add to it. Pile names must be URL slugs
(letters, digits, `-`, `_`).

| Call | What it does |
|---|---|
| `deck/<deck_id>/pile/<pile>/add/?cards=AS,2S` | Adds drawn cards to a pile. A card is moved out of any other pile it was in. |
| `deck/<deck_id>/pile/<pile>/list/` | Lists the cards in that pile. Other piles show only their counts. |
| `deck/<deck_id>/pile/list/` | Lists the cards in **all** piles. Undocumented, from source. |
| `deck/<deck_id>/pile/<pile>/shuffle/` | Shuffles one pile. |
| `deck/<deck_id>/pile/<pile>/draw/?count=2` | Draws from the top of the pile (the last card added). |
| `deck/<deck_id>/pile/<pile>/draw/?cards=AS` | Draws specific cards from the pile. |
| `deck/<deck_id>/pile/<pile>/draw/bottom/?count=1` | Draws from the bottom of the pile. |
| `deck/<deck_id>/pile/<pile>/draw/random/?count=1` | Draws random cards from the pile. |

Pile responses look like this:

```json
{ "success": true, "deck_id": "...", "remaining": 12,
  "piles": { "discard": { "remaining": 2 } } }
```

## Errors

All errors are JSON with `success: false` and an `error` message. Some come back
with HTTP 404 and some with HTTP 200, so **always check `success`**, not just the status code.

| Situation | HTTP | `error` |
|---|---|---|
| Unknown or expired `deck_id` | 404 | `Deck ID does not exist.` |
| `deck_count` > 20 | 200 | `The max number of Decks is 20.` |
| `deck_count` < 1 | 200 | `The min number of Decks is 1.` |
| Drawing more cards than remain | 200 | `Not enough cards remaining to draw N additional` (partial cards still returned) |
| Pile `add` with no `cards` | 404 | `You must specify cards to add to the pile.` |
| Returning a pile that doesn't exist | 404 | `The pile, X does not exist.` |
| Drawing from a pile more cards than it holds | 404 | `Not enough cards remaining to draw N additional` |
| Drawing specific cards a pile doesn't hold | 404 | `The pile, X does not contain the requested cards.` |
| `list`, `shuffle` or `draw` on a pile that doesn't exist | 500 | (server error, not JSON). Create the pile first. **(from source)** |

## Gotchas that matter for blackjack

1. **Piles don't work with multi-deck shoes.** The docs only say "this will not
   work with multiple decks." The source code shows why: when you add a card to a
   pile, the server skips any card code that is still in the deck. In a 6-deck shoe
   there are six `KH` cards, so after you draw one, five are still in the deck and
   the add is **silently ignored**. The pile stays empty and you still get
   `success: true`. Returning cards has the same problem.
   **For a 6-deck blackjack shoe, track hands in your own code, not with piles.**
2. **There's no cut card or penetration setting.** The API never reshuffles on
   its own. Your code has to decide when to reshuffle, for example when
   `remaining` drops below 25% of the shoe.
3. **Card values must be converted.** `"JACK"`, `"QUEEN"`, `"KING"` and `"10"` count 10.
   `"ACE"` counts 1 or 11. The rest are `parseInt(value)`.
4. **Every action is a network call** (about 100–300 ms each). That's fine for a
   playable game, but far too slow for simulating thousands of hands. See
   [blackjack-plan.md](blackjack-plan.md).
5. **Decks expire** after 2 weeks of inactivity. Handle a 404 by creating a new deck.
6. **The shuffle is Python's `random.shuffle`** (Mersenne Twister). That's fine for
   games and strategy testing. It is not cryptographically secure.

## Quick examples

Browser address bar (try these first):

```
https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=6
https://deckofcardsapi.com/api/deck/<deck_id>/draw/?count=4
```

JavaScript (works in the browser thanks to CORS):

```js
const BASE = "https://deckofcardsapi.com/api/deck";

async function newShoe(decks = 6) {
  const r = await fetch(`${BASE}/new/shuffle/?deck_count=${decks}`).then(r => r.json());
  if (!r.success) throw new Error(r.error);
  return r.deck_id;
}

async function draw(deckId, count = 1) {
  const r = await fetch(`${BASE}/${deckId}/draw/?count=${count}`).then(r => r.json());
  if (!r.success) throw new Error(r.error);
  return r; // { cards: [...], remaining }
}

function cardPoints(card) {
  if (card.value === "ACE") return 11; // reduce to 1 in the hand total if it busts
  if (["KING", "QUEEN", "JACK"].includes(card.value)) return 10;
  return parseInt(card.value, 10);
}
```

Python:

```python
import requests

BASE = "https://deckofcardsapi.com/api/deck"

def new_shoe(decks=6):
    r = requests.get(f"{BASE}/new/shuffle/", params={"deck_count": decks}).json()
    if not r["success"]:
        raise RuntimeError(r["error"])
    return r["deck_id"]

def draw(deck_id, count=1):
    r = requests.get(f"{BASE}/{deck_id}/draw/", params={"count": count}).json()
    if not r["success"]:
        raise RuntimeError(r["error"])
    return r["cards"], r["remaining"]
```

## Sources

- Official docs: https://deckofcardsapi.com/
- Server source: https://github.com/crobertsbmw/deckofcards
  (`deck/views.py`, `deck/urls.py`, `deck/models.py` on `master`)
