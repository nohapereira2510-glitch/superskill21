---
name: react-app-architecture
description: "React structure for the lab, covering state management, component layering, engine subscription and Web Worker integration. Use when structuring or reviewing the React app."
user-invocable: false
---

# React app architecture

```
src/
  engine/       pure TS game core (no React)
  strategies/   basic, hi-lo, betting systems + JSON tables
  sim/          worker.ts + runner (uses engine + LocalShoe)
  ui/
    app/        routes/screens: Play, Simulate, Results, Learn
    components/ table, card, chip, action-bar, charts, glass primitives
    hooks/      useGame (engine adapter), useSimulation (worker adapter), useReducedMotion
    theme/      tokens.css (CSS vars), Tailwind @theme, shadcn config
  lib/          small shared utils
```
- **State:** the engine owns the game state. `useGame` wraps the engine in a store (for example `useSyncExternalStore`, or a tiny Zustand store) and exposes `state` + `dispatch(command)` + an event stream for animations.
- **Animations** subscribe to engine events through a queue, so the visuals can lag the state slightly without desyncing. The UI never computes game results itself.
- **Worker:** `useSimulation` posts `SimConfig`, receives `{progress}` and `{result}` messages, and supports cancel.
- **Routing:** a lightweight router or tab state. No server routes (Netlify has an SPA redirect).
- **Code splitting:** lazy-load Results and the chart library.
