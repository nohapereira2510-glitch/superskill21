---
name: event-driven-design
description: "Emit engine events that the UI and animations subscribe to, with ordering and queuing rules. Use when designing engine output or consuming it in the UI."
user-invocable: false
---

# Event-driven design

- The engine returns `{ state, events[] }` from every step. Events describe what happened, in order (see `GameEvent` in interface-contracts).
- **State is the truth, events are for presentation.** The UI must be able to render correctly from state alone, for example after a reload or with reduced motion.
- The UI animation queue processes events one by one with Juno's durations. New commands are accepted as soon as the engine state allows them, and animations catch up (or are skipped when the user acts quickly).
- Observers (the card counter, statistics, the screen-reader announcer) subscribe to the same event stream. Don't add special hooks inside the engine.
- Adding an event type is an interface change (ADR + notify Remy and Quinn).
