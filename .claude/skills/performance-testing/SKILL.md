---
name: performance-testing
description: "Measure Lighthouse scores, frame rate during animations and main-thread responsiveness during simulation. Use when checking performance."
user-invocable: false
---

# Performance testing

- **Lighthouse** (mobile preset) on the deploy preview: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95.
- **Frame rate:** record a deal and a split with Chrome tracing (Playwright `page.tracing` or the DevTools Performance panel) under 4× CPU throttling. There should be no long frames over 50ms during the animation.
- **Simulation responsiveness:** during a 1M-hand run, the UI responds to clicks within 100ms and the progress keeps updating.
- **Simulator throughput (Node):** at least 1M hands per second for the benchmark harness. Report hands per second.
- **Bundle:** check the initial JS size against the 200KB gzipped budget (`vite build` output).
Report the numbers against the budgets in a table. Flag regressions against the previous run.
