# Screen: Results (run detail + Compare)

Owner: Iris (UI). Structure: `information-architecture.md` (Results, Compare). Number and chart rules: Priya's `docs/specs/math/presentation-guide.md` (that guide wins on content: what is shown, CI, wording). States: `states.md`.
Backdrop: `backdrop-midnight`. **Blur count:** 2 (header + chart panel). Everything else is `glass-0` (no blur) or sits directly on the backdrop.

## Run detail: desktop (≥ `lg`)

```
 header
 Results                                       [Add to compare] [Run another] [Duplicate and edit]
 ┌ Partial banner (when partial): glass-0, rounded-lg ─────────────────────────────────┐
 Over 100,000 hands, Basic strategy with Flat betting lost 0.35 units per 100 hands (± 0.71).   ← headline
 Not enough hands to tell whether this wins or loses. [Run 1,000,000 hands]                       ← takeaway
 6D · S17 · 3:2 · DAS · 100,000 hands · seed 48213                                                ← settings line

 ┌ StatTile ────────┐ ┌ StatTile ────────┐ ┌ StatTile ────────┐ ┌ StatTile ────────┐   glass-0, 4 columns
 │ EV PER 100 HANDS │ │ EV PER HAND      │ │ STD. DEVIATION   │ │ HOUSE EDGE (EXP.)│
 │ −0.35 units      │ │ −0.0035 units    │ │ 1.141 units      │ │ about −0.35%     │
 │ 95% CI −1.06 to  │ │ …                │ │ per hand         │ │ for these rules  │
 │ +0.36            │ │                  │ │                  │ │                  │
 └──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────────────┘

 ┌──────── glass-2 chart panel: rounded-xl p-6, col-span-12 ─────────────────────────────────────┐
 │ Bankroll over hands (units)                                       [legend chips]             │
 │ ┌── chart-surface inner tint, rounded-lg p-4 ─────────────────────────────────────────────┐ │
 │ │   line + 95% band + B0 reference + drawdown shading                                    │ │
 │ └─────────────────────────────────────────────────────────────────────────────────────────┘ │
 │ This is one possible path. The shaded area shows where 95% of paths would end up.          │
 └──────────────────────────────────────────────────────────────────────────────────────────────┘
 ┌ Outcome rates: glass-0 rounded-lg p-4 ────────────────┐ ┌ Betting-system note (non-flat): glass-0 ┐
 │ [██ win 42.6% ██|push 8.5%|surr.|██ loss 47.9% ██]      │ │ ⓘ Betting systems change how much you … │
 │ Blackjack 4.75% of hands · Dealer bust … · Bust …      │ └──────────────────────────────────────────┘
 └────────────────────────────────────────────────────────┘
 THIS SESSION
 ┌ history row: glass-0 rounded-md, h-14 ──────────────────────────────────────────────────┐
 │ ● Basic strategy · Flat · 100,000 hands       −0.35 ± 0.71 /100      [Partial]   12:04  │
 └──────────────────────────────────────────────────────────────────────────────────────────┘
```

