# Journey map

Owner: Juno (UX). Status: first draft. The personas are in `personas.md`. The emotion scale runs from −2 to +2 (**ASSUMPTION**: estimated, not measured).

| Stage | User goal | Actions | Touchpoints | Emotion | Pain points | Opportunities | Metric |
|---|---|---|---|---|---|---|---|
| **Arrive** | Work out what this is | Land on the app | Play tab (default), disclaimer line, rules chip | 0 | "Is this gambling?" "Where do I start?" | Open straight onto a ready table with a default bet. A one-line disclaimer, no modal wall | Time to first Deal press (target under 30s) |
| **Understand** | Get oriented | Scan the table, hover the chip and buttons | Rules chip, shortcut tooltips, Learn tab | 0 to +1 | Jargon (S17, DAS, 3:2) | Tooltips on first sight. The rules chip opens a plain-language summary | Tooltip opens, Learn visits |
| **First hand** | Play and see what happens | Bet, Deal, Hit/Stand | Chip tray, cards, action bar, outcome pill | +1 (peak) | Unclear whose turn it is. Unsure why Double is greyed out | A satisfying deal stagger. Reasons on disabled buttons. A calm, symmetrical outcome | Hands finished, disabled-reason views |
| **Try a strategy** | Learn the right play | Turn on Hint, compare it with their own choice | Hint chip, strategy chart | +1 | A hint that feels like a scolding | A neutral hint with a one-line "why". A link to the chart cell | Hint toggles |
| **Run a simulation** | Test an idea at scale | Choose strategy, system, hands, Run | Simulate form, rules chip, progress panel | −1 (valley: setup, waiting) | Too many options. Waiting with no feedback | Sensible presets. A live progress bar with hands/s and a running EV. Stop at any time and keep partial results | Time from setup to finish (target under 2 min), cancel rate |
| **Read the results** | Understand what the numbers mean | Read EV ± CI, the chart, compare runs | Results, Compare | +2 (peak: insight, not winning) | Statistics overload. Mistaking a lucky run for an edge | A count-up reveal. A plain-language summary sentence. CI always shown. A note that betting systems don't change EV | Compare usage, explanation opens |
| **Return** | Continue an experiment | Come back, rerun with tweaks | Session history, saved rules (localStorage) | +1 | Settings lost | Remember the last rules and sim setup. "Duplicate and edit" on a run | Return visits, reruns |

## Top 5 opportunities (ranked)
1. **Disabled actions always explain themselves** (tooltip and live region). Turns confusion into learning. Highest frequency.
2. **The simulation wait becomes a show of progress**: live hands/s, a running EV that visibly settles, and Stop with partial results. Smooths the deepest valley.
3. **The results reveal leads with a plain-language sentence** ("Over 100,000 hands this strategy lost 0.52 units per 100 hands, ± 0.31"), then counts up. The designed peak is insight.
4. **Post-first-hand bridge**: one dismissible prompt, "Want to see how this plays over 100,000 hands?". It links Play to Simulate without pressure and appears once.
5. **Symmetrical, fast outcomes, plus a Deal speed preference** (Normal / Fast / Instant). Keeps the 100th hand as pleasant as the 1st, without hype.
