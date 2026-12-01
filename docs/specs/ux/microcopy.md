# Microcopy

Owner: Juno (UX). Status: first draft. Voice: a **calm, knowledgeable mentor**. Short, specific, friendly. Buttons start with a verb. Always **units** (never currency, never "$", "cash", "win big", "jackpot"). No near-miss language ("so close"), no "one more hand", no urgency.
Placeholders use `{curly}`. Numbers use the user's locale, with a true minus sign (−) and tabular figures.
**Morgan** may refine the wording of the product messages. **Lou/Priya** must check the explanation texts for accuracy.

## Disclaimer and About
| Key | Text | Context |
|---|---|---|
| `disclaimer.short` | For learning and strategy testing only. No real money, no prizes. | Under the table, Simulate footer, Results footer. Links to About |
| `disclaimer.long` | Blackjack Strategy Lab is an educational tool. It uses practice units, not money, and nothing here can be won, bought or cashed out. Results show long-run averages: every strategy shown here still loses over time unless the rules or a counting method give the player an edge, and even then, short-run swings are large. If gambling is causing you problems, please reach out to a local support service. | About page |
| `about.data` | Card images and online shuffling come from the Deck of Cards API (deckofcardsapi.com). When it's unavailable, the lab uses its own offline deck. Simulations always use the offline deck. | About |

## Navigation
| Key | Text | Context |
|---|---|---|
| `nav.play` | Play | Tab |
| `nav.simulate` | Simulate | Tab |
| `nav.results` | Results | Tab |
| `nav.learn` | Learn | Tab |
| `nav.about` | About | Link |
| `nav.badge.running` | Simulation running, {percent}% | aria-label on the Simulate tab badge |
| `nav.badge.done` | New results | aria-label on the Results dot |
| `nav.badge.error` | Simulation stopped with an error | aria-label |

## Play: table and status
| Key | Text | Context |
|---|---|---|
| `play.empty.table` | Place a bet and press Deal. | Empty table |
| `play.loading.shoe` | Shuffling the shoe… | Deal spinner (over 300ms) |
| `play.dealer` | Dealer | Hand label |
| `play.you` | You | Hand label |
| `play.handOf` | Hand {n} of {total} | Split label |
| `play.total.soft` | Soft {n} | Total badge |
| `play.total.hard` | {n} | Total badge (hard totals show only the number, with aria-label "Hard {n}") |
| `play.total.bust` | Bust | Total badge |
| `play.total.blackjack` | Blackjack | Total badge |
| `play.bankroll` | Practice bankroll: {units} units | Toolbar |
| `play.bankroll.empty` | Your practice bankroll is at 0 units. Reset it to keep practising. | Inline card |
| `play.bankroll.reset` | Reset bankroll | Button |
| `play.bankroll.resetConfirm` | Reset practice bankroll to {default} units? | Popover |
| `shoe.online` | Online deck | Shoe indicator |
| `shoe.offline` | Offline deck | Shoe indicator |
| `shoe.penetration` | {percent}% of the shoe dealt | Tooltip on the penetration bar |
| `card.faceDown` | Face-down card | Alt text |
| `card.alt` | {rank} of {suit} | Alt text, e.g. "Queen of hearts" |
| `status.yourTurn` | Your turn. {handTotal} against dealer {upcard}. | Live region + status line |
| `status.dealerPeek` | Dealer checks for blackjack… | Status line |
| `status.noDealerBj` | No dealer blackjack. Your turn. | Status line |
| `status.dealerBj` | Dealer has blackjack. | Status line |
| `status.dealerTurn` | Dealer plays. | Status line |
| `status.dealerFinal` | Dealer has {total}. | Live region |
| `status.dealerBust` | Dealer busts with {total}. | Live region |
| `live.cardDealt` | {to}: {card}. Total {total}. | Polite live region (dealer face-down: "Dealer: face-down card.") |

## Play: actions and shortcuts
| Key | Text | Context |
|---|---|---|
| `action.deal` | Deal | Primary button, shortcut N |
| `action.hit` | Hit | Shortcut H |
| `action.stand` | Stand | Shortcut S |
| `action.double` | Double | Shortcut D |
| `action.split` | Split | Shortcut P |
| `action.surrender` | Surrender | Shortcut R |
| `action.shortcutHint` | {action} ({key}) | Tooltip on enabled buttons, e.g. "Hit (H)" |
| `bet.clear` | Clear bet | Button |
| `bet.same` | Same bet | Button (restores the last bet, never auto-deals) |
| `bet.total` | Bet: {units} units | Bet circle |
| `insurance.prompt` | Dealer shows an Ace. Take insurance? | Insurance panel |
| `insurance.promptEvenMoney` | Dealer shows an Ace. Take even money? | Player has blackjack (Lou to confirm) |
| `insurance.take` | Take insurance (I) | Button |
| `insurance.decline` | No insurance (X) | Button |
| `insurance.cost` | Costs {units} units. Pays 2:1 if the dealer has blackjack. | Panel helper |

