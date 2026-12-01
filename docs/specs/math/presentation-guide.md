# Results presentation guide

Owner: Dr. Priya (math analyst) · Draft 1 · 2026-12-01
For: Juno (UX), Iris (visual), Remy (frontend). Iris owns colours and styling. This guide owns **what the numbers say and how uncertainty is shown**.
Metric definitions: `metrics.md`. Reference values: `benchmarks.md`.

## 1. Non-negotiables
1. **No EV without uncertainty.** Every EV shows a 95% CI (or ± SE, labelled as such) **and** the number of hands, in the same visual unit, not hidden in a tooltip.
   Format: `−0.35 units per 100 hands (95% CI −1.06 to +0.36) · 100,000 hands`.
2. **Units are labelled.** Use "units per 100 hands", "% per unit bet", or "units". **No currency symbols.** A unit = the base bet.
3. **Headline = significance-aware sentence** (templates in §4). If the CI includes 0, the headline says so.
4. **Betting systems are compared on `evPerUnitBet`**, never on EV per hand or final bankroll.
5. **Show the run's settings next to the result:** rules summary, hands, seed, bet spread and penetration (always, for counting strategies).
6. Educational framing in the footer: "Simulated results for learning. No real money. Casinos may ban card counting."

## 2. Number formatting

| Quantity | Format | Example |
|---|---|---|
| EV per 100 hands | 2 decimals, signed | `−0.35 units` |
| EV per unit bet / wagered | 2 decimals %, signed | `−0.35%` |
| CI bounds | same decimals as the EV | `−1.06 to +0.36` |
| SD | 3 decimals (per hand), 2 decimals (per 100) | `1.141 units` |
| Rates | 1 decimal % (BJ rate: 2) | `42.6%`, `4.75%` |
| Bankroll / drawdown | 1 decimal, thousands separator | `9,650.0 units` |
| Hands | integer, thousands separator | `100,000 hands` |

- Use the true minus sign (−) and always show `+` for positive EV.
- Don't show more precision than the data supports: if the SE is ≥ 1 unit per 100, round the EV and CI to 1 decimal.
- Sign convention: **negative = the house wins.** Say it in plain words the first time: "negative means you lose on average".

## 3. Required uncertainty language

| Situation (95% CI of EV) | Headline wording |
|---|---|
| CI entirely below 0 | "Loses about **{|ev|}** units per 100 hands (±{half})." |
| CI entirely above 0 | "Gains about **{ev}** units per 100 hands (±{half})." |
| CI includes 0 | "**Not enough hands to tell** whether this wins or loses: somewhere between {lo} and {hi} units per 100 hands. About {Nneeded} hands are needed to tell." |
| Comparing A and B, CI of the difference includes 0 | "**No detectable difference** between A and B at {N} hands." Never "A is better". |

`Nneeded = ceil((1.96 · σ / |ev|)²)`. Round it up to a friendly number (e.g. 270,000). If |ev| < 0.05 units per 100, say "millions of hands".
At the default 100,000 hands, **basic strategy normally falls in the "not enough hands to tell" row** (CI about ±0.71). That's correct and honest. Juno: consider a one-click "Run 1,000,000 hands" suggestion beneath it.

**Too-good-to-be-true banner:** if basic strategy (any betting system, no counting) shows a CI entirely above 0, show:
"This result shouldn't happen without card counting. It's probably a bug or a misconfigured rule. Please report it." Don't celebrate it.

## 4. Plain-language takeaway templates
Place the takeaway **directly beside or above** its chart. Fill {} from SimResult.

