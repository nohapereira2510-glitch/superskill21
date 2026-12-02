# Screen: Learn

Owner: Iris (UI). Status: v1. Date: 2026-12-02. Structure from Juno's `information-architecture.md` (Learn is "light in this draft"). Copy keys come from `microcopy.md`. Chart **content** (which action goes in each cell, for each rule set) is Lou's. This file only covers how it looks.

Backdrop: `backdrop-midnight`. **Blur count:** header `glass-1` + the strategy chart panel `glass-2` = 2. The glossary uses `glass-0` (no blur), so the budget holds even when the chart and glossary are both on screen.

## Desktop (≥ `lg`) and tablet
```
 header (shell.md)
 ┌ max-w-app, px-8 ───────────────────────────────────────────────────────────────┐
 │ Learn                                              text-2xl font-semibold       │
 │ [Take the 3-step tour]  Button variant="glass" size="sm"                         │
 │                                                                                  │
 │ ┌ glass-2 rounded-xl p-6 · id="chart" ─────────────────────────────────────────┐ │
 │ │ Basic strategy for 6D · S17 · DAS …   text-lg font-semibold   [Hard|Soft|Pairs]│ │
 │ │ (learn.chart.unavailable banner, when shown)                    SegmentedCtl  │ │
 │ │ ┌ bg-chart-surface rounded-lg p-3, overflow-x-auto ──────────────────────────┐ │ │
 │ │ │        DEALER UP-CARD →   2   3   4   5   6   7   8   9  10   A            │ │ │
 │ │ │  YOU   17+              [S] [S] [S] [S] [S] [S] [S] [S] [S] [S]             │ │ │
 │ │ │        16               [S] [S] [S] [S] [S] [H] [H] [H] [R] [R]             │ │ │
 │ │ │        …                                                                     │ │ │
 │ │ └─────────────────────────────────────────────────────────────────────────────┘ │ │
 │ │ Legend: [H] Hit  [S] Stand  [D] Double  [P] Split  [R] Surrender   text-xs     │ │
 │ └──────────────────────────────────────────────────────────────────────────────┘ │
 │                                                                                  │
 │ Glossary (id="glossary")  text-lg font-semibold                                  │
 │ ┌ glass-0 rounded-lg ─ max-w-reading ─────────────────────────────────────────┐  │
 │ │ EV (expected value)                                                    ▾     │  │
 │ │ True count                                                             ▾     │  │
 │ │ …                                                                            │  │
 │ └──────────────────────────────────────────────────────────────────────────────┘  │
 │ About this lab →   Button variant="link"                                         │
 │ disclaimer.short (shell footer)                                                  │
 └──────────────────────────────────────────────────────────────────────────────────┘
```
The chart panel spans 8 of 12 columns on desktop (`lg:col-span-8`), left-aligned with the title. The glossary uses `max-w-reading` (42rem, about 70 characters at `text-base`).

## Strategy chart

