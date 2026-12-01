# Metrics spec (SimResult)

Owner: Dr. Priya (math analyst) · Draft 1 · 2026-12-01
Consumers: Kai (simulator stats), Quinn (tests), Juno / Iris / Remy (display; see `presentation-guide.md`).
Field names below are **proposed**. Kai and Atlas own the actual TypeScript type, but the
definitions and formulas here are normative.

---

## 0. Vocabulary (read this first)

| Term | Definition |
|---|---|
| **Round** | One deal: the player places one initial bet `b_i` and receives two cards. Index `i = 1..N`. **N = number of rounds.** The UI calls a round a **"hand"** ("100,000 hands"). |
| **Hand played** | One player hand that is resolved. A round with no split = 1 hand played. A round split into 3 = 3 hands played. `H` = total hands played (`H ≥ N`). |
| **Unit** | The base bet of the strategy (table minimum). Every amount is in units. **No currency, ever.** |
| `b_i` | Initial bet of round i, in units (1 for flat bet; 1–8 for Hi-Lo; varies for betting systems). |
| `w_i` | Total amount wagered in round i = `b_i` + extra for doubles + extra for each split + insurance stake. |
| `x_i` | **Net result of round i** in units (all hands, doubles, splits, surrender and insurance included). Win 1 unit = +1, blackjack 3:2 on 1 unit = +1.5, surrender = −0.5·b. |

All per-round statistics use `x_i`. Hands within the same shoe count as separate rounds (no shoe reset per round).

---

## 1. Streaming accumulators (Welford)

The worker must not store per-round results. Keep these accumulators (all float64):

```
n            // rounds
meanX, M2X   // Welford for x
meanW, M2W   // Welford for w   (total wagered)
meanB, M2B   // Welford for b   (initial bet)
CXW, CXB     // co-moments for ratio standard errors
sumX, sumW, sumB
```

Update per round (Welford + co-moment):

```
n += 1
dX = x - meanX;  meanX += dX / n;  M2X += dX * (x - meanX)
dW = w - meanW;  meanW += dW / n;  M2W += dW * (w - meanW);  CXW += dX * (w - meanW)
dB = b - meanB;  meanB += dB / n;  M2B += dB * (b - meanB);  CXB += dX * (b - meanB)
sumX += x; sumW += w; sumB += b
```

Note: in the co-moment the **x delta uses the old mean** (`dX`) and the **w term uses the new mean**. That is the standard
single-pass covariance update.

Merging two accumulators A and B (for multiple workers, or chunked runs), using Chan et al.:
```
n = nA + nB;  d = meanB_ - meanA_
mean = meanA_ + d * nB / n
M2   = M2A + M2B + d*d * nA*nB / n
C(x,w) = CA + CB + dX*dW * nA*nB / n
```
A merged result must equal a single-pass result to within 1e-9 relative (Quinn: unit test).

Do not use the naive `Σx² − (Σx)²/n`. It loses precision at 10M rounds.

---

## 2. Core EV metrics

| Field | Formula | Display |
|---|---|---|
| `rounds` (N) | count | `100,000 hands` (thousands separator) |
| `handsPlayed` (H) | count incl. split hands | `102,790 hands played (splits count separately)`. Show only in the outcome-rates table |
| `netUnits` | `sumX` | `−350.2 units` (1 decimal) |
| `totalInitialBet` | `sumB` | `units bet` (1 decimal) |
| `totalWagered` | `sumW` | `units wagered` (1 decimal) |
| `evPerHand` | `meanX` (units per round; for flat 1-unit bet = fraction of initial bet) | `−0.35%` of initial bet (2 decimals) **only when the bet is flat**; otherwise `−0.0035 units` → prefer per-100 |
| `evPer100` | `100 · meanX` | `−0.35 units per 100 hands` (2 decimals) |
| `evPerUnitBet` | `sumX / sumB` | `−0.35% per unit bet` (2 decimals). **Headline metric for comparing betting systems and the house-edge benchmark.** |
| `evPerUnitWagered` | `sumX / sumW` | `−0.31% per unit wagered (incl. doubles and splits)` (2 decimals). Secondary. Always label "incl. doubles and splits" |

Why two "per unit" figures: the published house edge is quoted per **initial** bet (`evPerUnitBet`).
Dividing by everything wagered (`evPerUnitWagered`) gives a smaller number (about −0.31% instead of −0.35%), because
doubles and splits add money mostly in good situations. Both are invariant to betting systems. Never mix them in one chart.

For flat 1-unit betting: `evPerHand = evPerUnitBet`, and `evPer100 = 100 × evPerUnitBet`.

### 2.1 Spread and uncertainty

