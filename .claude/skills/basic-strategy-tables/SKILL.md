---
name: basic-strategy-tables
description: "Basic strategy tables (hard, soft, pairs) for 4 to 8 deck games, S17 and H17, encoded as data, with the JSON format. Use when specifying, implementing or checking basic strategy."
user-invocable: false
---

# Basic strategy tables

Ruleset: **4–8 decks, dealer stands on soft 17 (S17), double after split allowed, late surrender, peek.**
Columns are the dealer's up card: 2 3 4 5 6 7 8 9 10 A.

Codes: `H` hit · `S` stand · `D` double, else hit · `Ds` double, else stand · `P` split · `Rh` surrender, else hit · `Rs` surrender, else stand · `Rp` surrender, else split.

## Hard totals
| Total | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | A |
|---|---|---|---|---|---|---|---|---|---|---|
| 5–8 | H | H | H | H | H | H | H | H | H | H |
| 9 | H | D | D | D | D | H | H | H | H | H |
| 10 | D | D | D | D | D | D | D | D | H | H |
| 11 | D | D | D | D | D | D | D | D | D | H |
| 12 | H | H | S | S | S | H | H | H | H | H |
| 13 | S | S | S | S | S | H | H | H | H | H |
| 14 | S | S | S | S | S | H | H | H | H | H |
| 15 | S | S | S | S | S | H | H | H | Rh | H |
| 16 | S | S | S | S | S | H | H | Rh | Rh | Rh |
| 17+ | S | S | S | S | S | S | S | S | S | S |

## Soft totals
| Hand | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | A |
|---|---|---|---|---|---|---|---|---|---|---|
| A,2 / A,3 | H | H | H | D | D | H | H | H | H | H |
| A,4 / A,5 | H | H | D | D | D | H | H | H | H | H |
| A,6 | H | D | D | D | D | H | H | H | H | H |
| A,7 | S | Ds | Ds | Ds | Ds | S | S | H | H | H |
| A,8 / A,9 | S | S | S | S | S | S | S | S | S | S |

## Pairs (double after split allowed)
| Pair | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | A |
|---|---|---|---|---|---|---|---|---|---|---|
| 2,2 / 3,3 | P | P | P | P | P | P | H | H | H | H |
| 4,4 | H | H | H | P | P | H | H | H | H | H |
| 5,5 | D | D | D | D | D | D | D | D | H | H |
| 6,6 | P | P | P | P | P | H | H | H | H | H |
| 7,7 | P | P | P | P | P | P | H | H | H | H |
| 8,8 | P | P | P | P | P | P | P | P | P | P |
| 9,9 | P | P | P | P | P | S | P | P | S | S |
| 10,10 | S | S | S | S | S | S | S | S | S | S |
| A,A | P | P | P | P | P | P | P | P | P | P |

## H17 changes (same game, but the dealer hits soft 17)
11 vs A → `D` · A,7 vs 2 → `Ds` · A,8 vs 6 → `Ds` · 15 vs A → `Rh` · 17 vs A → `Rs` · 8,8 vs A → `Rp`.

## Other variations
- No surrender: treat `Rh` as `H`, `Rs` as `S`, `Rp` as `P`.
- No double after split: 2,2 and 3,3 split only vs 4–7 · 4,4 never split (hit) · 6,6 split vs 3–6 · 7,7 unchanged.
- Single and double deck tables differ. Add them only when Lou provides them.

## JSON format (`docs/specs/rules/basic-strategy/<ruleset-id>.json`)
```json
{ "ruleset": "6d-s17-das-ls", "dealer": ["2","3","4","5","6","7","8","9","10","A"],
  "hard": { "12": ["H","H","S","S","S","H","H","H","H","H"] },
  "soft": { "A7": ["S","Ds","Ds","Ds","Ds","S","S","H","H","H"] },
  "pairs": { "99": ["P","P","P","P","P","S","P","P","S","S"] } }
```
Lookup order: pairs (if splitting is legal) → soft → hard. Then fall back when an action isn't allowed (`D` → H, `Ds` → S, `R*` → its fallback).
