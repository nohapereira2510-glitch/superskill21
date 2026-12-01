---
name: interaction-testing
description: "Verify micro-interactions against the UX spec, covering triggers, timing, non-blocking input and reduced motion. Use when checking animations and feedback."
user-invocable: false
---

# Interaction testing

For each row of `docs/specs/ux/micro-interactions.md`:
1. **Trigger:** the animation starts on the specified event, and only then.
2. **Timing:** the measured duration is within ±20% of the spec (Playwright: timestamps at start and end, or the Performance panel).
3. **Non-blocking:** input is accepted within the spec (for example Hit works while the previous card is still settling, unless the spec locks it).
4. **Reduced motion:** with `page.emulateMedia({ reducedMotion: "reduce" })`, there's no movement and the meaning is preserved.
5. **Rapid input:** spamming actions doesn't desync the visuals from the state (the final DOM matches the engine state).
6. **Feel check (manual):** note anything janky, late or excessive. Attach a short screen recording or screenshots.
Log failures with bug-reporting, routed to Remy (implementation) or Juno (spec issue).