| Element | Tokens / classes | Notes |
|---|---|---|
| Panel | `<Glass level={2}>` `rounded-xl p-6`, `space-y-4` | One blurred panel for all three tables |
| Title | `learn.chart.title` in `text-lg font-semibold text-fg`. The rules part is `tabular-nums` | |
| Table switcher | `SegmentedControl` (same as Play's deal speed): Hard · Soft · Pairs. `glass-0 rounded-full p-0.5`, selected segment `bg-glass-pill-strong` | Shows one table at a time, so the cells stay large enough to read |
| Unavailable notice | `learn.chart.unavailable`: `glass-0 rounded-lg px-4 py-3`, lucide `Info` 18px `text-fg-secondary`, `text-sm text-fg` | Neutral, same as the Results partial banner |
| Plot area | `bg-chart-surface rounded-lg p-3`, `overflow-x-auto` (the **panel** scrolls, never the page) | The inner tint keeps text legible over any blob |
| Grid | A real `<table>`. `border-separate border-spacing-0.5` (2px gaps, so neighbouring cells stay separate without color). Columns: `grid` of one row-header column + 10 dealer columns | |
| Column header (dealer up-card) | `text-xs font-semibold tabular-nums text-fg-secondary text-center`, `h-7`. An eyebrow caption above it: "DEALER UP-CARD" (`text-xs font-medium uppercase tracking-label text-fg-muted`) | `<th scope="col">` |
| Row header (player hand) | `text-xs font-semibold tabular-nums text-fg text-right pr-2`, sticky left (`sticky left-0 bg-chart-surface`) so it stays visible while scrolling on mobile. Rows read "17+", "16"…"8" (hard), "A,9"…"A,2" (soft), "A,A", "10,10"…"2,2" (pairs) | `<th scope="row">` |
| Cell | `rounded-xs text-sm font-semibold text-fg text-center tabular-nums`. Size: `h-9 min-w-9` desktop, `h-8 min-w-8` tablet, `h-7 min-w-6` mobile. Fill by action: `bg-act-hit`, `bg-act-stand`, `bg-act-double`, `bg-act-split`, `bg-act-surrender` | **The letter is always printed.** Color is the second cue, never the only one |
| Compound cell (for example "double, otherwise stand") | Fill = the **first** action. The main letter plus a lowercase fallback letter in `text-xs font-medium text-fg` (for example **D**s, **R**h, **P**h) | **ASSUMPTION:** Lou's chart uses these compound codes (Ds, Dh, Rh, Rs, Ph). Lou to confirm the set |
| Hover / focus crosshair | When a cell is hovered or focused, its row header and column header switch to `text-fg` and get a `bg-glass-pill-strong` pill. The cell gets the normal focus ring with `focus-ring-inset` | Visual hook only. Whether cells are focusable (and the "Play this spot" stretch link) is Juno's call |
| Legend | One row under the plot: a 16px `rounded-xs` swatch with its letter + the word, `text-xs text-fg-secondary`, `gap-4`. Compound codes explained in one line: "Ds = double if allowed, otherwise stand" | Copy keys: **OPEN QUESTION (Juno):** legend strings aren't in `microcopy.md` yet |
| Screen reader | Each cell has an accessible name like "Hard 16 against dealer 10: surrender, otherwise hit". The letter itself is `aria-hidden` | Copy pattern for Juno |

### Action colors (from `tokens.md`)
| Action | Token | Hue idea | Why |
|---|---|---|---|
| Hit | `bg-act-hit` | cool blue | Active, "take more" |
| Stand | `bg-act-stand` | neutral slate (low chroma) | The calm default, the most common cell |
| Double | `bg-act-double` | soft gold | Stands out where it matters |
| Split | `bg-act-split` | violet | Distinct from Hit by hue and lightness |
| Surrender | `bg-act-surrender` | muted clay | Rare, quiet |

These are translucent tints over `bg-chart-surface`, so they read as glass-colored, not as solid traffic lights. **None of them is red or green**, so the chart never borrows the win/loss meaning.

**Contrast (reasoned, sRGB compositing, worst case over the teal blob):** `text-fg` on any dark cell ≥ 7:1, `text-fg` on any light cell ≥ 12:1. Adjacent cells differ in hue and lightness, and are always separated by the 2px gap and the printed letter, so deuteranopia doesn't lose information. Quinn to measure in `visual-qa.md`.

## Glossary
| Element | Tokens / classes | Notes |
|---|---|---|
| Heading | `learn.glossary` in `text-lg font-semibold`, `id="glossary"`, `scroll-mt-20` (clears the sticky header) | |
| List | One `glass-0 rounded-lg` container with `divide-y divide-glass-border`, `max-w-reading` | No blur, so it costs nothing |
| Item (collapsed) | Disclosure row `h-12 px-4 flex items-center justify-between`. Term `text-base font-medium text-fg`. lucide `ChevronDown` 16px `text-fg-secondary`, rotating 180° when open (transform). Hover `bg-glass-pill`. Focus `focus-ring-inset` | Native `<details>` / Radix Accordion: Juno decides single vs multiple open |
| Item (open) | Definition `px-4 pb-4 text-base text-fg-secondary leading-relaxed`. The bolded term inside the copy is dropped (the row already shows it) | Copy: `explain.ev`, `explain.ci`, `explain.houseEdge`, `explain.trueCount`, `explain.runningCount`, `explain.softHand`, `explain.s17h17`, `explain.das`, `explain.penetration`, `explain.riskOfRuin`, `explain.stdev`, `explain.surrender`, `explain.insurance` |
| Order | Alphabetical by the visible term | **ASSUMPTION** (Juno may prefer "learning order") |
| Deep link | `/learn#glossary-ev` etc. opens and scrolls to that item. The opened row gets `bg-glass-pill` for the first 1.2s | Tooltips elsewhere can link here. Timing is Juno's |

## Tour and About link
- "Take the 3-step tour" (`learn.tour`): `Button variant="glass" size="sm"` with lucide `Route` 18px. The tour steps use `CoachMark` (`components.md`).
- "About this lab": `Button variant="link"` at the end of the page, above the shell disclaimer. On mobile this is the only About entry point (shell.md).

## Mobile (< `md`)
- `px-4`. Title, then the tour button full width.
- The chart panel goes full width with `p-4` (not `p-6`). Cells `h-7 min-w-6`, row header `w-10`. At 360px: 40 + 10 × 24 + gaps ≈ 300px, which fits inside 328px, so there's no scroll in practice. `overflow-x-auto` stays as a safety net.
- The legend wraps to two lines.
- The glossary rows stay `h-12` (≥ 44px targets).
- Bottom tab bar from `shell.md`. Content gets `pb-[calc(var(--tabbar-h)+var(--safe-bottom)+16px)]`.

## Light theme
Same layout. `bg-chart-surface` becomes light, and the `--act-*` tints switch to their light values automatically. No other changes.

## States
Loading (rules not resolved yet): a `Skeleton` grid (`bg-glass-pill rounded-xs`, no shimmer) at the final size, so nothing shifts · unavailable rules → notice + closest default · reduced transparency → `glass-2` becomes `surface-2` via tokens, cells unchanged.
