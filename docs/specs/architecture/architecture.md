# Architecture: Blackjack Strategy Lab (POC)

Owner: Atlas · Date: 2026-12-01 · Status: accepted for the first draft
Contract (source of truth for types): [`src/engine/types.ts`](../../../src/engine/types.ts) · Layout: [folder-layout.md](folder-layout.md) · Decisions: [adr/](adr/)

> Inputs read: `CLAUDE.md`, `knowledge/shared/`, `knowledge/atlas-architect/` (no user knowledge yet),
> `docs/deck-of-cards-api.md`, `docs/blackjack-plan.md`, and the wave-1 specs that landed while this was written:
> `product/poc-brief.md`, `rules/rules.md`, `rules/counting.md`, `rules/edge-cases.md`, `math/metrics.md`,
> `ux/states.md`. The contract follows Lou on rules semantics and Priya on metric names.

## 1. The picture

```
 ┌─────────────────────────── Browser (static SPA, Netlify) ───────────────────────────┐
 │                                                                                      │
 │  src/ui  (React)                                                                     │
 │  ┌──────────────┐  commands   ┌──────────────────────────────┐                       │
 │  │ Play screen  │────────────►│ useGame (hook)               │                       │
 │  │ table, chips │◄────────────│  Game = createGame(...)      │                       │
 │  │ action bar   │ state+events│  useSyncExternalStore        │                       │
 │  └──────┬───────┘             │  event queue -> animations   │                       │
 │         │                     └──────────────┬───────────────┘                       │
 │         │                                    │ sync calls                            │
 │         │                     ┌──────────────▼───────────────┐   ┌────────────────┐  │
 │         │                     │ src/engine (pure TS)         │   │ src/strategies │  │
 │         │                     │ step / legal / score / rng   │   │ basic, hi-lo,  │  │
 │         │                     │ Shoe ◄── LocalShoe | ApiShoe ─┼──►│ bet systems    │  │
 │         │                     └──────────────────────┬───────┘   └───────▲────────┘  │
 │         │                                            │ fetch (ApiShoe only)│          │
 │  ┌──────▼───────┐ postMessage  ┌───────────────────┐ │                    │          │
 │  │ Simulate /   │─────────────►│ Web Worker        │ │                    │          │
 │  │ Results      │◄─────────────│ src/sim/worker.ts │─┼── engine + LocalShoe + strategies
 │  │ (Recharts,   │ progress,    │ runSimulation()   │ │                               │
 │  │  lazy)       │ result       └───────────────────┘ │                               │
 │  └──────────────┘                                    │                               │
 └──────────────────────────────────────────────────────┼───────────────────────────────┘
                                                        ▼
                                         deckofcardsapi.com (play mode only, 2 calls per shoe)
```

Three rules hold the picture together:
1. **One engine, two drivers.** Play mode drives the engine one command at a time through `useGame`.
   The simulator drives the same engine in a tight loop inside a worker.
2. **Commands in, state and events out.** The UI never computes game results. It renders `GameState`
   and animates `GameEvent`s.
3. **Pure core.** `src/engine` and `src/strategies` import nothing from React, the DOM or Node.
   The only network code is `ApiShoe`, behind the `Shoe` interface.

## 2. Modules

| Module | Owner | Responsibility | May import |
|---|---|---|---|
| `src/engine/types.ts` | Atlas | The shared contract. Types + frozen constants only | nothing |
| `src/engine/` | Kai | Scoring, legal actions, the round state machine (`step`), `createGame`, RNG, bet clamping | `types.ts` |
| `src/engine/shoe/` | Kai | `LocalShoe` (seeded) and `ApiShoe` (Deck of Cards API, falls back to LocalShoe) | engine |
| `src/strategies/` | Kai | Playing strategies, bet systems, counting observers, JSON strategy tables | engine (types + `scoreHand`) |
| `src/sim/` | Kai | `runSimulation` (plain async function) and `worker.ts` (thin message adapter) | engine, strategies |
| `src/ui/` | Remy | Screens, components, hooks, theme | everything above (types + public functions), React libs |

