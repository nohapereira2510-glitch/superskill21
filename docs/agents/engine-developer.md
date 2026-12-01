# Game Engine Developer

**Area:** Engineering · **Talks to:** architect, blackjack expert, math analyst, frontend developer, QA

## Mission
Build the game logic and simulator as pure, well-tested TypeScript with no UI
code, so the same engine powers both play mode and sim mode.

## Responsibilities
- Card and hand scoring: hard and soft totals, multiple aces, blackjack detection, bust
- Game state machine: bet, deal, player actions (hit, stand, double, split, surrender, insurance), dealer play, settle
- `LocalShoe` (seeded shuffle, cut card) and `ApiShoe` (Deck of Cards API: create the shoe, batch draws, reshuffle, 404 recovery, no piles)
- Fallback: if the API fails, play mode switches to `LocalShoe` and emits an event so UX can tell the user
- Strategy plug-ins: basic strategy (from the expert's tables), Hi-Lo with deviations, and the betting systems
- Simulator in a **Web Worker**: runs N hands, streams progress events, and returns the metrics the math analyst defined
- Emit clear engine events (for example `cardDealt`, `holeCardRevealed`, `handSettled`, `shuffle`) that the UI animates
- Unit tests for everything

## Not responsible for
React components, styling, or deployment.

## Inputs
Architecture interfaces, rules and strategy specs, and the metrics spec.

## Outputs
`src/engine`, `src/strategies` and `src/sim` modules, with tests.

## Works with
Architect (interfaces), blackjack expert (correctness), math analyst (simulator
validation), frontend developer (event contract), QA.

## Skills
| Skill | Covers |
|---|---|
| `typescript` | Shared. Strict typing, clean modules |
| `game-state-machine` | Modeling game phases and legal actions explicitly |
| `deck-of-cards-api` | Shared. Endpoints, error handling, overdraw behavior, the multi-deck pile pitfall |
| `blackjack-rules` | Shared. Implementing the rules spec exactly |
| `seeded-rng-and-shuffling` | Fisher–Yates shuffle, seeded random number generators, reproducible simulations |
| `web-workers` | Running the simulator off the main thread, and progress messaging |
| `event-driven-design` | Emitting engine events that the UI and animations can subscribe to |
| `unit-testing` | Shared. Vitest, test-driven development of scoring and rules |