## Disabled reasons (tooltip + live region)
| Key | Text |
|---|---|
| `action.disabled.notYourTurn` | Wait for your turn. |
| `action.disabled.insurancePending` | Choose insurance first. |
| `action.disabled.splitAces` | Split aces get one card each. |
| `action.disabled.double.twoCards` | Double is only allowed on your first two cards. |
| `action.disabled.double.totalRule` | These rules allow doubling only on 9, 10 or 11. |
| `action.disabled.double.noDas` | These rules don't allow doubling after a split. |
| `action.disabled.double.bankroll` | Not enough practice units to double. |
| `action.disabled.split.notPair` | Split needs two cards of the same rank. |
| `action.disabled.split.maxHands` | You've reached the maximum of {max} hands. |
| `action.disabled.split.resplitAces` | These rules don't allow re-splitting aces. |
| `action.disabled.split.bankroll` | Not enough practice units to split. |
| `action.disabled.surrender.off` | Surrender is off in these rules. |
| `action.disabled.surrender.firstDecision` | Surrender is only allowed as your first decision. |
| `action.disabled.deal.inRound` | Finish this hand first. |
| `action.disabled.deal.betRange` | Bet between {min} and {max} units to deal. |
| `bet.disabled.inRound` | Bets are locked during a hand. |
| `bet.error.max` | The table maximum is {max} units. |
| `bet.error.bankroll` | That's more than your practice bankroll. |
| `rules.disabled.inRound` | Finish this hand to change rules. |

## Outcomes (equal weight, each paired with an icon)
| Key | Text | Context |
|---|---|---|
| `outcome.win` | Win +{net} | Pill |
| `outcome.loss` | Loss −{net} | Pill |
| `outcome.push` | Push 0 | Pill |
| `outcome.blackjack` | Blackjack +{net} | Pill |
| `outcome.bust` | Bust −{net} | Pill |
| `outcome.surrender` | Surrendered −{net} | Pill |
| `outcome.insurance` | Insurance {sign}{net} | Secondary line under the pill |
| `outcome.roundNet` | Round: {sign}{net} units | Round summary (focus target) |
| `live.outcome` | Hand {n}: {outcome}, {sign}{net} units. Bankroll {units}. | Live region |

## Hint and count
| Key | Text | Context |
|---|---|---|
| `toolbar.hint` | Hint | Toggle |
| `toolbar.count` | Count | Toggle |
| `toolbar.speed` | Deal speed | Segmented: Normal · Fast · Instant |
| `hint.text` | Basic strategy: {action}. {reason} | Hint chip. {reason} is a one-liner supplied per cell (Lou) |
| `hint.reason.example` | 16 against a 10 is a tough spot. Hitting busts often, but standing loses more. | Example reason |
| `hint.matched` | You played the basic-strategy move. | Optional neutral feedback after an action (no praise inflation) |
| `hint.differed` | Basic strategy would {action} here. | Optional neutral feedback (no "wrong") |
| `hint.unavailable` | No hint for these rules yet. | Hint chip |
| `count.running` | Running {n} | Count chip |
| `count.true` | True {n} | Count chip (1 decimal) |
| `count.holeExcluded` | The dealer's face-down card isn't counted until it's revealed. | Tooltip |

## Toasts and banners
| Key | Text |
|---|---|
| `toast.shuffle` | Shuffling a new shoe. Count reset to 0. |
| `toast.rulesApplied` | New rules. Fresh shoe shuffled. |
| `toast.addedCompare` | Added to compare ({n} runs). |
| `error.api.fallback` | Card service unavailable. Switched to the offline deck. Your hand and bankroll are unchanged. |
| `error.api.retry` | Retry card service |
| `error.api.retrying` | Trying the card service… |
| `error.api.retryFailed` | Still unavailable. You're on the offline deck, which plays the same. |
| `error.api.restored` | Online deck restored. New shoe shuffled. |
| `error.api.offline` | You're offline. The offline deck works without a connection. |
| `error.engine` | Something went wrong with this hand. It was cancelled and your bet returned. |
| `error.app` | The lab hit an unexpected problem. Reload to start again. Your saved rules are kept. |
| `common.dismiss` | Dismiss |
| `common.reload` | Reload |