Direction of imports is strictly `ui → sim/strategies → engine → types`. Nothing below `ui` imports from `ui`.
**Enforcement:** review rule for the POC (an ESLint boundary rule is listed under "didn't build").

## 3. Public engine API (what Kai implements)

All signatures are declared as function types at the bottom of `types.ts`, so implementations are written as
`export const createGame: CreateGameFn = (options) => { ... }` and the compiler holds them to the contract.

| Function | File | Signature |
|---|---|---|
| `createGame` | `src/engine/game.ts` | `(options: { rules: RuleSet; shoe: Shoe; bankroll: number }) => Game` |
| `Game.getState` | | `() => GameState` (stable reference between dispatches) |
| `Game.dispatch` | | `(command: GameCommand) => StepResult` |
| `Game.subscribe` | | `(listener: (state, events) => void) => () => void` |
| `initialState` | `src/engine/state.ts` | `(options: CreateGameOptions) => GameState` |
| `step` | `src/engine/step.ts` | `(state: GameState, command: GameCommand, shoe: Shoe) => StepResult` |
| `legalActions` | `src/engine/legal.ts` | `(state: GameState) => readonly Action[]` |
| `scoreHand` | `src/engine/score.ts` | `(cards: readonly Card[], fromSplit?: boolean) => HandValue` |
| `clampBet` | `src/engine/bet.ts` | `(bet: number, rules: RuleSet, bankroll: number) => number` |
| `mulberry32` | `src/engine/rng.ts` | `(seed: number) => Rand` |
| `createLocalShoe` | `src/engine/shoe/local-shoe.ts` | `(rules: RuleSet, rand: Rand) => Shoe` |
| `createApiShoe` | `src/engine/shoe/api-shoe.ts` | `(rules, fallbackRand, options?: { timeoutMs?, fetchFn? }) => Promise<ShoeInit>` |
| `createCounter` | `src/strategies/counting/counter.ts` | `(system: CountSystem, rules: RuleSet, options?: CountOptions) => Counter` |
| `runSimulation` | `src/sim/run-simulation.ts` | `(config: SimConfig, options?: { onProgress?, signal?, chunkSize? }) => Promise<SimResult>` |

Each module exposes a barrel (`src/engine/index.ts`, `src/strategies/index.ts`, `src/sim/index.ts`) that
re-exports its public functions. The UI imports only from barrels and `@/engine/types`.

`createGame(rules, shoe, rand)` from the brief became `createGame({ rules, shoe, bankroll })`: randomness lives
inside the shoe (the engine itself makes no random choices), and the engine needs the bankroll to decide whether a
double or split is affordable.

### Commands and resting phases

```
              deal(bet)                 insurance(take)           act(action)...
  betting ─────────────► [shuffle?] ─► insurance ──────────────► playerTurn ───────► roundOver
     ▲                     deal 4        (dealer shows A)          per hand, in order     │
     │                     peek ────────────────────────────────►  (skipped on natural    │
     │                                                              or dealer blackjack)  │
     └──────────────── deal(bet) from roundOver starts the next round ◄──────────────────┘
```

- The engine **rests** only in `betting`, `insurance`, `playerTurn` and `roundOver`. Dealing, the peek, dealer play
  and settlement run inside one `dispatch` and surface only as events. So a single `act({action:"stand"})` on the last
  hand returns `holeCardRevealed, cardDealt(dealer)…, dealerDone, handSettled…, roundSettled` in one batch.
- An invalid command returns `{ ok: false, error }`, the state is unchanged and no events are emitted. Never throws
  for user errors. It throws only for programming bugs. A shoe that runs dry mid-round reshuffles the discards only, with a `shuffle` event marked `midRound` (ADR 0006, EC-37).
- `legalActions` is computed in one place and stored in `state.legalActions`. The UI enables buttons from it;
  strategies receive it as `Decision.legal`.
