---
name: unit-testing
description: "Vitest unit-testing conventions, test-first workflow and what must be covered. Use when writing or reviewing tests for engine, strategies or UI logic."
user-invocable: false
---

# Unit testing (Vitest)

- Run with `npm test` (`vitest run`). Tests live next to the code as `*.test.ts`, or under `tests/`.
- **Test first** for engine work: write the failing test from a rule or edge case, then implement it.
- **Must cover:** hand scoring (all of blackjack-edge-cases) · `legalActions` for every phase · dealer S17/H17 · payouts (3:2, 6:5, insurance, surrender, splits, doubles) · basic strategy lookup (spot-check at least 30 cells against Lou's table) · count tags and true count · RNG determinism · ApiShoe with a mocked `fetch` (success, overdraw, 404, timeout → fallback).
- **Stacked decks:** build LocalShoe from a fixed card list to script exact hands. This is the main tool for edge-case tests.
- **Benchmarks** (slow, tagged `@slow`, run separately): a 10M-hand house-edge check against Priya's tolerance.
- Never skip, delete or loosen a failing test to get green. Report it instead.
