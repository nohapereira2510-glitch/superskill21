# Edge-case rulings (draft 1)

Rules assumed unless a ruling says otherwise: 6 decks · S17 · 3:2 · DAS · split to 4 · no re-split aces · no hitting split aces · late surrender · peek · insurance · 75% penetration.
Stake = **1 unit** unless stated. "Net" is the player's result for the round in units, including insurance.
Notation: `T` = any 10-value (10, J, Q, K). Dealer cards are listed as up, hole, then draws.
Each ruling should become at least one test (Quinn). Strategy plays use basic strategy unless the ruling says otherwise.

## Hand values
| # | Ruling | Example | Expected |
|---|---|---|---|
| EC-01 | An Ace counts 11 unless that busts; a hand is soft while an Ace counts 11. | A,A · A,A,9 · A,A,A,A,7 · A,6,T | soft 12 · soft 21 · soft 21 · **hard** 17 |
| EC-02 | A soft hand becomes hard when a draw would bust it. | Dealer A,5 (soft 16) draws T | Hard 16, so the dealer must hit again |
| EC-03 | Soft 17 has many forms. | A,6 · A,2,4 · A,A,5 · A,3,3 | All soft 17: S17 stands, H17 hits |

## Naturals
| # | Ruling | Example | Expected net |
|---|---|---|---|
| EC-04 | A natural is A + T as the first two cards of an unsplit hand and pays 3:2. | P: A,K · D: 9,T (19) | +1.5 |
| EC-05 | A 21 made with 3+ cards is not a natural. | P: A,5,5 · D: T,9 (19) | +1 |
| EC-06 | A split ace that draws a T makes 21, not a natural (pays 1:1). | P: A,A vs D 6 → split → [A,K], [A,7] · D: 6,T,T (bust) | +1 +1 = +2 |
| EC-07 | A natural vs a dealer natural pushes. | P: A,Q · D: A up, K hole (peek finds it) · insurance declined | 0 |
| EC-08 | A natural beats a dealer 21 made with 3+ cards. | P: A,J · D: 6,5 then T (21) | +1.5 (the natural is paid right away, before the dealer plays) |
| EC-09 | 6:5 natural pays 1.2 × stake. | `blackjackPays 1.2`, stake 5, P: A,K vs D 9,8 | +6 |

## Peek and insurance
| # | Ruling | Example | Expected net |
|---|---|---|---|
| EC-10 | The peek happens before the player acts. A dealer natural takes only the original stake: no doubles, splits or surrender have happened yet. | P: 6,5 (11) · D: T up, A hole | −1 (the player never gets to double) |
| EC-11 | Insurance is offered only on a dealer A, costs exactly half the stake, pays 2:1, and is settled at the peek. | P: T,9 · D: A up, K hole · insurance 0.5 | −1 (main) +1 (insurance) = 0 |
| EC-12 | Insurance loses when the dealer has no natural, and play continues. | P: T,T · D: A up, 8 hole (19) · insurance 0.5 | +1 −0.5 = +0.5 |
| EC-13 | Even money = insurance on a natural, paid +1 immediately whatever the hole card. | P: A,K · D: A up · takes even money | +1 (hole T or not) |
| EC-14 | Declining even money. | P: A,K · D: A up · declined. (a) hole Q (b) hole 7 | (a) 0 (b) +1.5 |
| EC-15 | No insurance on a T up card, but the peek still happens. | D: K up | No insurance prompt; the peek proceeds |
| EC-16 | No dealer natural is possible with a 2–9 up card, so there's no peek. | D: 9 up, A hole | Dealer total soft 20; normal play |
| EC-17 | Surrender comes after the peek. With a dealer natural, surrender isn't available. | P: T,6 · D: A up, T hole | −1 (not −0.5) |

## Player bust and dealer draw
| # | Ruling | Example | Expected net |
|---|---|---|---|
| EC-18 | A player bust loses even if the dealer busts later. | P: 8,8 vs D 7 → split → hand 1 [8,5] (13) hits, draws T (23, bust) · hand 2 [8,T] (18) stands · D: 7,5, draws T (22) | Hand 1 −1, hand 2 +1 → net 0 (hand 1 still loses) |
| EC-19 | If every player hand is busted/surrendered/settled, the dealer reveals the hole card but doesn't draw. The hole card is still counted. | P: T,2 vs D 2 → hit, draws K (22) · D: 2 up, 5 hole | −1. The dealer stays at 7 and draws nothing. RC change for the round = −1 (T) +1 (2) +1 (D 2) −1 (K) +1 (hole 5) = **+1** |
| EC-20 | Natural settled + no other live hand → the dealer doesn't draw. | P: A,K · D: 5 up, T hole | +1.5. The dealer reveals T and stands at 15 without drawing |
| EC-21 | S17: dealer soft 17 stands. | P: T,7 vs D 6 → stand · D: 6 up, A hole (soft 17) | 0 (push) |
| EC-22 | H17: dealer soft 17 hits. | `dealerHitsSoft17 true` · P: T,7 vs D 6 → stand · D: 6 up, A hole, draws 4 (21) | −1 |
| EC-23 | Multi-card soft 17 under H17 also hits. Hard 17 always stands. | H17 · D: 5 up, A hole, draws A (soft 17), draws T → hard 17 | The dealer hits soft 17, then stands on hard 17 |

