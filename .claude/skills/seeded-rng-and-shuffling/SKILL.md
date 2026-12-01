---
name: seeded-rng-and-shuffling
description: "Seeded pseudo-random number generators and the Fisher-Yates shuffle for reproducible simulations. Use when implementing LocalShoe or any randomness."
user-invocable: false
---

# Seeded RNG and shuffling

```ts
// mulberry32: tiny, fast, good enough for the POC. Swap for xoshiro128** if Priya asks.
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle<T>(arr: T[], rand: () => number): T[] {   // Fisher–Yates, in place
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [arr[i], arr[j]] = [arr[j]!, arr[i]!]; }
  return arr;
}
```
Rules:
- All randomness flows from one injected `rand()`. Never call `Math.random()` in the engine, strategies or simulator.
- The same seed plus the same config gives the same results (tested).
- Test for uniformity: across 100k shuffles of a 4-card array, each position-card frequency is within ±1% of 25%.
- LocalShoe stores the card array and an index pointer. "Drawing" increments the pointer (fast, no array shifting).