- Shuffle check: on `deal`, if `shoe.needsShuffle()` (cards dealt ≥ `round(penetration × total)`, rules.md step 0)
  the engine calls `shoe.shuffle()` and emits `shuffle` (and `shoeFallback` if `ShuffleInfo.fallbackReason` is set)
  **before** `roundStarted`. The only mid-round shuffle is exhaustion (EC-37).
- Insurance stake is fixed at half the initial bet. Even money is "take insurance while holding a blackjack".

## 4. Engine to UI event flow

```
UI click ──► useGame.dispatch(cmd) ──► game.dispatch(cmd) ──► { state, events[] }
                                                   │
                     ┌─────────────────────────────┼──────────────────────────────┐
                     ▼                             ▼                              ▼
          useSyncExternalStore            animation queue (Remy)        observers: Counter (HUD),
          re-renders from state           plays events one by one        session stats, aria-live
          (always correct)                with Juno's durations          announcer
```

- **State is the truth, events are for presentation.** The table must render correctly from `GameState` alone
  (reload, reduced motion, skipped animations). Animations may lag state; they never decide anything.
- **Catch-up rule:** when a new command is dispatched while the queue still holds events, the queue fast-forwards
  (skips remaining animations) and renders the new state. Commands are never blocked by animations.
- **Hiding the hole card:** `holeCardDealt` carries no card. `dealer.holeRevealed` gates rendering of `dealer.cards[1]`.
- **Counting is an observer**, not engine logic: `Counter.observe(event, shoeRemaining)` tags `cardDealt` and
  `holeCardRevealed`, resets on `shuffle` (mid-round: then adds the tags of `seenOnTable`). `CountOptions`
  (`tcRounding` trunc|floor, `decksEstimate` exact|halfDeck) come from Lou's counting.md; `CountState.trueCount` is
  already rounded. The same counter code feeds the play-mode HUD and the simulator.

## 5. Shoe and the Deck of Cards API (ADR 0004, ADR 0006)

- The `Shoe` interface is **synchronous** for both implementations, so the engine has exactly one code path.
- `ApiShoe`: `new/shuffle/?deck_count=N` then one `draw/?count=<total>` loads the full shuffled order into memory.
  Images come from the API response. After each shuffle it **prefetches** the next order in the background
  (`<id>/shuffle/` + `draw/?count=<total>`), so the next `shuffle()` is a synchronous swap. 2 calls per shoe.
- Failure handling: 3 s timeout, `success:false`, 404 "Deck ID does not exist" (deck expired, create a new deck on
  the next prefetch), network error → shuffle locally with the fallback `Rand`, `ShuffleInfo.fallbackReason` set,
  engine emits `shoeFallback`. If the very first load fails, `createApiShoe` resolves with a `LocalShoe` and a
  `fallbackReason`; the game still starts.
- No piles. Hands live in `GameState` (ADR 0004). No overdraw risk: we always request exactly `remaining`.
- `LocalShoe` builds the same `Card` objects (image URL derived from the code, `aceDiamonds.png` special case),
  so the UI cannot tell the difference except via `state.shoe.source`.
- **Offline note:** in fallback mode card images still point at deckofcardsapi.com and may not load. The card
  component must render rank and suit as text when the image fails (Iris/Remy).

## 6. The Web Worker boundary (ADR 0003)

```
useSimulation (UI)                         src/sim/worker.ts                    runSimulation (pure)
  new Worker(new URL("../../sim/worker.ts", import.meta.url), { type: "module" })
  post {type:"run", runId, config} ───────► validate config ───────────────────► chunks of 50k rounds
                                            onProgress ◄──────────────────────── await setTimeout(0)
  ◄── {type:"progress", runId, progress}                                          between chunks
  post {type:"cancel", runId} ────────────► abortController.abort() ──────────► stops at chunk edge
  ◄── {type:"result", runId, result}       (stopReason "cancelled")
  ◄── {type:"error", runId, message}
  terminate() on unmount or after result
```

