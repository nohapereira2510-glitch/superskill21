# Rules spec (draft 1)

Owner: Lou. Consumers: Kai (engine), Quinn (tests), Juno/Iris (which options the UI shows).

**Default rule set:** 6 decks · dealer stands on soft 17 (S17) · blackjack pays 3:2 · double any two cards ·
double after split (DAS) · split to 4 hands · no re-split aces · no hitting split aces · late surrender ·
dealer peeks · insurance offered · 75% penetration.
No user house rules were found in `knowledge/shared/` or `knowledge/lou-blackjack-expert/`, so these defaults stand.
This draft has no European no-hole-card option.

## 1. RuleSet

| Field | Type / allowed values | Default | Meaning |
|---|---|---|---|
| `decks` | integer 1..8 | `6` | Decks in the shoe (52 × decks cards). |
| `dealerHitsSoft17` | boolean | `false` | `false` = S17, `true` = H17. |
| `blackjackPays` | `1.5` \| `1.2` | `1.5` | Net multiplier on the stake for a winning natural (3:2 or 6:5). |
| `doubleOn` | `"any2"` \| `"9-11"` \| `"10-11"` | `"any2"` | Two-card hard/soft totals that may double. `"9-11"` and `"10-11"` refer to the **hard** total, so soft hands can't double. |
| `doubleAfterSplit` | boolean | `true` | Whether a split hand may double on its first two cards. |
| `maxSplitHands` | integer 1..4 | `4` | Total hands a single original hand can become (1 = no splitting). |
| `resplitAces` | boolean | `false` | Whether a split ace that receives another ace may be split again. |
| `hitSplitAces` | boolean | `false` | Whether a split ace hand may take more than one card. |
| `surrender` | `"none"` \| `"late"` | `"late"` | Late surrender: first two cards of an unsplit hand, after the peek. |
| `dealerPeeks` | `true` (fixed in this draft) | `true` | The dealer checks for blackjack on an A or 10-value up card before the player acts. |
| `insurance` | boolean | `true` | Insurance (and even money) offered on a dealer ace. |
| `penetration` | number 0.5..0.9 | `0.75` | Fraction of the shoe dealt before the cut card. |
| `tableMin` | number > 0 | `1` | Minimum bet. 1 unit = `tableMin` unless stated otherwise. |
| `tableMax` | number ≥ tableMin | `100` | Maximum bet per original hand. |

Ruleset ID convention: `<decks>d-<s17|h17>-<das|nodas>-<ls|nr>`, for example `6d-s17-das-ls`.

### Options the draft UI exposes
| UI control | RuleSet field | Values |
|---|---|---|
| Decks | `decks` | 1, 2, 3, 4, 5, 6, 7, 8 |
| Soft 17 | `dealerHitsSoft17` | Stands (S17) / Hits (H17) |
| Blackjack pays | `blackjackPays` | 3:2 (1.5) / 6:5 (1.2) |
| Surrender | `surrender` | On (`"late"`) / Off (`"none"`) |
| Double after split | `doubleAfterSplit` | On / Off |

Every other field is fixed at its default in the draft UI. They stay configurable in the engine and in sim mode.

## 2. Round order

0. **Shuffle check (between rounds only).** `cutIndex = round(penetration × 52 × decks)` (6 decks: 234).
   If `cardsDealtSinceShuffle ≥ cutIndex`, shuffle all cards, reset the running count to 0, and set `cardsDealtSinceShuffle = 0`.
   **ASSUMPTION:** no burn card.
1. **Bet.** The player places a stake with `tableMin ≤ stake ≤ min(tableMax, bankroll)`.
2. **Deal**, in this order: player card 1, dealer up card, player card 2, dealer hole card (face down).
   The hole card is **not** visible to counting until it is revealed.
3. **Insurance.** If the up card is an A and `insurance` is on, offer insurance (exactly half the stake; no partial amounts in this draft).
   A player with a natural is offered **even money** instead (see edge cases EC-10 and EC-11).
4. **Peek.** If the up card is an A or a 10-value, the dealer checks the hole card.
   - Dealer natural: reveal the hole card, settle insurance (pays 2:1), and settle the main hand (player natural = push, anything else loses the original stake). The round ends.
   - No dealer natural: insurance bets are lost. Play continues.
5. **Player natural** (dealer has no natural): pays `blackjackPays × stake` immediately. That hand is finished.
6. **Player acts** on each hand from left to right. For legal actions, see section 3.
   - A hand ends on stand, bust, double (after its one card), surrender, or reaching 21 (the engine auto-stands on 21).
   - **Split dealing order:** the first split hand gets its second card and is played to completion before the next hand gets its second card.
     A re-split inserts the new hand *immediately to the right* of the current one.
     Example: 8,8 → [8,?][8,?]. Hand 1 draws an 8 → re-split → [8,?][8,?][8,?], and the newly inserted hand is hand 2.
   - **Split aces:** each ace gets exactly one card, dealt hand 1 first, then hand 2. Neither hand acts afterwards (unless `hitSplitAces`).
7. **Dealer plays.** Reveal the hole card (counting sees it now). If at least one player hand is *live* (not busted, not surrendered, not already settled as a natural),
   the dealer draws until reaching hard 17+, or soft 18+ under H17, or soft 17+ under S17. Otherwise the dealer does not draw.
