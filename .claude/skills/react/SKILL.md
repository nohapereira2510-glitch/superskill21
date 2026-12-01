---
name: react
description: "React conventions for the lab, covering components, hooks, state and render performance. Use when writing or reviewing React code."
user-invocable: false
---

# React conventions

- Function components and hooks only. One component per file under `src/ui/components/`. Screens live in `src/ui/app/`.
- **Data flow:** read game state from `useGame()`, send commands through `dispatch`. Components never compute game logic (scores, payouts, legality). That comes from the engine.
- **Composition:** small presentational components (`<PlayingCard>`, `<HandTotal>`, `<ChipStack>`, `<Glass>`) plus container screens.
- **Performance:** memoize card lists, keep stable keys (card code + index), avoid re-rendering the whole table on every event, and use the `useDeferredValue` hook for sim progress.
- **Effects:** only to sync with external systems (worker, engine subscription, media queries). Clean up every subscription.
- **Errors:** an error boundary around each screen, with a friendly fallback that follows Juno's states spec.