## Rules sheet
| Key | Text | Context |
|---|---|---|
| `rules.title` | Table rules | Sheet title |
| `rules.chip` | {decks}D · {soft17} · {payout} · {das} | Chip, e.g. "6D · S17 · 3:2 · DAS" |
| `rules.chip.custom` | Custom for this run | Simulate override tag |
| `rules.decks` | Decks | 1 / 2 / 6 / 8 |
| `rules.penetration` | Shuffle point | "Reshuffle after {percent}% dealt" |
| `rules.soft17` | Dealer on soft 17 | Stands (S17) / Hits (H17) |
| `rules.payout` | Blackjack pays | 3:2 / 6:5 |
| `rules.double` | Double on | Any two cards / 9–11 only |
| `rules.das` | Double after split | Toggle |
| `rules.maxHands` | Max hands after splits | Select |
| `rules.resplitAces` | Re-split aces | Toggle |
| `rules.hitSplitAces` | Hit split aces | Toggle |
| `rules.surrender` | Surrender | None / Late |
| `rules.insurance` | Offer insurance | Toggle |
| `rules.tableLimits` | Table limits | Min / max in units |
| `rules.houseEdge` | House edge with basic strategy: about {edge}% | Live estimate (source: Priya/Lou) |
| `rules.apply` | Apply rules | Primary |
| `rules.reset` | Reset to defaults | Secondary |
| `rules.cancel` | Cancel | Secondary |
| `rules.error.combo` | {explanation} | Lou to define any invalid combos |

## Simulate
| Key | Text | Context |
|---|---|---|
| `sim.title` | Simulate | Heading |
| `sim.strategy` | Playing strategy | Picker |
| `sim.betting` | Betting system | Picker |
| `sim.counting` | Counting system | Shown for count-based spreads |
| `sim.hands` | Hands to play | Presets 10,000 · 100,000 · 1,000,000 · Custom |
| `sim.advanced` | Advanced | Collapsible |
| `sim.bankroll` | Starting bankroll (units) | Field |
| `sim.baseBet` | Base bet (units) | Field |
| `sim.seed` | Seed (optional) | Field. Helper: "Use the same seed to repeat a run exactly." |
| `sim.whatTests` | Tests {strategy} with {system} over {hands} hands. | Live line |
| `sim.run` | Run simulation | Primary |
| `sim.stop` | Stop | Progress panel |
| `sim.progress` | {done} / {total} hands · {rate} hands/s · about {eta} left | Progress text |
| `sim.runningEv` | Current EV: {ev} ± {ci} per hand | Progress panel (settles as hands grow) |
| `sim.runningEvHelp` | The range narrows as more hands are played. | Helper under the running EV |
| `sim.loading.worker` | Preparing the simulator… | Spinner |
| `sim.done` | Done. {total} hands in {seconds}s. | Status |
| `sim.stopped` | Stopped at {done} hands. | Status |
| `sim.disabled.running` | A simulation is already running. Stop it or wait for it to finish. | Disabled reason |
| `sim.disabled.invalid` | Fix the highlighted fields to run. | Disabled reason |
| `sim.error.hands` | Choose between 1,000 and 10,000,000 hands. | Field (limits: **ASSUMPTION**, Atlas/Priya) |
| `sim.error.bet` | Base bet must be within the table limits ({min}–{max} units). | Field |
| `sim.error.seed` | Use whole numbers only. | Field |
| `error.sim.crash` | The simulation stopped unexpectedly after {done} hands. Results so far are saved. | Error panel |
| `error.sim.noData` | The simulation stopped before any hands finished. Check the setup and try again. | Error panel |
| `sim.retry` | Retry run | Button |
| `sim.edit` | Edit setup | Button |

