# Simulator benchmarks: default rule set

Owner: Dr. Priya (math analyst) · Draft 1 · 2026-12-01
Consumers: Quinn (benchmark tests), Kai (self-checks).
Metric definitions: `metrics.md`. Every EV here is **EV per unit bet** (`sumX / sumB`, per initial bet), which for flat betting equals EV per hand.

> **STATUS: APPROXIMATE, NOT YET VERIFIED.** The container can't reach wizardofodds.com.
> The reference house edge below comes from published-value knowledge (the `known-house-edge-benchmarks` skill), cross-checked by
> an independent scratch simulation (§6). **VERIFY NOTE:** before tightening the tolerances, someone with network access must run the
> Wizard of Odds blackjack house-edge calculator with exactly the rules in §1, and record the value, URL and date here.
> Until then, the reference uncertainty `δ_ref` is deliberately wide (0.10%), to avoid false failures.

## 1. Rule set the benchmark applies to

6 decks · dealer **stands on soft 17** · blackjack pays **3:2** · double on any two cards · **double after split** ·
**late surrender** · dealer **peeks** (US hole card; with a dealer BJ the player loses only the original bet) · **75% penetration**
(reshuffle when fewer than 78 of 312 cards remain, checked between rounds) · no insurance (basic strategy never takes it).

ASSUMPTION (pending Lou's `docs/specs/rules/`, which doesn't exist yet): split up to **4 hands**, **no re-split aces**,
split aces receive **one card each**, A + ten after a split = 21 (not a blackjack, paid 1:1).
If Lou rules RSA = yes, the reference shifts by about **+0.08%** in the player's favour (house edge about 0.27%). Update §2 if so.

Playing strategy: standard total-dependent basic strategy for 6D S17 DAS LS. Flat bet of 1 unit.

## 2. Reference value

| Quantity | Reference | δ_ref (reference uncertainty) | Source |
|---|---|---|---|
| House edge (basic, flat) | **0.35%**, i.e. EV per unit bet = **−0.35%** | ±0.10% while APPROXIMATE → ±0.03% once verified | Skill table ("6D S17 DAS LS ≈ 0.35%"); cross-check: Priya scratch sim, 22M rounds, −0.344% ± 0.024% (§6). **APPROXIMATE, verify.** |
| SD per round (basic, flat) | **1.141 units** | ±0.02 | Scratch sim (3 seeds agree to ±0.001) |

Why δ_ref is ±0.10% for now: it covers (a) the unverified published value, (b) the cut-card effect at 75% penetration (shoe games
dealt to a cut card run about 0.01–0.02% worse than the off-the-top calculator figure), and (c) small rule-detail differences (split limits, hitting split aces).

## 3. Benchmark tests (EV)

Pass rule: `|EV_sim − (−0.35%)| ≤ k · SE_sim + δ_ref`, with SE_sim the simulator's own reported SE (`seEvPerUnitBet`).
We use **k = 4**, not 3. With a fixed seed each test is deterministic, but every engine change gives in effect a new draw, and k = 4 keeps
the chance of a false failure per change at about 6 in 100,000.

| Test | Rounds | Seed | Expected SE | Pass band for EV per unit bet | Extra guards | Runtime target |
|---|---|---|---|---|---|---|
| **FAST** (every CI run) | **2,000,000** | fixed, e.g. `20261201` | ≈ 0.081% | **`[−0.773%, +0.073%]`** (−0.35 ± 0.423), **and** the point estimate must be < 0 | `sdPerHand` ∈ [1.12, 1.16]; all sanity ranges in §4 | < 30 s (2 s at 1M hands/s, 10 s at 200k hands/s) |
| **FULL** (nightly or manual, `BENCH=full`) | **10,000,000** | fixed, a different one from FAST | ≈ 0.036% | **−0.59% to −0.11%** (`[−0.594%, −0.106%]`) | the 95% CI's **upper bound must be < 0**; `sdPerHand` ∈ [1.13, 1.15]; §4 | < 2 min |

Tighten after verification (δ_ref = 0.03%): FAST band ±0.35%, FULL band ±0.17%.

**What these catch:** 6:5 payout (about −1.7%), BJ paid 1:1 (about −2.6%), no DAS (about −0.14%; FULL only), surrender missing (about −0.08%; FULL does not catch this reliably, so use §4),
player busts not settled before the dealer plays, wrong S17/H17 (about −0.2%; FULL only), and any positive-EV bug.

**Bug rule:** if basic strategy with flat bets ever shows a 95% CI entirely above 0, it's a bug, not a discovery. Fail loudly.

## 4. Sanity ranges (checked in both FAST and FULL)

Counting definitions are in `metrics.md` §3. "Expected" comes from the scratch sim (§6) unless marked exact. The ranges are wide enough for
legitimate implementation differences, but narrow enough to catch real bugs. The binomial SE at 2M rounds is below 0.04 points for every rate.

