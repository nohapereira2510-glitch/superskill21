---
name: acceptance-criteria
description: "Write testable Given, When, Then acceptance criteria for each user story. Use when defining done for a story."
user-invocable: false
---

# Acceptance criteria

Write each criterion as **Given** <state> **When** <action> **Then** <observable result>.
- Make them observable and testable by Quinn, without interpretation.
- Cover the happy path, at least one edge case, and the error state.
- Include non-functional criteria when they matter (for example "the UI stays responsive while the simulation runs").

Example (US-004):
- Given sim mode, When I choose basic strategy with 100,000 hands and press Run, Then a live progress counter shows hands completed.
- Then, when it finishes, EV per 100 hands is shown with a 95% confidence interval.
- Given the API is unavailable, When I run a simulation, Then it still works (the simulator never uses the API).
