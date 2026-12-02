# Screen: Simulate

Owner: Iris (UI). Structure: `information-architecture.md` (Simulate), `flows.md` §3, `states.md`, microcopy `sim.*`.
Backdrop: `backdrop-midnight`. **Blur count:** 3 on desktop (header + 2 panels). Mobile: 3 (header + one panel + bottom dock, with the summary inside the panel).

## Desktop (≥ `lg`): two columns, form + preview

```
 header
 Simulate                                                            (text-2xl font-semibold)
 Run thousands of hands to see a strategy's long-run result.         (text-sm text-fg-secondary)

 ┌──── glass-2 setup panel: col-span-7, rounded-xl p-6 ────────┐  ┌──── glass-2 run panel: col-span-5, sticky top-20 ────┐
 │ PLAYING STRATEGY                                             │  │ WHAT THIS TESTS                                     │
 │ ┌ Basic strategy ●┐ ┌ Never bust ○ ┐                         │  │ Tests Basic strategy with Flat betting over        │
 │ ┌ Mimic dealer  ○┐ ┌ Basic + I18 ○ ┐   ← option cards (2×2)  │  │ 100,000 hands.                                     │
 │                                                              │  │                                                    │
 │ BETTING SYSTEM      [ Flat                        ▾ ]        │  │ [⚙ 6D · S17 · 3:2 · DAS]   Custom for this run     │
 │   (count-based) COUNTING [Hi-Lo ▾]   SPREAD [1–8 ▾]          │  │                                                    │
 │                                                              │  │ [▶ Run simulation ................ ] primary, lg   │
 │ HANDS TO PLAY  [10,000 | 100,000 | 1,000,000 | Custom]       │  │                                                    │
 │                                                              │  │  ⟶ morphs into the progress panel while running    │
 │ ▸ Advanced                                                   │  │                                                    │
 │   Starting bankroll [1,000] units   Base bet [1] units       │  │ For learning and strategy testing only…            │
 │   Seed [        ] (optional)        Table limits [1]–[500]   │  └────────────────────────────────────────────────────┘
 └──────────────────────────────────────────────────────────────┘
```

| Element | Tokens / classes | Notes |
|---|---|---|
| Page grid | `grid grid-cols-12 gap-6`, `max-w-app` | |
| Section labels | Eyebrow: `text-xs font-medium uppercase tracking-label text-fg-muted` (on glass) | |
| Strategy option cards | `RadioCard`: `glass-0 rounded-md p-4 min-h-16`, title `text-sm font-semibold`, one-line description `text-xs text-fg-muted`. Selected: `border-accent` (1px) + inset `0 0 0 1px var(--accent)` + a 16px check dot in `bg-accent`. Hover: `bg-glass-pill` overlay. `role="radio"` within a `radiogroup` | 2×2 grid, `gap-3`. Multi-select for compare runs isn't in this draft (Juno: one run at a time) |
| Betting system | `Select` (trigger `glass-0 rounded-md h-11 px-3 text-sm`, chevron lucide `ChevronDown` 16px `text-fg-secondary`, menu `surface-solid`) | Count-based options reveal a nested row with Counting + Spread selects, indented `pl-4` with a 2px `border-l border-glass-border` |
| Hands | `SegmentedControl` (as on Play, `h-9` segments, `tabular-nums`). "Custom" reveals an `Input` `w-40` with a `hands` suffix | |
| Advanced | Disclosure: lucide `ChevronRight` rotating 90° (transform), label `text-sm font-medium`. Fields in a 2-column grid. `Input`: `glass-0 rounded-md h-11 px-3 text-sm tabular-nums text-fg`, placeholder `text-fg-muted`. The seed uses `font-mono` | |
| Field error | Input `border-danger`, then below it lucide `CircleAlert` 14px + `text-xs text-danger` (`sim.error.*`), `aria-describedby` | |
| Read-only (running) | Inputs `opacity-70`, `cursor-default`, with the lucide `Lock` 14px in the section label + tooltip `sim.disabled.running` | |
| What this tests | `text-base text-fg`, the strategy/system/hands words `font-semibold` | Cross-fades on change (150ms) |
| Rules chip | `RulesChip`. The override tag `rules.chip.custom` is a `Badge` (neutral) | |
| Run simulation | `Button variant="primary" size="lg" className="w-full"`, lucide `Play` icon 18px. Disabled (invalid): `aria-disabled` style + tooltip `sim.disabled.invalid` | |
| Progress panel (morph target) | Replaces the Run button inside the same glass-2 panel (no extra blur): <br>• bar: `h-2 rounded-full bg-glass-pill` track, `bg-accent` fill (`scaleX`, origin left), no stripes or shimmer <br>• text `text-sm tabular-nums text-fg`: `42,300 / 100,000 hands · 185k hands/s · about 3s left` <br>• running EV `text-sm tabular-nums`: value `font-semibold text-fg`, "± CI" `text-fg-secondary`, helper `sim.runningEvHelp` `text-xs text-fg-muted` <br>• **Stop**: `Button variant="glass"`, lucide `Square` 14px | Indeterminate for at most 300ms: a 30%-wide fill segment sliding with `ease-in-out` (transform only). Static on reduced motion |
| Stopped / done | The label cross-fades to `sim.stopped` / `sim.done` in `text-sm font-medium` | Results open automatically on done |
| Error panel | Inside the same panel: lucide `TriangleAlert` 18px `text-fg-secondary`, `error.sim.crash` in `text-sm text-fg`, then **Retry run** (primary) + **Edit setup** (glass) | No red background |
| Disclaimer | Bottom of the run panel, `text-xs text-fg-muted` (on glass) | Plus the global footer |

## Mobile (< `md`)
- Single column: title → setup panel (`glass-2`, `rounded-xl p-4`) → "What this tests" + rules chip as plain content **inside the same panel** at the bottom (separated by `border-t border-glass-border pt-4`).
- **Run simulation** is in a sticky bar at the bottom: a full-width primary button above the tab bar, **inside the bottom dock** (it shares the dock's glass-1, so no extra blur). During a run, the dock row shows a compact progress panel: bar + `42%` + Stop. The full progress text sits in the panel above.
- Strategy cards become a single column. Advanced fields become one column.
- Blur count: 3 (header + panel + bottom dock, which holds both the tab bar and the Run row). None of them overlap.

## Tablet (`md`–`lg`)
Single column like mobile, but the Run panel is a second glass-2 panel under the setup panel (not sticky). Blur count 3.
