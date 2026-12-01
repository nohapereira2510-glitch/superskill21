---
name: typescript
description: "TypeScript conventions for the lab, covering strict mode, typing patterns and module style. Use when writing or reviewing any TypeScript."
user-invocable: false
---

# TypeScript conventions

- `tsconfig`: `"strict": true`, `"noUncheckedIndexedAccess": true`, `"exactOptionalPropertyTypes": true`, `"verbatimModuleSyntax": true`.
- Use discriminated unions for events and outcomes (`type` field). Use exhaustive `switch` with a `never` check.
- Prefer `readonly` arrays and objects in engine state. Return new state rather than mutating it, except inside the simulator's hot loop, where documented mutation is allowed for speed.
- No `any`. Use `unknown` and narrow at boundaries (API responses are parsed and validated in ApiShoe).
- Use named exports only. One concept per file. Shared contract types come from Atlas's `interfaces`, imported rather than redefined.
- Money and units are `number` in units of the base bet, and never rounded inside the engine.