| Element | Tokens / classes | Notes |
|---|---|---|
| Title row | `Results` `text-2xl font-semibold tracking-tight`. Actions right-aligned: **Add to compare** `primary`, Run another `glass`, Duplicate and edit `ghost` | Mobile: the actions move under the headline, full width, stacked |
| Partial banner | `glass-0 rounded-lg px-4 py-3`, lucide `CircleDashed` 18px `text-fg-secondary`, `results.partial` in `text-sm text-fg` | Neutral, not a warning color |
| Headline | `text-xl md:text-2xl font-semibold tracking-tight text-fg max-w-3xl`. Numbers `tabular-nums` | Priya §3 wording. Fades in first (Juno row 25) |
| Takeaway | `text-base text-fg-secondary max-w-3xl`. An inline suggestion button `Button variant="link"` "Run 1,000,000 hands" | |
| Too-good banner | Same as the partial banner, with lucide `Bug` icon | Priya: "don't celebrate" |
| Settings line | `text-sm text-fg-secondary tabular-nums`, separated by `·` | Priya §1.5 |
| Stat tiles | `StatTile` ×4, `grid grid-cols-2 lg:grid-cols-4 gap-4` | CountUp, staggered 60ms |
| Chart panel | `<Glass level={2}>` `rounded-xl p-6`. Title `text-lg font-semibold`. Inner plot area `bg-chart-surface rounded-lg p-4`, height `h-72 md:h-96` | Styling in `components.md` → ResultsChart |
| Chart caption | `text-sm text-fg-secondary` under the plot | Required by Priya §5.2 |
| Outcome rates | 100% stacked bar, `h-8 rounded-md overflow-hidden`, segments `bg-win` / `bg-push` / `bg-surrender` / `bg-loss` with a 2px `gap-0.5` between them. Each segment label is `text-xs font-semibold text-fg-on-outcome tabular-nums` inside (or outside, beside it, in `text-fg` if the segment is under 8% wide). Order is fixed: win, push, surrender, loss. Footnote `text-xs text-fg-muted` "Split hands count separately." | Equal lightness keeps win and loss at equal weight |
| Extra rates | `text-sm tabular-nums`: values `font-semibold text-fg`, denominators `text-fg-secondary` | Priya §5.4 |
| Betting-system note | `glass-0 rounded-lg p-4`, lucide `Info` 18px `text-accent`, title "{System} changed how much you bet, not your edge." `text-sm font-semibold`, body `text-sm text-fg-secondary` | Always shown for non-flat systems |
| Luck note | Same style as the betting-system note, `results.note.luck` | |
| EV by true count (counting runs) | A second chart, **inside the same glass-2 panel** (a tab or stacked below the bankroll chart), so no extra blur | Bars with error bars; hatched "too few hands" |
| History list | Heading eyebrow "THIS SESSION". Rows `glass-0 rounded-md h-14 px-4 flex items-center gap-4`: series swatch (8px dot in the run's `chart-N`), name `text-sm font-medium`, EV `text-sm tabular-nums text-fg-secondary`, `Badge` Partial, time `text-xs text-fg-muted`. Hover `bg-glass-pill`. Selected run: `border-accent` | |
| Empty state | Centered in a `glass-0 rounded-xl p-10 max-w-md`: lucide `ChartLine` 24px `text-fg-secondary`, `results.empty` `text-sm text-fg-secondary`, **Run your first simulation** primary | |
| Loading (over 300ms) | `Skeleton` tiles and a chart rectangle: `bg-glass-pill rounded-md`, no shimmer | |

## Compare

```
 Compare runs                                              [Run another] [Clear compare]
 ┌ overlap flag (when CIs overlap): glass-0 banner, lucide Info ─────────────────────────┐
 ┌──── glass-2 panel ────────────────────────────────────────────────────────────────────┐
 │ EV per 100 hands (95% CI)           house wins ◀ │ ▶ player wins                        │
 │  ● Basic strategy       ──●──                    │                                      │
 │  ◆ Martingale         ────●────                  │                                      │
 │ Bankroll over hands: overlaid lines, legend chips toggle each series                    │
 └─────────────────────────────────────────────────────────────────────────────────────────┘
 ┌ compare table: glass-0 rounded-lg, overflow-x-auto ──────────────────────────────────────┐
 │ Run │ EV/100 ± CI │ EV per unit bet │ Std. dev. │ RoR │ Hands │            │ Remove │
 └─────────────────────────────────────────────────────────────────────────────────────────┘
 What's different: chips listing only the differing settings
```

| Element | Spec |
|---|---|
| EV comparison (dot-and-whisker) | One row per run. Dot `r=5` in the run's `chart-N`, plus its marker shape (circle, diamond, square, triangle, cross, star, in chart order). Whisker 2px, caps 8px. Zero `ReferenceLine` 1.5px `chart-zero`, labelled "break even". Axis end labels "house wins" / "player wins" in `text-xs text-fg-muted`. Betting-system comparisons plot `evPerUnitBet` |
| Compare table | Header `text-xs font-medium uppercase tracking-label text-fg-muted`, cells `text-sm tabular-nums`, rows `h-12`, a `border-b border-glass-border` between them. The first column has the series swatch + name. Numbers are right-aligned |
| Overlap flag | `glass-0 rounded-lg px-4 py-3`, lucide `Info`, `compare.overlap` |
| Setup diff | `Badge`s (neutral) like "Betting: Flat → Martingale" |
| Mobile | The table becomes one `glass-0 rounded-lg p-4` card per run (name + swatch, then a 2-column metric grid). The charts go full width |

## Mobile (< `md`)
Single column: headline → tiles (2×2) → chart panel (`p-4`, plot `h-64`, direct line-end labels move into a legend below) → rates → notes → actions (stacked) → history. Blur count 3 (header + chart panel + dock); they don't overlap.
