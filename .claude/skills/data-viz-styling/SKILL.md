---
name: data-viz-styling
description: "Style charts to match the glass system and stay readable. Use when designing or implementing results charts."
user-invocable: false
---

# Data visualization styling

- Charts sit on a glass-2 panel with an inner solid tint for legibility. Gridlines are faint (text-muted at 15–20% opacity).
- **Strategy colors:** a fixed categorical set of 4–6 hues, distinguishable in both themes and for color-blind users, mapped once in tokens (`--chart-1…6`) and used everywhere.
- **Lines:** 2px, rounded joins. Confidence bands at 15–20% fill of the line color. Zero line emphasized for EV charts.
- **Type:** axis labels in `text-xs` muted, figures in tabular numbers, direct labels at line ends rather than only a legend.
- **Motion:** lines draw in once (≤ 800ms) on reveal, with no animation on reduced motion. No continuous animation.
- Follow Priya's honest-data-presentation rules (zero baselines, uncertainty shown).