| Metric (denominator) | Expected | Pass range | A miss suggests |
|---|---|---|---|
| `blackjackRate`, player (per round) | **4.75%** (exact off-the-top 6D: 2·(24/312)·(96/311) = 4.749%) | 4.60–4.90% | shoe composition or the natural check is wrong |
| `dealerBlackjackRate` (per round) | 4.75% | 4.60–4.90% | peek logic |
| `dealerBustRate` (conditional: rounds where the dealer drew) | **31.1%** | 30.4–31.8% | dealer drawing rule (S17), soft-total logic |
| Dealer bust, **unconditional** (only if Kai adds a diagnostic mode that always completes the dealer hand) | 28.2% (exact infinite-deck S17: 28.16%) | 27.6–28.8% | same |
| `dealerPlayedRate` (per round) | 73.1% | 72.3–73.9% | settling order |
| `winRate` (per hand played) | 42.6% | 42.0–43.2% | |
| `lossRate` excl. surrender (per hand played) | 44.7% | 44.1–45.3% | |
| `pushRate` (per hand played) | 8.3% | 7.8–8.8% | tie handling |
| `surrenderRate` (per hand played) | 4.34% | 4.0–4.7% | surrender availability or strategy |
| `lossInclSurrenderRate` (per hand played) | 49.1% | 48.5–49.7% | |
| Round win / loss / push (sign of x, per round) | 42.4 / 49.1 / 8.5% | each ±0.6 points | |
| `playerBustRate` (per hand played) | 13.0% | 12.4–13.6% | hit/stand strategy table |
| hands played per round (H/N) | 1.028 | 1.020–1.036 | split logic |
| total wagered per round (`sumW/N`, flat) | 1.132 units | 1.125–1.140 | double/split accounting |
| `evPerUnitWagered` (incl. doubles/splits) | −0.31% | within the same band width as §3, centred at −0.31% | |
| Outcome rates sum (per hand) | 100% exactly | ±1e-9 | double counting |

Note on the skill's "≈ 28% dealer bust" and "≈ 42/49/9": the 28% is the unconditional figure, and our conditional field is about 31%. The 42/49/9 split is
per round, with surrender counted as a loss, and agrees with our 42.4 / 49.1 / 8.5.

Structural checks (Quinn: unit tests, not statistical):
- 312 cards per shoe, with each rank count correct; cards dealt + cards remaining = 312 at all times.
- The Hi-Lo running count = 0 after dealing a full shoe to the last card.
- The same seed + config gives an identical `sumX` (determinism); merged accumulators = single pass (`metrics.md` §1).
- Reshuffle happens only between rounds, and only when remaining < 78.

## 5. Counting and betting-system sanity (not house-edge benchmarks)

These depend on Lou's index and ramp definitions, so they are **sanity ranges**, not tight tests. FULL only (10M rounds).

**Hi-Lo + I18 + Fab 4, 1–8 spread**, 75% penetration. Scratch ramp (ASSUMPTION): TC ≤ 1 → 1, 2 → 2, 3 → 4, 4 → 6, ≥ 5 → 8 units;
insurance at TC ≥ +3.
- Scratch result: **+0.87 units per 100 hands ± 0.074 (SE)**, SD per round 2.32, EV per unit wagered +0.52%.
- Pass range: EV per 100 hands **+0.3 to +1.6 units**, with the 95% CI's lower bound > 0; SD per round 2.0–2.7.
- Too good to be true: above +2.5 units per 100 hands with a 1–8 spread at 75% penetration means a bug. Look first for look-ahead
  (TC computed after cards are dealt) or bets sized after the deal.
- EV by TC must rise with the count: buckets ≤ −1 are negative, buckets ≥ +2 are positive. Scratch values (EV per initial unit, 10M rounds, truncated TC):
  −5: −4.3% · −2: −1.7% · −1: −0.9% · 0: −0.35% · +1: +0.55% · +2: +1.2% · +3: +1.5% · +4: +2.6% · +6 or more: +4.4%.

**Betting systems on basic strategy** (Martingale, Paroli, 1-3-2-6, D'Alembert):
- `evPerUnitBet` must equal flat basic strategy's within noise: `|R_sys − R_flat| ≤ 4 · sqrt(SE_sys² + SE_flat²)`.
  Scratch: Martingale (cap 256) −0.351% per unit bet; 1-3-2-6 −0.364%; flat −0.34%. All consistent.
- EV per hand in base units will look much worse (Martingale −2.0 units per 100 hands, SD 17 units per round). That's expected, because more is bet, and it isn't a bug.
- Bug rule: any betting system with `evPerUnitBet` significantly better than flat (by more than 4 SE_d) is a bug.

## 6. Scratch cross-check (how the reference was checked)

An independent Node script, written by Priya in the session scratchpad and **not** part of `src/`: mulberry32, Fisher–Yates, a 6-deck shoe at 75% penetration, the rules in §1, and basic strategy.

| Seed | Rounds | EV per round | SE | SD |
|---|---|---|---|---|
| 1 | 2M | −0.362% | 0.081% | 1.1414 |
| 2 | 10M | −0.349% | 0.036% | 1.1409 |
| 3 | 10M | −0.328% | 0.036% | 1.1405 |
| pooled | 22M | **−0.344%** | **0.024%** | 1.141 |

The seeds agree within their SEs, and with the 0.35% reference. This supports the reference value, but **does not replace** verification
against a published calculator, because the cross-check could share a conceptual error with the reference.
