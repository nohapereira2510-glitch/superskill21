# Counting spec: Hi-Lo (draft 1)

Rules assumed: 6 decks · S17 · 3:2 · DAS · late surrender · peek · 75% penetration (see `rules.md`).
The indices in `deviations.json` are the Hi-Lo multi-deck **S17** values.

## 1. Tags
| Cards | Tag |
|---|---|
| 2, 3, 4, 5, 6 | +1 |
| 7, 8, 9 | 0 |
| 10, J, Q, K, A | −1 |

A full shoe sums to 0, so the system is balanced.

## 2. Running count (RC)
- Start at 0 after every shuffle.
- Add the tag of every card **as it becomes visible**: all player cards, the dealer up card, every dealer draw, and the **hole card when it is revealed**.
  The hole card is revealed even when every player hand has busted or surrendered (EC-07), so it is always counted before the round ends.
- The face-down hole card is **not** counted during the player's decisions.
- Counting is an observer of `cardDealt` and `holeCardRevealed` events. It never changes the game.
- The RC resets only at a shuffle between rounds. The single exception is a mid-round discard reshuffle (EC-37).

## 3. Decks remaining and true count (TC)
- `decksRemaining = cardsRemainingInShoe / 52`. The face-down hole card counts as still in the shoe (unseen).
- Config `decksEstimate`: `"exact"` (sim default) or `"halfDeck"` (round to the nearest 0.5 deck, ties go up, the way a human would estimate). Minimum 0.5 in both modes.
- `rawTC = RC / decksRemaining`.
- `TC = trunc(rawTC)`, which rounds **toward zero** (+2.9 → +2, −1.7 → −1). This TC is used for both index plays and bet sizing.
- **OPEN QUESTION:** many sources (for example Schlesinger's *Blackjack Attack*) generate indices with **floored** TCs (−1.7 → −2). Truncation follows the team skill. Priya could compare the two by simulation. Make it a config value `tcRounding: "trunc" | "floor"`, default `"trunc"`.

Worked examples (6 decks):
| Cards dealt | Remaining | RC | rawTC | TC |
|---|---|---|---|---|
| 104 | 208 (4.0 decks) | +9 | +2.25 | +2 |
| 130 | 182 (3.5 decks) | −5 | −1.43 | −1 |
| 260 | 52 (1.0 deck) | +5 | +5.0 | +5 |

## 4. Default bet spread (1–8 units)
Read the TC **before the deal**, using the cards seen so far.
| TC | ≤ +1 | +2 | +3 | +4 | ≥ +5 |
|---|---|---|---|---|---|
| Units | 1 | 2 | 4 | 6 | 8 |

Configurable as an ordered list of `{ minTC, units }`. Default:
`[{minTC:-Infinity,units:1},{minTC:2,units:2},{minTC:3,units:4},{minTC:4,units:6},{minTC:5,units:8}]`.
Bets are clamped to `[tableMin, min(tableMax, bankroll)]`. Wonging (sitting out at negative counts) is **off** by default.
Rule of thumb: each +1 TC is worth about +0.5% to the player, so this game breaks even around TC +1. That's how a spread creates a small edge. Priya owns the measured figures.

## 5. Index plays (`deviations.json`)
Each entry is `{ id, hand, dealer, play, index, dir, kind }`.
- **Condition:** the play applies when `TC <dir> index` is true (`dir` is `">="` or `"<"`). Otherwise use basic strategy.
- The five negative-count plays (I18-14 to I18-18) are stored as "hit when TC < index", since basic strategy already stands there.
  Example: 13 vs 2 hits only when TC < −1.
- `play` codes: `S` stand · `H` hit · `D` double (else hit) · `P` split · `R` surrender · `I` take insurance.
- `hand`: hard total for `kind:"hard"` and `"surrender"`, the pair key for `"pair"` (`"TT"` = any two 10-values), `"any"` for insurance.
- `kind:"hard"` applies to hard totals with any number of cards, including an unsplit pair evaluated as its hard total (5,5 = hard 10, so I18-06 applies). It never applies to soft hands.

**Precedence for one decision** (only when the strategy is "basic + deviations"):
1. **Insurance / even money** (at the offer): take it iff TC ≥ +3 (I18-01). Otherwise decline. Basic strategy never takes insurance.
2. **Surrender** (only if surrender is legal right now): if a `surrender` entry matches (hand, dealer), surrender **iff** its condition holds. The entry overrides basic in both directions: 15 vs 10 at TC −1 hits, even though basic says `Rh`.
   With no matching entry, use the basic-strategy `R*` code.
3. **Split** (pair, split legal): a matching `pair` entry whose condition holds → split. Otherwise use the pairs table (rules.md §5, step 1).
4. **Hit / stand / double:** a matching `hard` entry whose condition holds → its play (with the `D` → H fallback). Otherwise use the table plus fallbacks.

Interactions to test:
- 16 vs 10 (two cards, surrender on): basic `Rh` → surrender at any count. I18-02 (stand at TC ≥ 0) applies only when surrender isn't legal (3+ cards, after a split, or `surrender:"none"`).
- 15 vs 10 (two cards, surrender on): TC ≥ 0 → surrender. TC < 0 → hit. With 3+ cards: TC ≥ +4 → stand, else hit.
- 16 vs 9 (two cards, surrender on): basic `Rh` → surrender. When surrender isn't legal: TC ≥ +5 → stand, else hit.
- 11 vs A under H17: basic is already `D`, so I18-09 changes nothing.

**OPEN QUESTION (H17 indices):** under H17 a few indices shift (commonly cited: 10 vs A → +3, 15 vs A surrender → about −1, 12 vs 2 etc. unchanged). The draft uses the S17 indices for both rule sets. Verify against Schlesinger, *Blackjack Attack* (3rd ed.), H17 tables, before a `deviations-h17.json` is added.
**OPEN QUESTION (16 vs 10 surrender index):** some sources give a count below which 16 vs 10 should *not* be surrendered in LS games. The draft surrenders it at every count (basic). Verify in *Blackjack Attack*.

## 6. KO (optional, not in the draft UI)
Tags: 2–7 = +1 · 8–9 = 0 · 10–A = −1. Initial RC = 4 − 4 × decks (6 decks: −20). No TC conversion. Key count ≈ +4 relative to the pivot for multi-deck: **OPEN QUESTION**, verify with Vancura/Fuchs, *Knock-Out Blackjack*, before implementing.