- **Basic strategy:** "Perfect basic strategy loses about {|ev100|} units per 100 hands (95% CI {lo} to {hi}). The published house edge for these rules is about 0.35%."
- **Hi-Lo counting:** "Hi-Lo with a {spread} bet spread at {pen}% penetration gains about {ev100} units per 100 hands (95% CI {lo} to {hi}), but swings by about {sd100} units per 100 hands. The result depends on the spread and penetration."
- **Betting system (headline message, required):**
  "**{System} changed how much you bet, not your edge.** Per unit bet you lost {evPerUnitBet}% (±{half}), versus {flatEvPerUnitBet}% (±{halfFlat}) with flat betting. No detectable difference.
  Because you bet more, you lost more in total, and your worst losing stretch was {maxDrawdown} units."
  Always show this, whatever the run's luck. If the system happened to finish ahead, add: "Finishing ahead in one run is luck. Over many runs, the per-unit-bet loss is the same."
- **Martingale extra:** "Martingale usually wins small amounts and occasionally loses a lot. The biggest bet this run reached {maxBet} units."
- **Risk of ruin:** EV ≤ 0 → "With a negative edge, any bankroll eventually runs out." EV > 0 → "Estimated chance of losing a {B0}-unit bankroll: about {ror}% (approximate)."
- **Many strategies:** with more than 3 strategies compared, add "With this many comparisons, some apparent differences are just chance."

## 5. Chart rules

### 5.1 EV comparison (main chart): dot-and-whisker, not bars
- One row per strategy: a dot at EV and a whisker for the 95% CI (Recharts: `ErrorBar`). A **vertical reference line at 0** (`ReferenceLine x={0}`), labelled "break even".
- Axis symmetric around 0, or at least including 0. Left of 0 is labelled "house wins", right "player wins".
- Betting-system comparisons plot **`evPerUnitBet`** (% per unit bet). Other comparisons may plot units per 100 hands. **Never mix the two metrics on one axis.**
- If bars are used anyway, they must start at 0 (diverging) and carry error bars.

### 5.2 Bankroll curve
- Plot the run's bankroll (from the min/max-downsampled `bankrollCurve`) **plus the expected-value band**: the line `B₀ + n·μ` and a shaded area `B₀ + n·μ ± 1.96·σ·√n`
  (an analytic band, cheap to compute; label it "95% range of typical outcomes"). When multiple runs exist later, replace it with the 5th–95th percentile across runs.
- Caption: "This is one possible path. The shaded area shows where 95% of paths would end up."
- Shade the max-drawdown segment and label it with its size.
- Y axis in units, not forced to start at 0 (a bankroll isn't a bar). Mark B₀ with a reference line.
- Never present a single curve as "what will happen".

### 5.3 EV by true count (counting only)
- Bars diverging from 0 (or dots), each with a ±1.96 SE error bar. Buckets with fewer than 10,000 hands drawn hatched or hollow, labelled "too few hands".
- Secondary: show how often each count occurs (`tcFreq`) as a small strip or a second panel, **not** on a dual Y axis.
- Caption: "At higher true counts the player has the edge. That's when Hi-Lo bets more."

### 5.4 Outcome rates
- A 100% stacked horizontal bar (win / push / surrender / loss) **per hand played**, with the value printed on each segment. Footnote: "Split hands count separately."
- BJ rate, dealer bust rate and player bust rate as labelled numbers, each with its denominator ("of hands", "of rounds where the dealer drew").
  The dealer bust tooltip says: "About 31% when the dealer has to play. The often-quoted 28% counts every round."

### 5.5 Colour and accessibility
- One fixed colour per strategy across **all** charts (Iris defines the palette). Strategy labels sit on or next to the marks (direct labelling), and a pattern or shape distinguishes them too, so colour is never the only cue.
- Don't use green/red alone for positive/negative. Pair them with signs and the "house wins / player wins" axis labels.

## 6. Things not to do
- Rank strategies by point estimate without CIs ("Best strategy: Paroli").
- Show "win rate" as the success metric (Martingale's round win rate looks great while EV is negative).
- Show final bankroll as the headline result.
- Truncate the EV axis so a 0.1% difference looks huge.
- Animate a counter that "lands" on a lucky number without its CI.
