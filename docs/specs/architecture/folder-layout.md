# Folder layout

Owner: Atlas · Date: 2026-12-01. Scaffolded today; files marked *(Kai)* or *(Remy)* are to be created by them.

```
/
├── index.html                  title "Blackjack Strategy Lab", mounts /src/main.tsx
├── package.json                exact-pinned deps; scripts dev/build/preview/test/test:watch/typecheck
├── .npmrc                      save-exact=true (keeps new deps pinned)
├── vite.config.ts              react + tailwind plugins, "@" → src, worker.format "es", outDir dist
├── vitest.config.ts            env node by default, passWithNoTests; UI tests opt into jsdom per file
├── tsconfig.json               solution file → tsconfig.app.json (src) + tsconfig.node.json (configs)
├── docs/specs/architecture/    this folder: architecture.md, interfaces.ts.md, folder-layout.md, adr/
├── tests/
│   ├── unit/                   optional cross-module tests (Quinn)
│   └── e2e/                    Playwright, later (Quinn); excluded from Vitest
└── src/
    ├── main.tsx                React root, imports the theme CSS
    ├── engine/                 PURE TS. No React, DOM, fetch (except shoe/api-shoe.ts), Node
    │   ├── types.ts            THE CONTRACT (Atlas)
    │   ├── index.ts            barrel (Kai)
    │   ├── score.ts            scoreHand (Kai)
    │   ├── legal.ts            legalActions (Kai)
    │   ├── state.ts            initialState (Kai)
    │   ├── step.ts             step: the round state machine (Kai)
    │   ├── game.ts             createGame: subscribe/dispatch wrapper (Kai)
    │   ├── bet.ts              clampBet (Kai)
    │   ├── rng.ts              mulberry32 + Fisher–Yates shuffle (Kai)
    │   ├── cards.ts            card factory: code → Card, image URLs (Kai)
    │   └── shoe/
    │       ├── local-shoe.ts   createLocalShoe (Kai)
    │       └── api-shoe.ts     createApiShoe: the ONLY network code (Kai)
    ├── strategies/             pure plug-ins (Kai)
    │   ├── index.ts            registries: STRATEGIES, BET_STRATEGIES, COUNT_SYSTEMS by id
    │   ├── play/               basic.ts, never-bust.ts, mimic-dealer.ts
    │   ├── betting/            flat.ts, martingale.ts, paroli.ts, one-three-two-six.ts, dalembert.ts, count-spread.ts
    │   ├── counting/           hi-lo.ts, counter.ts (createCounter)
    │   └── tables/             basic-strategy JSON per rule set (from Lou)
    ├── sim/                    (Kai)
    │   ├── index.ts            barrel
    │   ├── run-simulation.ts   runSimulation: plain async function, testable in Node
    │   ├── stats.ts            Welford accumulators, downsampling
    │   └── worker.ts           thin postMessage adapter; imports run-simulation only
    └── ui/                     React (Remy)
        ├── app/                App.tsx (placeholder today), screens: Play, Simulate, Results (lazy), Learn
        ├── components/         table, card, chip, action-bar, charts, glass primitives, shadcn-style ui/
        ├── hooks/              useGame, useSimulation, useEventQueue, useReducedMotion
        ├── lib/                utils.ts (cn) and other UI-only helpers
        └── theme/              index.css (@import "tailwindcss"), tokens from Iris
```

## Conventions
- Tests sit next to the code: `score.ts` → `score.test.ts`. UI tests start with `// @vitest-environment jsdom`.
- Imports use the `@/` alias across modules (`@/engine/types`), relative paths inside a module.
- Named exports only. One concept per file.
- Import direction: `ui → sim, strategies → engine → engine/types`. Never upward.
- Kai and Remy don't touch `package.json` or config files; new dependencies go through Atlas (ADR) so lockfile
  conflicts can't happen.
- The worker is created from the UI with
  `new Worker(new URL("../../sim/worker.ts", import.meta.url), { type: "module" })`. The app tsconfig uses the DOM lib;
  `self.onmessage` / `self.postMessage(msg)` type-check under it, so no separate worker tsconfig is needed.
