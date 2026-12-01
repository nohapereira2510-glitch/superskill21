---
name: web-workers
description: "Run the simulator off the main thread with typed messages, progress and cancel. Use when implementing or consuming the simulation worker."
user-invocable: false
---

# Web Workers

- Create the worker with Vite: `new Worker(new URL("./worker.ts", import.meta.url), { type: "module" })`.
- **Messages (typed unions):**
  - In: `{ type: "run", config: SimConfig }` · `{ type: "cancel" }`
  - Out: `{ type: "progress", handsDone, evSoFar, seSoFar }` (about every 50k hands, or 100ms) · `{ type: "result", result: SimResult }` · `{ type: "error", message }`
- Run in chunks, for example 50k hands per chunk, then yield with `setTimeout(0)`, so `cancel` messages can be processed.
- Send only plain data (structured clone). Downsample bankroll series to ≤ 1,000 points before posting.
- The UI hook (`useSimulation`) owns the worker's lifetime: create it on run, terminate it on unmount or cancel.
- The simulator core is a plain function, so Vitest and Node benchmark tests can call it without a worker.
