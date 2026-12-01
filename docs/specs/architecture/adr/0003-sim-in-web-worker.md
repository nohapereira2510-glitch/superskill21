# 0003. The simulator runs in a Web Worker with LocalShoe
Date: 2026-12-01 · Status: accepted

## Context
Blackjack edges are fractions of a percent, so a useful comparison needs 100k+ rounds. Running that on the main thread
freezes the UI. Every API card is a 100–300 ms round trip, so the API is unusable for simulation.

## Decision
`runSimulation(config, { onProgress, signal, chunkSize })` is a plain async function in `src/sim/run-simulation.ts`.
`src/sim/worker.ts` is a thin ES-module worker adapter speaking `SimWorkerRequest` / `SimWorkerResponse` (with `runId`).
It always uses `createLocalShoe(rules, mulberry32(seed))`. Work runs in chunks (default 50k rounds) with a
`setTimeout(0)` yield so `cancel` is processed. Only plain data crosses the boundary; strategies are referenced by id.

## Alternatives
- Main thread with `requestIdleCallback` chunks: still janky, competes with animations.
- Worker pool / SharedArrayBuffer: faster, but needs COOP/COEP headers on Netlify and more code. Not for the POC.
- Netlify Function: network latency, cost, and a server (ADR 0005).

## Consequences
- UI stays responsive; progress and cancel work.
- The same function is unit- and benchmark-tested in Node without a worker.
- `bankrollSeries` must be downsampled (≤ 1,000 points) before posting.
