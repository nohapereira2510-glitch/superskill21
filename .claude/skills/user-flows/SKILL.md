---
name: user-flows
description: "Write step-by-step user flows, including branches, errors and dead ends. Use when specifying how a user completes a task."
user-invocable: false
---

# User flows

For each flow: entry point → steps (screen, user action, system response) → exit. Include:
- Decision branches (for example a split is offered, or insurance is offered)
- Errors and recovery (the API fails → fall back to the local shoe, with a notice)
- Dead-end check: every screen has a clear next action and a way back.

Core flows: play a hand (bet → deal → actions → dealer → settle), configure rules, set up and run a simulation,
compare strategies, onboarding. Use Mermaid `flowchart` blocks in `docs/specs/ux/flows.md`.
Check the game flow against Lou's rules (peek timing, split and double availability).
