# Information architecture

Owner: Juno (UX). Status: first draft. Visual treatment (glass, type, spacing) belongs to Iris. This file covers structure and priority only.

## Sitemap

```
Blackjack Strategy Lab
├── Play            /play        (default landing)
│   └── Rules sheet (shared)
├── Simulate        /simulate
│   └── Rules sheet (shared)
├── Results         /results     (latest run + session history)
│   ├── Run detail  /results/:runId
│   └── Compare     /results/compare?runs=a,b,c
├── Learn           /learn
│   ├── Strategy chart   (#chart)
│   ├── Glossary         (#glossary)
│   └── Optional 3-step tour
└── About           /about       (disclaimer, data sources, no-real-money statement)
```
Route names are suggestions. Remy and Atlas pick the router. `/` redirects to `/play`.

## Navigation patterns
- **Desktop (≥ 768px):** a top tab bar with Play · Simulate · Results · Learn. About sits as a text link on the right of the bar. An animated pill marks the active tab (see `micro-interactions.md`, tab switch).
- **Mobile (< 768px):** a fixed bottom bar with 4 items (icon + label, never icon only). Targets are at least 44×44px and respect the safe-area inset. About lives in the Learn screen footer.
- **Background run indicator:** while a simulation runs, the Simulate tab shows a small percent badge (`nav.badge.running`). When it finishes, the Results tab shows a dot until visited (no count, no pulse loop).
- **State is preserved across tabs.** Leaving Play mid-hand keeps the hand. Leaving Simulate mid-run keeps the run going.
- **Keyboard:** the tab bar is a `tablist` (arrow keys move between tabs, Enter activates). Game shortcuts are active only on Play, and only when focus isn't in a text input.
- **Rules chip:** the same compact chip appears on Play and Simulate, for example `6D · S17 · 3:2 · DAS`. Clicking it opens the shared Rules sheet.

## Per-screen content, in priority order
One primary action per screen (in bold).

### Play
1. Table: dealer hand (cards + total) above, player hand(s) (cards + total, soft/hard label) below. The active hand is highlighted when split.
2. Action bar: Hit · Stand · Double · Split · Surrender, with shortcut letters shown. Between rounds it becomes **Deal** (the primary action).
3. Outcome pill per hand (after settle) and the net units for the round.
4. Bet area + chip tray (1, 5, 25, 100 units, **ASSUMPTION**) with Clear and Same bet.
5. Status line (polite live region mirror): "Your turn. Hard 12 vs dealer 10."
6. Toolbar (secondary): Hint toggle, Count toggle (running and true count chip), Deal speed (Normal / Fast / Instant), rules chip.
7. Shoe indicator: Online deck / Offline deck, penetration bar.
8. Practice bankroll (units).
9. Disclaimer line (short) linking to About.

### Simulate
1. **Run simulation** (primary). During a run it's replaced by the progress panel with **Stop**.
2. Strategy picker (Basic strategy, Never bust, Mimic the dealer, Basic + Illustrious 18).
3. Betting system picker (Flat, Martingale, Paroli, 1-3-2-6, D'Alembert, Count-based spread). Count-based options reveal the counting system (Hi-Lo, KO, ...) and spread.
4. Hands (presets 10k · 100k · 1M, plus custom).
5. Rules chip (shared, can be overridden per run).
6. Advanced (collapsed): starting bankroll, base bet, seed, table min/max.
7. A short "What this tests" line that updates with the selection.

### Results (latest run / run detail)
1. Plain-language summary sentence (`results.summary`). Partial runs are marked as partial.
2. EV per hand and per 100 hands, **± 95% CI**, with an explainer tooltip.
3. House-edge context: "Expected for these rules: about −0.5%". Lou or Priya supply the value.
4. Bankroll chart (units over hands).
5. Outcome rates: win · loss · push · blackjack · bust. Standard deviation, risk of ruin.
6. EV by true count (counting runs only).
7. Betting-system note (whenever the system isn't Flat).
8. Actions: **Add to compare** (primary), Run another, Duplicate and edit.
9. Session history list (older runs).

### Compare
1. Table of runs (rows) × key metrics (EV ± CI, stdev, RoR, hands). Overlapping CIs are flagged: "These results overlap. The difference may be noise."
2. Overlaid bankroll chart, with one series per run and a legend that toggles each series.
3. Setup diff: only the settings that differ between runs.
4. Actions: **Run another** (primary), remove run, clear compare.

### Learn (light in this draft)
1. Strategy chart for the current rules (hard / soft / pairs), with a link to "Play this spot" (stretch).
2. Glossary (EV, true count, house edge, soft hand, DAS, H17/S17, penetration, risk of ruin, CI).
3. Optional 3-step tour.
4. Link to About.

### About
The disclaimer in full, the education-only statement, data sources (Deck of Cards API), and credits.

## Persistence (localStorage, ASSUMPTION pending Atlas)
`rules.active`, `play.bet`, `play.bankroll`, `prefs.dealSpeed`, `prefs.hint`, `prefs.count`, `sim.lastSetup`, `onboarding.*`. Session run history stays in memory only.