| Field | Formula | Display |
|---|---|---|
| `sdPerHand` | `σ = sqrt(M2X / (n − 1))` (units per round) | `1.141 units` (3 decimals) |
| `sdPer100` | `10 · σ` | `11.41 units per 100 hands` |
| `seEvPerHand` | `σ / sqrt(n)` | `±0.36%` or `±0.0036 units` |
| `seEvPer100` | `100 · σ / sqrt(n)` | `±0.36 units` |
| `ci95EvPer100` | `evPer100 ± 1.96 · seEvPer100` | `95% CI −1.06 to +0.36` |
| `seEvPerUnitBet` | delta method, see below | `±0.36%` |
| `ci95EvPerUnitBet` | `R ± 1.96 · SE_R` | as above |
| `seEvPerUnitWagered` | delta method with w | as above |

**Ratio SE (delta method)**, for `R = sumX / sumB` (replace B with W for per-unit-wagered):
```
VarX = M2X/(n−1);  VarB = M2B/(n−1);  CovXB = CXB/(n−1)
Var(x − R·b) = VarX − 2·R·CovXB + R²·VarB
SE_R = sqrt( Var(x − R·b) / n ) / meanB
```
For flat betting, VarB = CovXB = 0 and this reduces to σ/√n. Required: never report a ratio without its SE.

**Rule:** every EV field ships with its SE and 95% CI in the result object. The UI may not show an EV without one (see presentation guide).

### 2.2 Reference magnitudes (default rules, basic strategy, flat)
σ ≈ 1.14 units per round, so SE ≈ 1.14/√N:

| N (hands) | SE of EV | 95% CI half-width |
|---|---|---|
| 10,000 | 1.14% | ±2.24% |
| **100,000 (default)** | **0.36%** | **±0.71%** |
| 1,000,000 | 0.114% | ±0.22% |
| 2,000,000 | 0.081% | ±0.16% |
| 10,000,000 | 0.036% | ±0.071% |

Consequence: at the default 100k hands **basic strategy's −0.35% is not statistically distinguishable from 0**. The UI must say so (presentation guide §3).
Hi-Lo with a 1–8 spread has σ ≈ 2.3 units per round, so it needs about 270k+ hands before +0.9 units per 100 becomes significant.

Sample size for a target 95% half-width E (as a fraction of the unit): `N = (1.96 · σ / E)²`.
At σ = 1.14: ±0.5% → 20k · ±0.1% → 500k · ±0.05% → 2.0M.

---

## 3. Outcome rates (exact counting definitions)

Two denominators. **Every rate must be labelled with its denominator.**

### 3.1 Per hand played (denominator H, split hands counted separately)
Each hand played gets exactly **one** outcome. The four outcomes are mutually exclusive and sum to 100%:

| Field | Counts a hand when... |
|---|---|
| `winRate` | the hand's net result for that hand > 0 (includes blackjack wins, dealer busts, doubled wins) |
| `lossRate` | net < 0 **excluding surrender** (includes player bust, and losing the original bet to a dealer blackjack) |
| `pushRate` | net = 0 (includes player BJ vs dealer BJ) |
| `surrenderRate` | the hand was late-surrendered (net = −0.5·bet) |

Insurance is **not** part of a hand's outcome. It is a side bet, counted only in `x_i` and in `insuranceTaken / insuranceWon`.

Additional per-hand counters (not exclusive, they are subsets):

| Field | Definition |
|---|---|
| `playerBustRate` | hands whose final total > 21 ÷ H |
| `doubleRate` | hands doubled ÷ H |

Also show `lossInclSurrenderRate = lossRate + surrenderRate`, so the numbers can be compared with the commonly quoted "win/lose/push ≈ 42/49/9".

### 3.2 Per round (denominator N)

| Field | Definition |
|---|---|
| `blackjackRate` | rounds where the **player's initial two cards** are A + ten-value ÷ N. A + ten after a split is **not** a blackjack (it is 21) |
| `dealerBlackjackRate` | rounds where the dealer has a natural ÷ N (counted whether or not the player also has one) |
| `dealerPlayedRate` | rounds where the dealer drew out their hand (at least one live, unbusted, unsurrendered player hand, and no naturals) ÷ N |
| `dealerBustRate` | rounds where the dealer drew out and finished > 21 ÷ **rounds where the dealer drew out** (conditional) |
| `roundWin/Loss/PushRate` | sign of `x_i` (> 0 / < 0 / = 0) ÷ N |
| `splitRate` | rounds with at least one split ÷ N |

**Dealer bust caveat:** the commonly quoted "dealer busts ≈ 28%" is **unconditional** (as if the dealer always completed the hand).
The simulator doesn't draw dealer cards when every player hand is already dead, so `dealerBustRate` (conditional) is about **31%**.
Don't test the conditional field against 28% (see `benchmarks.md` §4).

---

## 4. Bankroll metrics

Inputs: `startingBankroll` B₀ (units). Cumulative bankroll `C_0 = B₀`, `C_i = C_{i−1} + x_i`.