## Doubling
| # | Ruling | Example | Expected net |
|---|---|---|---|
| EC-24 | A double gets exactly one card, then the hand ends. | P: 6,5 vs D 6 → double, draws 2 (13) · D: 6,T,8 (bust) | +2 |
| EC-25 | Losing a double loses twice the stake. | P: 6,5 vs D 6 → double, draws 2 (13) · D: 6,T,4 (20) | −2 |
| EC-26 | A soft double can become hard. | P: A,7 vs D 4 → `Ds` → double, draws T = hard 18 · D: 4,T,5 (19) | −2 |
| EC-27 | `D` falls back to H when doubling isn't allowed (3+ cards, `doubleOn`, or bankroll). | P: 2,3,6 (11) vs D 6 | Hit (not double) |
| EC-28 | `Ds` falls back to S. | P: A,3,4 (soft 18) vs D 3 | Stand |
| EC-29 | `doubleOn "10-11"`: hard 9 can't double. | P: 5,4 vs D 4 (table `D`) | Hit |
| EC-30 | Not enough bankroll to double → fall back. | 0.5 units left in the bankroll after placing a 1-unit stake · P: 6,5 vs D 6 | Hit |

## Splitting
| # | Ruling | Example | Expected net |
|---|---|---|---|
| EC-31 | Split aces get one card each and can't be hit. An ace dealt to a split ace can't be re-split (`resplitAces false`). | P: A,A vs D 7 → split → [A,A] (soft 12, stands), [A,9] (soft 20) · D: 7,T (17) | −1 +1 = 0 |
| EC-32 | Re-split up to 4 hands total. A 4th pair then plays as its hard total. | P: 8,8 vs D 6 → split → hand 1 draws 8 → re-split → a hand draws 8 → re-split (4 hands) → the next 8,8 can't split: hard 16 vs 6 → stand | 4 hands, each with a stake of 1 |
| EC-33 | Any two 10-values are a pair (`TT`). Basic strategy stands. Deviation I18-05 splits vs 6 at TC ≥ +4. | P: K,Q vs D 6 at TC +4 · `TT` row → S, but deviation → P | Split |
| EC-34 | DAS lets a split hand double. Without DAS it hits. | P: 8,8 vs D 6 → split → [8,3] (11). (a) DAS on (b) `doubleAfterSplit false` | (a) double (b) hit |
| EC-35 | No surrender after a split, so `Rh` → H. | P: 8,8 vs D T → split → [8,7] (15 vs T) | Hit (not surrender) |
| EC-36 | Split dealing order: finish hand 1 before hand 2 gets its second card. | Shoe after the deal: 3, T, 9, … P: 8,8 vs D 6 → split | Hand 1 gets 3 (11) → doubles, gets T (21); then hand 2 gets 9 (17) → stands |

## Surrender
| # | Ruling | Example | Expected net |
|---|---|---|---|
| EC-38 | Late surrender returns half the stake. | P: T,6 vs D T (no natural) → `Rh` | −0.5 |
| EC-39 | Surrender only on the first two cards. | P: T,2,4 (16) vs D T | Hit (`Rh` → H). With deviations on and TC ≥ 0, stand (I18-02) |
| EC-40 | `Rs` (H17, 17 vs A): surrender on two cards, else stand. | H17 · (a) P: T,7 vs D A (no natural) (b) P: T,3,4 vs D A | (a) −0.5 (b) stand |
| EC-41 | `Rp` (H17, 8,8 vs A): surrender if legal, else split. | H17 · P: 8,8 vs D A, no natural. (a) surrender on (b) `surrender "none"` | (a) −0.5 (b) split |
| EC-42 | Surrender off: `Rh` → H. | `surrender "none"` · P: T,6 vs D T | Hit |

## Money, shoe and count
| # | Ruling | Example | Expected |
|---|---|---|---|
| EC-43 | Fractional payouts are kept exactly. | 3:2 on 1 → +1.5 · 6:5 on 5 → +6 · surrender on 1 → −0.5 · insurance on 1 → 0.5 at risk | No rounding |
| EC-44 | Reshuffle only between rounds, once `cardsDealtSinceShuffle ≥ cutIndex`. | 6 decks, 75% → cutIndex 234. Round starts at 230 dealt and ends at 240 dealt | The round finishes normally. Shuffle before the next round. RC resets to 0 at that shuffle |
| EC-37 | If the shoe empties mid-round, shuffle only the discards. Cards on the table stay out. The RC becomes the sum of the tags of the cards currently on the table (they are "seen" relative to the new shoe). | Shoe empties while the table shows P: T,5 and D: 6 up. The dealer's hole card was dealt before, still face down | New RC = −1 +1 +1 = +1. The hole card is tagged when revealed. **OPEN QUESTION:** confirm this convention with Priya; it only happens at extreme penetration |
| EC-45 | The hole card isn't counted until it's revealed. | RC +3 before the deal · P: 5,6 · D: T up, 4 hole (face down) · decision TC uses RC +3 +1 +1 −1 = +4 | The decision uses RC +4. After the reveal RC = +5 |
| EC-46 | The insurance decision uses the TC at the offer (hole card unseen). | RC +10, 3.0 decks remaining at the offer → TC +3 | Take insurance (I18-01) when deviations are on |

Note: IDs are stable labels, not an ordering (EC-37 lives in the shoe section on purpose).
