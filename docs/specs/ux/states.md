# States

Owner: Juno (UX). Status: first draft. The string keys refer to `microcopy.md`.
General rules: show a spinner or skeleton only if loading takes **more than 300ms**. Show progress when the length is known. Every error says what happened, what was kept, and what to do next. Disabled controls stay focusable (`aria-disabled`) and explain why.

## Play screen

| Component | Loading | Empty | Error | Success | Disabled | Partial |
|---|---|---|---|---|---|---|
| Table / shoe | Creating the shoe takes over 300ms: Deal shows a small inline spinner with `play.loading.shoe`. The chip tray stays usable | No round yet: dealer and player areas show soft empty slots + `play.empty.table` | API failed: switch to LocalShoe and show the banner `error.api.fallback` (persistent, Retry + dismiss). Play continues | Shoe ready: no message (get out of the way). Shoe indicator `shoe.online` / `shoe.offline` | n/a | Shoe below the cut card: the shuffle is deferred to the end of the round, then the toast `toast.shuffle` |
| Card | Image not loaded at landing: render the built-in card face immediately (no spinner per card) | n/a | Image 404: built-in face, silent | Card shown | n/a | Face-down: card back, with alt `card.faceDown` |
| Action bar | Between a click and the engine's response (under 50ms expected): no loading state | Between rounds: shows **Deal** only | Engine error: toast `error.engine` and the round is voided, bet returned | n/a | Each action, with its reason `action.disabled.*`. During insurance: `action.disabled.insurancePending` | n/a |
| Bet / chips | n/a | Bet 0: Deal disabled with `action.disabled.deal.betRange` | Over max / over bankroll: chip refused + tooltip `bet.error.max` / `bet.error.bankroll` | Bet placed: the total updates (no toast) | During a round: `bet.disabled.inRound` | n/a |
| Bankroll | n/a | 0 units: inline card `play.bankroll.empty` + **Reset bankroll** | n/a | Updates after settle (count-up) | n/a | n/a |
| Outcome pill | n/a | Hidden before settle | n/a | `outcome.*` with icon + text, same weight for every outcome | n/a | Split: each hand's pill appears as that hand settles |
| Hint chip | n/a | Hint off: hidden | Strategy unknown for the rules: `hint.unavailable` | `hint.text` | Outside a decision: hidden | n/a |
| Count chip | n/a | Count off: hidden. At shoe start: `0 / 0.0` | n/a | Updates when a card lands | n/a | Hole card is excluded until revealed (tooltip `count.holeExcluded`) |
| Rules chip | n/a | n/a | n/a | Shows the summary | Mid-round: lock icon + `rules.disabled.inRound` | n/a |

## Simulate screen

| Component | Loading | Empty | Error | Success | Disabled | Partial |
|---|---|---|---|---|---|---|
| Setup form | Worker initialising over 300ms: Run shows a spinner + `sim.loading.worker` | Never empty: prefilled defaults | Field invalid: inline `sim.error.hands` / `sim.error.bet` / `sim.error.seed`, and Run is disabled with the same reason | n/a | During a run: fields are read-only + `sim.disabled.running` | n/a |
| Run button | n/a | n/a | n/a | n/a | Invalid form: `sim.disabled.invalid`. Running: `sim.disabled.running` | n/a |
| Progress panel | Before the first progress message: indeterminate bar for at most 300ms, then determinate | Hidden when idle | Worker crash: `error.sim.crash`, partial results are kept if any hands finished. Retry run / Edit setup | 100%: `sim.done`, and Results open automatically (the user started the run, so this isn't unrequested navigation) | n/a | Stopped: `sim.stopped` → Results marked Partial |
| Tab badge | n/a | Hidden | Red-free error dot + `nav.badge.error` (aria label) | Results tab dot until visited | n/a | Percent while running |

## Results screen

| Component | Loading | Empty | Error | Success | Disabled | Partial |
|---|---|---|---|---|---|---|
| Summary + stats | Computing aggregates over 300ms: skeleton cards | No runs this session: `results.empty` + **Run your first simulation** (goes to Simulate) | Run failed with no data: `error.sim.noData` + Edit setup | Count-up reveal | n/a | Banner `results.partial` ("Partial: 42,300 of 100,000 hands. Wider uncertainty."), CI shown as is |
| EV ± CI | Skeleton | n/a | Too few hands for a CI (under 1,000, **ASSUMPTION**, Priya to confirm): show EV + `results.ci.tooFew` | `results.ev` + CI | n/a | Same, marked partial |
| Bankroll chart | Skeleton rectangle | n/a | Render error: `error.chart` + the table of values still shown | Draw-in once | n/a | Line ends at the stop point, labelled `results.partial.chart` |
| Betting-system note | n/a | Hidden for Flat | n/a | Always shown for non-flat systems | n/a | Shown |
| Add to compare | n/a | n/a | n/a | Toast `toast.addedCompare` | Already added: `compare.disabled.added`. 6 runs max: `compare.disabled.max` (**ASSUMPTION**) | Partial runs can be added, marked with a "Partial" tag |
| History list | n/a | `results.history.empty` | n/a | Lists runs, newest first | n/a | Partial runs tagged |

## Compare screen

| Component | Loading | Empty | Error | Success | Disabled | Partial |
|---|---|---|---|---|---|---|
| Compare table + chart | Skeleton | 0 runs: `compare.empty` + Run a simulation. 1 run: `compare.needTwo` + Run another | Run data missing: the row shows `error.compare.missing` + Remove | Table + overlaid chart. Overlap flag `compare.overlap` | n/a | Partial runs tagged, CI shown |

## Learn screen

| Component | Loading | Empty | Error | Success | Disabled | Partial |
|---|---|---|---|---|---|---|
| Strategy chart | Generated locally, no loading expected | n/a | No chart for these rules: `learn.chart.unavailable` + link to the closest default | Chart for the current rules, with a rules chip | n/a | n/a |
| Glossary | n/a | n/a | n/a | List | n/a | n/a |

## Global

| Component | Loading | Empty | Error | Success | Disabled | Partial |
|---|---|---|---|---|---|---|
| App shell | Initial load over 300ms: glass skeleton of the table (no splash screen) | n/a | Fatal error: `error.app` + Reload | n/a | n/a | n/a |
| Offline (navigator offline) | n/a | n/a | Play uses the offline deck (same banner). Simulate unaffected | n/a | Retry card service disabled: `error.api.offline` | n/a |
| Rules sheet | n/a | n/a | Invalid combination (if any per Lou): inline `rules.error.combo` | Apply → toast `toast.rulesApplied` | Mid-round (opened from Play): `rules.disabled.inRound` | n/a |