8. **Settle** each hand (section 4).
9. **Discard** all cards. Go to step 0.

**Mid-round shoe exhaustion:** if the shoe runs out mid-round, shuffle the discard pile only (cards on the table stay out) and keep dealing. See EC-37 for the count.

## 3. Legal actions

| Action | Legal when |
|---|---|
| Hit | Hand total < 21 and the hand isn't a split-ace hand (unless `hitSplitAces`), not doubled, not surrendered. |
| Stand | Any live hand. |
| Double | Exactly 2 cards · allowed by `doubleOn` · if it's a split hand, `doubleAfterSplit` must be on · not split aces · bankroll covers another full stake. Stake doubles, exactly one card is drawn, then the hand ends. No doubling for less. |
| Split | Exactly 2 cards of equal **value** (any two 10-values count, e.g. K,Q) · current hand count < `maxSplitHands` · for aces, only the original pair unless `resplitAces` · bankroll covers another full stake. |
| Surrender | `surrender = "late"` · exactly 2 cards · original (unsplit) hand · no other action taken yet · after the peek. Returns half the stake. |
| Insurance | Up card A · `insurance` on · offered before the peek · costs exactly half the stake. |

## 4. Settlement (net result, in multiples of the hand's stake *s*)

| Outcome | Net |
|---|---|
| Player natural, dealer no natural | +`blackjackPays` × s (3:2 → +1.5s, 6:5 → +1.2s) |
| Player natural vs dealer natural | 0 (push) |
| Dealer natural, player no natural | −s (the original stake only) |
| Player busts | −s (or −2s if doubled), even if the dealer later busts |
| Surrender | −0.5s |
| Dealer busts, player live | +s (+2s if doubled) |
| Higher total wins / lower loses | ±s (±2s if doubled) |
| Equal totals | 0 |
| Insurance (stake s/2) | +s if the dealer has a natural, −s/2 otherwise |

A 21 made after a split, or with 3+ cards, is not a natural. It pays 1:1, and it beats a dealer 21 only if the dealer's 21 isn't a natural (with a peek, the dealer never has a natural at this point).
Keep all money as decimals or integer cents. Never round halves away.

## 5. Strategy lookup (how Kai uses the JSON tables)

Files: `basic-strategy/6d-s17-das-ls.json` (S17) and `basic-strategy/6d-h17-das-ls.json` (H17).
Choose the file from `dealerHitsSoft17`. Arrays are indexed by dealer up card: `["2","3","4","5","6","7","8","9","10","A"]`. Every 10-value up card is `"10"`.

**Codes:** `H` hit · `S` stand · `D` double, else hit · `Ds` double, else stand · `P` split · `Rh` surrender, else hit · `Rs` surrender, else stand · `Rp` surrender, else split.

**Keys:**
- `hard`: `"4"`..`"21"`, the hard total.
- `soft`: `"A" + (softTotal − 11)`, so soft 13 = `"A2"`, ..., soft 20 = `"A9"`, soft 21 = `"A10"` (always S). This applies to any number of cards (A,2,4 = soft 17 = `"A6"`).
  Soft 12 (A,A when splitting isn't legal) isn't in the table: **always hit**.
- `pairs`: `"22"`..`"99"`, `"TT"` (any two 10-values), `"AA"`.

**Order:**
1. If the hand is a 2-card pair and **splitting is legal**: read `pairs`. If the code is `P` → split. If it's `Rp` → surrender if legal, else split. Any other code → continue to step 2.
   (Every non-`P` cell in `pairs` equals the matching hard-table cell, so step 2 gives the same answer; the duplication is intentional.)
2. If the hand is soft → `soft[key]`, else → `hard[total]`.
3. Apply fallbacks for illegal actions: `D` → H · `Ds` → S · `Rh` → H · `Rs` → S · `Rp` → P (or, if splitting isn't legal either, the hard-table play for 16, which is the only pair with `Rp`).

**Rule variations as transforms** (no separate files in this draft):
- `surrender = "none"`: `Rh` → H, `Rs` → S, `Rp` → P.
- `doubleAfterSplit = false`, applied to `pairs` only: `22` and `33` = P vs 4–7, H otherwise · `44` = H everywhere (row becomes hard 8: all H) · `66` = P vs 3–6, H otherwise · everything else unchanged.
- `blackjackPays = 1.2`: no change to the tables.
- `decks` 1–2: **OPEN QUESTION.** Single and double deck basic strategy differs (for example 11 vs A doubles, 3,3 and 6,6 change). The draft uses the 4–8 deck tables for every deck count, so it's slightly wrong for 1–2 decks. Lou will provide `1d-*` and `2d-*` tables later (verify against Wizard of Odds strategy engine or Griffin/Schlesinger).
- `doubleOn = "9-11"` / `"10-11"`: no table change. The fallbacks handle it.

Counting deviations (`deviations.json`) override this lookup. Their precedence is in `counting.md`.

## 6. Reference house edge
For the default rules, the house edge is about 0.4% (approximate). **OPEN QUESTION for Priya:** confirm the exact figure from known-house-edge-benchmarks and by simulation.
Approximate rule effects: H17 +0.2% · 6:5 +1.4% · no DAS +0.14% · double 10–11 only +0.18% · late surrender −0.08% (positive is worse for the player).
