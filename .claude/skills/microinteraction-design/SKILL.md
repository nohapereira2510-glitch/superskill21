---
name: microinteraction-design
description: "Specify micro-interactions precisely using trigger, rules, feedback, loops and modes. Use when designing any small interactive moment."
user-invocable: false
---

# Micro-interaction design

Structure (Dan Saffer's model):
1. **Trigger:** a user action or an engine event (`cardDealt`, `handSettled`).
2. **Rules:** what happens and what can't happen (for example input is locked only during the dealer reveal, at most 600ms).
3. **Feedback:** visual, motion and, optionally, sound. Proportional to the importance of the moment.
4. **Loops and modes:** repeats, state changes, and how it behaves the 100th time.

Spec row: moment | trigger | feedback | duration | easing | reduced-motion fallback | engine event | component suggestion.

Lab moments to specify: deal (staggered slide), hole-card flip, hit and stand presses, disabled-action reason,
bust and blackjack outcome, chip bet, count pulse, strategy-hint reveal, sim progress, results count-up and chart draw, shuffle.
Principles: feedback within 100ms, keep it subtle by default, never block input more than necessary, and the same event always gets the same feedback.