- Only plain data crosses the boundary (`SimConfig`, `SimProgress`, `SimResult`): strategies are referenced by
  id and looked up in registries inside the worker. `bankrollSeries` is downsampled to ≤ 1,000 points before posting.
- `runSimulation` knows nothing about workers. Vitest calls it directly in Node; benchmarks too.
- Every run uses `LocalShoe` + `mulberry32(config.seed)`. **Never the API.**
- Comparing strategies = several runs with the **same seed** (common random numbers). `useSimulation` queues them
  sequentially in one worker. Parallel workers are a later optimisation.
- Statistics stream with Welford's algorithm plus co-moments for ratio SEs (Priya's metrics.md); per-round results
  are not stored. Every EV field is an `Estimate { value, se, ci95 }`.
- **Bankroll in the sim is virtual credit** (metrics.md §4): the engine runs with `bankroll: Infinity`, the runner tracks
  `C_i` from `startingBankroll`, bets are clamped to table limits only, and `ruinRound` records where a real bankroll
  would have ended. The run never stops at ruin.
- Performance: the contract uses immutable `GameState`. If Kai's benchmark misses the throughput target
  (monte-carlo-simulation skill: 1M rounds/s in Node), Kai may add an internal mutable fast path behind the same
  `step` behaviour, recorded in an ADR. The observable contract does not change.

## 7. Data flow per mode

**Play:** `createApiShoe(rules, rand)` (await once) → `createGame({rules, shoe, bankroll})` → `useGame` exposes
`state`, `dispatch`, `events`. Optional "auto-play with a strategy" calls `strategy.decide(decision)` in the UI hook
and dispatches the result one step at a time (same as the simulator, just slow and visible).

**Simulate:** UI builds a `SimConfig` (seed, rounds, rules, strategyId, betStrategyId, countSystem, countOptions, startingBankroll) → worker →
`SimResult` → Results screen (lazy-loaded with Recharts). Results always show EV ± 95% CI and the hands count.

## 8. Cross-cutting

- **Determinism:** one `Rand` per run; `Math.random()` only to pick a default seed in the UI. Same seed + config =
  identical `SimResult` (Quinn tests this).
- **Money:** `number` units, never rounded in engine or sim. Formatting is a UI concern.
- **Persistence:** none, apart from optional `localStorage` for UI preferences (Remy's call).
- **Responsible gaming:** education only, no real money, no accounts (Morgan/Juno own the copy).
- **Netlify requirements for Skye:** static build, `npm run build`, publish `dist`, Node ≥ 22.12, SPA fallback
  `/* /index.html 200` only if Remy adds URL routing. No functions, no env vars, no secrets.

## 9. What we deliberately didn't build

- **No server, no Netlify Functions, no Blobs, no database, no accounts** (ADR 0005). Shared results or
  leaderboards would need an ADR.
- **No API piles** and no per-card API calls (ADR 0004, 0006).
- **No async engine.** One synchronous engine; ApiShoe hides the network (ADR 0006).
- **No global state library** (Redux/Zustand). `useSyncExternalStore` over `Game` is enough.
- **No router library** for now. Tab state is enough; add one only if deep links become a requirement.
- **No parallel worker pool** and no SharedArrayBuffer (would need COOP/COEP headers).
- **No WASM or mutable fast path** until a benchmark proves we need it.
- **No ESLint import-boundary tooling** in the scaffold; boundaries are a review rule for the POC.
- **No `npx shadcn` registry setup** (registry unreachable from the build container). Remy hand-writes shadcn-style
  components on the installed Radix primitives, `cva`, `clsx`, `tailwind-merge` and `cn()`.
- **No KO / Omega II, no Illustrious 18 in the contract yet.** `CountSystemId` is `"hi-lo"` only; widening it is a
  one-line ADR when Lou and Priya ask.
- **No custom insurance amount, no side bets, no multi-seat tables.**
