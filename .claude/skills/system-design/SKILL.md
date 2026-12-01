---
name: system-design
description: "Choose components and boundaries for the lab and keep the design POC-simple. Use when designing or reviewing the overall architecture."
user-invocable: false
---

# System design

Target architecture (static single-page app, no server):
```
UI (React, src/ui) ──subscribes──► GameEngine events/state (src/engine, pure TS)
        │                                   │ uses
        │                          Shoe: ApiShoe (Deck of Cards API) | LocalShoe (seeded)
        │                          Strategy / BetStrategy plug-ins (src/strategies)
        └──postMessage──► Sim Worker (src/sim) ──► LocalShoe + engine core ──► SimResult
```
Principles:
- **Pure core:** engine and strategies have no DOM, React or fetch. ApiShoe is the only network adapter, behind the `Shoe` interface.
- **One engine, two drivers:** play mode drives it one step at a time. The simulator runs it in a tight loop inside a worker.
- **Events out, commands in:** the UI sends commands (`hit`, `stand`…) and renders from state and events.
- **Graceful degradation:** if the API fails, use LocalShoe and emit a `shoeFallback` event.
- **YAGNI:** no backend, accounts or database for the POC. Netlify Functions and Blobs only with an ADR.
Every design doc ends with "what we deliberately didn't build".