| Field | Formula | Display |
|---|---|---|
| `finalBankroll` | `C_N = B₀ + sumX` | `9,650.0 units` (1 decimal) **plus** the expected value `B₀ + N·EV` and its ±1.96·σ·√N band |
| `maxDrawdown` | `max_i ( max_{j≤i} C_j − C_i )` (peak-to-trough, includes C₀ as a peak) | `412.5 units` |
| `maxDrawdownStart/End` | round indices of that peak and trough | used to shade the chart |
| `minBankroll` | `min_i C_i` | units |
| `maxBet` | `max_i b_i` (largest initial bet placed) | `256 units` (used in the Martingale takeaway) |
| `ruinRound` | first i with `C_i < b_{i+1}` (can't cover the next bet), or null | `Bankroll ran out at hand 31,204` |
| `bankrollCurve` | downsampled `(i, C_i)` points, ≤ 1,000 points, **always including the true min and max of each bucket** (min/max downsampling, so drawdowns aren't hidden) | chart |

Streaming: `peak = max(peak, C)`, `dd = max(dd, peak − C)`. O(1) per round.

**DECISION (bankroll and ruin):** for statistics the run **does not stop at ruin**. The bankroll may go negative ("virtual credit"), so EV
estimates stay unbiased and comparable at a fixed N. `ruinRound` records where a real bankroll would have ended.
(OPEN QUESTION for Morgan/Juno: should the UI offer a "stop at ruin" mode? If yes, EV must then be reported over the rounds actually played, with a note.)

### 4.1 Risk of ruin (shown only as an estimate)
- If EV ≤ 0 (the CI's upper bound ≤ 0, or the point estimate ≤ 0): display **"In the long run: 100%"**. Don't compute the formula.
- If EV > 0: `RoR ≈ exp(−2 · μ · B₀ / σ²)` with μ = `meanX`, σ = `sdPerHand` (units per round). Label it "approximate, assumes a fixed bet spread".
  Example: Hi-Lo 1–8, μ = 0.0087, σ = 2.32 → B₀ = 200 units: about 52%; B₀ = 1,000 units: about 4%.
- Propagate uncertainty: also compute RoR at the CI's lower bound of μ. If that bound ≤ 0, display "can't be estimated at this sample size".
- A single run's `ruinRound` is one outcome, not a probability. Never label it "risk of ruin".

---

## 5. EV by true count (counting strategies only)

- **TC at bet time:** `TC = RC / decksRemaining`, with `decksRemaining = cardsRemainingInShoe / 52` (exact, not rounded to half-decks), measured **before** the round's cards are dealt.
- **Bucket:** `k = floor(TC)`, clamped to `≤ −5` and `≥ +6` (end buckets labelled "−5 or less" and "+6 or more").
  ASSUMPTION: floor. Lou owns the index and ramp rounding convention. If Lou chooses truncation, buckets must use the same rule as the bet ramp, and be labelled that way.
- Per bucket, keep its own accumulators (§1): `n_k, meanX_k, M2X_k, sumX_k, sumB_k`.

| Field | Formula | Display |
|---|---|---|
| `tcFreq[k]` | `n_k / N` | `% of hands` (1 decimal) |
| `evPerUnitBetByTc[k]` | `sumX_k / sumB_k`, SE by delta method within the bucket | `%` with an error bar |
| `evPer100ByTc[k]` | `100 · meanX_k` | units per 100 hands at that count |
| `nByTc[k]` | `n_k` | tooltip |

Display rule: draw an error bar (±1.96 SE) for every bucket. Buckets with `n_k < 10,000` are drawn hollow or hatched, with the label "too few hands".
Expected shape: EV per unit bet is negative at TC ≤ −1, rises roughly +0.5% per true count, and is positive from about TC +1. Scratch reference values are in `benchmarks.md` §5.

---

## 6. Run metadata (always stored with the result)
`seed, engineVersion, rules{decks, s17, bjPayout, das, surrender, peek, penetration, maxSplitHands, rsa, hitSplitAces}, playStrategy, betStrategy{name, params, spread}, rounds, startingBankroll, durationMs, handsPerSecond`.
The same seed + config + engineVersion must reproduce identical `sumX` (Quinn: determinism test).

## 7. Progress and convergence
- The worker posts progress every 50,000 rounds: `{n, evPer100, seEvPer100, evPerUnitBet, seEvPerUnitBet}`.
- The stop rule is fixed-N (default 100,000). Optional later: "until SE of EV per 100 < X units".
- Never stop early because "the result looks significant" (optional stopping inflates false positives). With an SE-based rule, stop only on SE, never on the EV value.

## 8. Comparing strategies
- **Same playing strategy, different betting system:** run with the **same seed**. The card sequence and per-unit outcomes are then identical, so any difference in `evPerUnitBet` comes only from bet weighting. A paired SE would need both runs' per-round results side by side, which separate streaming runs don't keep. So the draft uses the independent formula `SE_d = sqrt(SE_A² + SE_B²)`. It's conservative (wider than the paired SE), which is safe: it can hide a small real difference, but it never invents one.
- **Significant at 95%** only if `|d| > 1.96 · SE_d`. Otherwise: "no detectable difference at N hands".
- More than 3 strategies at once: show the note "with many comparisons, some apparent differences are chance". Optional Bonferroni: z = 2.39 for 4 comparisons and 2.64 for 10.