## Results and Compare
| Key | Text | Context |
|---|---|---|
| `results.summary` | Over {hands} hands, {strategy} with {system} {verb} {abs} units per 100 hands (± {ci}). | Lead sentence. {verb} = "lost" / "gained" / "broke even", neutral either way |
| `results.ev` | EV per hand | Stat label |
| `results.ev100` | EV per 100 hands | Stat label |
| `results.ci` | 95% confidence interval | Stat sub-label |
| `results.houseEdgeContext` | Expected for these rules with basic strategy: about {edge}%. | Context line |
| `results.rates` | Win {w}% · Loss {l}% · Push {p}% · Blackjack {bj}% · Bust {b}% | Rates row |
| `results.stdev` | Standard deviation per hand | Stat label |
| `results.ror` | Risk of ruin with {bankroll} units | Stat label |
| `results.byCount` | EV by true count | Chart title (counting runs) |
| `results.chart` | Bankroll over hands (units) | Chart title |
| `results.partial` | Partial: {done} of {total} hands. Fewer hands means wider uncertainty. | Banner |
| `results.partial.chart` | Stopped here | Chart end label |
| `results.ci.tooFew` | Too few hands for a reliable range. Try at least 1,000. | Replaces the CI |
| `results.note.bettingSystems` | Betting systems change how much you bet, not the odds of each hand. Your EV per unit wagered stays the same as flat betting. What changes is the size of the swings and your risk of running out. | Always shown for non-flat systems |
| `results.note.luck` | A positive result on a negative-EV strategy is short-run variance. Check whether the range includes zero. | Shown when net > 0 but the EV CI includes or sits below 0 |
| `results.addCompare` | Add to compare | Primary |
| `results.runAnother` | Run another | Secondary |
| `results.duplicate` | Duplicate and edit | Secondary |
| `results.empty` | No results yet. Run a simulation to see EV, outcome rates and a bankroll chart here. | Empty state |
| `results.emptyCta` | Run your first simulation | Button |
| `results.history` | This session | History heading |
| `results.history.empty` | Runs from this session will be listed here. | Empty history |
| `results.tag.partial` | Partial | Tag |
| `error.chart` | The chart couldn't be drawn. The numbers above are still correct. | Chart error |
| `compare.title` | Compare runs | Heading |
| `compare.empty` | Add runs from Results to compare them side by side. | Empty |
| `compare.needTwo` | Add one more run to compare. | 1 run |
| `compare.overlap` | These ranges overlap. The difference may be noise. Try more hands. | Flag |
| `compare.diff` | What's different | Setup-diff heading |
| `compare.remove` | Remove | Row action |
| `compare.clear` | Clear compare | Toolbar |
| `compare.disabled.added` | This run is already in compare. | Disabled reason |
| `compare.disabled.max` | Compare holds up to 6 runs. Remove one to add another. | Disabled reason |
| `error.compare.missing` | This run's data is no longer available. | Row error |

## Explanations (tooltips and glossary; Lou/Priya to verify)
| Key | Text |
|---|---|
| `explain.ev` | **EV (expected value):** the average result per hand over the long run, in units. −0.005 means you'd expect to lose about half a unit every 100 one-unit hands. |
| `explain.ci` | **95% confidence interval:** the range the true EV very likely falls in, given the hands played. More hands means a narrower range. |
| `explain.houseEdge` | **House edge:** the casino's average advantage, as a percentage of each bet. An edge of 0.5% means losing about 0.5 units per 100 units bet, on average. |
| `explain.trueCount` | **True count:** the running count divided by the number of decks left. A higher true count means more tens and aces remain, which slightly favours the player. |
| `explain.runningCount` | **Running count:** a tally of cards seen. In Hi-Lo, 2–6 add 1, 7–9 add 0, and tens and aces subtract 1. |
| `explain.softHand` | **Soft hand:** a hand where an Ace counts as 11 without busting, like Ace-6 (soft 17). |
| `explain.s17h17` | **S17 / H17:** whether the dealer stands or hits on soft 17. H17 is slightly worse for the player. |
| `explain.das` | **DAS:** double after split, meaning you may double on a hand created by splitting. |
| `explain.penetration` | **Penetration:** how much of the shoe is dealt before reshuffling. Deeper penetration helps counting. |
| `explain.riskOfRuin` | **Risk of ruin:** the chance of losing the whole starting bankroll with this strategy and bet size. |
| `explain.stdev` | **Standard deviation:** how much results swing from hand to hand. Bigger swings need a bigger bankroll. |
| `explain.surrender` | **Late surrender:** give up half your bet after the dealer checks for blackjack. |
| `explain.insurance` | **Insurance:** a side bet that the dealer has blackjack, offered when they show an Ace. Basic strategy declines it. |

## Onboarding
| Key | Text | Context |
|---|---|---|
| `onboarding.deal` | Press Deal, or N on your keyboard, to start a hand. | Coach mark 1 |
| `onboarding.hint` | Not sure? Turn on Hint to see the basic-strategy move and why. | Contextual tip at the first hard decision |
| `onboarding.bridge.title` | Want to see how this plays over 100,000 hands? | Bridge card after the first hand |
| `onboarding.bridge.cta` | Try a simulation | Button → Simulate |
| `onboarding.bridge.dismiss` | Not now | Button |
| `onboarding.gotIt` | Got it | Coach mark |
| `onboarding.skipAll` | Skip tips | Coach mark |
| `learn.tour` | Take the 3-step tour | Learn |
| `learn.tour.1` | Play: practise hands with optional hints. | Tour step |
| `learn.tour.2` | Simulate: run thousands of hands with a strategy and betting system. | Tour step |
| `learn.tour.3` | Results: read EV with its uncertainty, and compare runs. | Tour step |
| `learn.chart.title` | Basic strategy for {rulesChip} | Learn |
| `learn.chart.unavailable` | No chart for these exact rules yet. Showing the closest default. | Learn |
| `learn.glossary` | Glossary | Learn |
