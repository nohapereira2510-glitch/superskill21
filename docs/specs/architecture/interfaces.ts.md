# Interface contracts

Owner: Atlas · Date: 2026-12-01

The contract is **real code**: [`src/engine/types.ts`](../../../src/engine/types.ts). This page explains it; if the
two ever disagree, `types.ts` wins and this page is a bug.

## What's in it

| Group | Types | Consumers |
|---|---|---|
| Cards | `Rank`, `Suit`, `CardCode`, `CardPoints`, `Card`, `HandValue`, `RANKS`, `SUITS` | everyone |
| Rules | `RuleSet`, `DoubleRule`, `SurrenderRule`, `DEFAULT_RULES` | engine, strategies, sim, settings UI |
| Shoe | `Rand`, `Shoe`, `ShoeSource`, `ShuffleInfo`, `ShoeInit` | engine, sim |
| Game | `Action`, `Hand`, `DealerHand`, `Phase`, `InsuranceState`, `GameState` | engine, UI |
| Commands | `DealCommand`, `InsuranceCommand`, `ActCommand`, `GameCommand`, `GameError(Code)` | UI, sim → engine |
| Events | `GameEvent`, `GameEventType`, `HandOutcome`, `HandDoneReason` | engine → UI, counter, stats |
| Results | `HandSettlement`, `RoundResult` | bet policies, sim, UI |
| Counting | `CountSystem`, `CountSystemId`, `CountState`, `Counter`, `CountOptions`, `TcRounding`, `DecksEstimate`, `DEFAULT_COUNT_OPTIONS` | strategies, sim, UI HUD |
| Strategies | `Strategy`, `Decision`, `InsuranceDecision`, `BetStrategy`, `BetPolicy`, `BetContext` | strategies, sim, UI |
| Simulation | `SimConfig`, `SimProgress`, `SimResult`, `Estimate`, `HandRates`, `RoundRates`, `BankrollStats`, `BankrollPoint`, `TrueCountBucket`, `SimStopReason` | sim, UI |
| Worker | `SimWorkerRequest`, `SimWorkerResponse` | worker, `useSimulation` |
| API | `CreateGameFn`, `StepFn`, `LegalActionsFn`, `ScoreHandFn`, `CreateLocalShoeFn`, `CreateApiShoeFn`, `CreateCounterFn`, `ClampBetFn`, `RunSimulationFn`, `Game`, `StepResult` | Kai implements, Remy calls |

## Refinements over the starting sketch (interface-contracts skill)

| Change | Why |
|---|---|
| `Shoe.draw()` is sync only; `shuffle()` returns `ShuffleInfo` | One engine code path; ApiShoe buffers the shoe (ADR 0006) |
| `Card.points` is `CardPoints` with Ace = 1; `image` is required | Scoring adds 10 for soft; LocalShoe builds image URLs, so it's always present |
| `"insurance"` removed from `Action`; separate `InsuranceCommand` and `Strategy.takeInsurance` | Insurance is a yes/no side bet, not a hand action; keeps `legalActions` simple |
| Face-down card is `holeCardDealt` with no card | Observers (counter, announcer) can't leak or count the hole card early |
| Added events `turnStarted`, `handSplit`, `handDone`, `insuranceOffered/Resolved`, `dealerPeeked`, `dealerDone`, `roundSettled` | UI animation and screen-reader announcements need them; sim stats read `roundSettled` |
| `BetStrategy` is a descriptor with `create(rules) → BetPolicy` (`nextBet`, `record`) | Progressions need memory (streaks); a fresh policy per run keeps results deterministic without storing full history |
| `CountState` gains `system`, `rawTrueCount`; `trueCount` is rounded per `CountOptions` (`tcRounding`, `decksEstimate`); `Counter` observer type added | Lou's counting.md §3; counting is an event observer shared by HUD and sim |
| `Shoe.shuffle(keepOut?)`; `shuffle` event gains `midRound`, `seenOnTable` | Lou's EC-37: mid-round exhaustion reshuffles discards only and re-seeds the count |
| `SimConfig.hands` → `rounds`, `strategy` → `strategyId`, `startingBankroll`, `countSystem`, `countOptions` | Stats are per round; functions can't cross the worker boundary; ruin never stops a run (Priya) |
| `SimResult` reshaped to Priya's metrics.md names: every EV is an `Estimate {value, se, ci95}` (`evPerHand`, `evPer100`, `evPerUnitBet`, `evPerUnitWagered`), `handRates` vs `roundRates`, `BankrollStats` (drawdown, `ruinRound`, min/max-downsampled curve), `evByTrueCount` buckets clamped −5..+6 | Honest comparisons; no EV without its SE |
| Worker messages carry `runId` | Ignore late messages from a cancelled run |

## Change process
Any change to an exported type: ADR in `adr/`, bump nothing silently, notify Kai, Remy and Quinn.
Kai may add **internal** types inside his modules freely.

## Open points for other specs
- **CONFLICT (Morgan vs Lou), flagged not resolved:** poc-brief says insurance is *not offered* in the draft and the
  Martingale table max is 500 units; rules.md defaults are `insurance: true`, `tableMax: 100`. `DEFAULT_RULES` follows
  Lou (rules authority). The draft UI/sim presets can override either field without a contract change.
- **CONFLICT (Priya vs Lou), flagged:** EV-by-TC buckets: Priya assumed floor, Lou defaults to trunc. The contract
  buckets with `countOptions.tcRounding`, which is what Priya's own note asks for.
- **OPEN QUESTION (Morgan/Juno):** a "stop at ruin" mode. Not in the contract (runs never stop at ruin).
