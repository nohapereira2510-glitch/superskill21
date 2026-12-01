---
name: feedback-and-states
description: "Define loading, empty, error, success and disabled states for every screen and component. Use when specifying or reviewing any UI element."
user-invocable: false
---

# Feedback and states

For every screen and component, specify:
- **Loading:** skeleton or spinner after 300ms, with progress when the length is known (simulation).
- **Empty:** explain what goes here and give one action ("Run your first simulation").
- **Error:** what happened, what was kept, and what to do next. For example: "Card service unavailable. Switched to the offline deck." Never show a dead end.
- **Success:** confirm briefly, then get out of the way.
- **Disabled:** visibly disabled, with the reason on hover or focus ("Double is only allowed on your first two cards").
- **Partial:** a simulation that was stopped early shows its results so far, marked partial.
Write these to `docs/specs/ux/states.md`, as a table of component × state.
