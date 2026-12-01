---
name: frontend-performance
description: "Keep the React app fast, covering bundle size, lazy loading, render cost and blur and animation cost. Use when building or optimizing the UI."
user-invocable: false
---

# Frontend performance

- **Budgets:** initial JS ≤ 200KB gzipped · Lighthouse performance ≥ 90 (mobile) · 60fps during a deal on mid-range mobile · the main thread is never blocked more than 50ms during a simulation (the worker does the work).
- **Lazy-load** Results, charts, the Learn content and heavy React Bits effects. Import only the components we use.
- **Images:** card SVGs from the API are cached by the browser. Preload the back image and the first-hand faces. Use `loading="lazy"` for Learn images.
- **Render cost:** keep blur surfaces within Iris's budget, don't use `backdrop-filter` on moving elements, and use `will-change: transform` only during an animation.
- **Measure** with React Profiler and the Performance panel before optimizing. Report the numbers in your handoff.
