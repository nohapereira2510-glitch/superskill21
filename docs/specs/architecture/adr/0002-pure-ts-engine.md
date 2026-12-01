# 0002. The engine is pure TypeScript, separate from the UI
Date: 2026-12-01 · Status: accepted

## Context
The same game logic must drive interactive play (one step at a time, animated) and the simulator (hundreds of
thousands of rounds in a worker). Results must be reproducible and testable in Node without a browser.

## Decision
`src/engine` (and `src/strategies`, `src/sim`) contain only pure TypeScript: no React, DOM, or Node imports, and no
`fetch` except `src/engine/shoe/api-shoe.ts`. The engine takes **commands** and returns **state + events**
(`step(state, command, shoe) → StepResult`); `createGame` wraps it for `useSyncExternalStore`. The shared contract is
`src/engine/types.ts`.

## Alternatives
- Game logic in React components/reducers: can't run in a worker without React; mixes timing with rules.
- A class-based engine with internal mutable state only: harder to snapshot and test; we still allow a mutable fast path
  internally later if benchmarks demand it.

## Consequences
- Engine tests run in Vitest's node environment, fast and deterministic.
- The UI cannot compute outcomes; it renders state and animates events (fewer desync bugs).
- Contract changes become explicit (ADR + notify Kai, Remy, Quinn).
- Immutable state costs some allocation per step in the simulator; measured, not assumed.
