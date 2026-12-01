---
name: visual-performance
description: "Keep blur, shadows and animation fast on mobile, with fallbacks. Use when a design uses backdrop-filter, many shadows or animated backgrounds."
user-invocable: false
---

# Visual performance

- `backdrop-filter` is costly: it re-renders whatever is behind the element every frame. Budget: **at most 3 blurred surfaces visible at once, and at most 2 overlapping**.
- Never animate the blur radius. Never put blur on elements that move every frame (moving cards are solid, not glass).
- Animated backgrounds: one at most, low frame rate or CSS-only, paused when the tab is hidden, and static on reduced motion.
- Prefer `transform` and `opacity` animations. Avoid animating `box-shadow` (use a pseudo-element with an opacity change).
- Provide a "reduced effects" fallback (lower blur and solid fills) when the device is low-end (for example a measured long frame time, or `navigator.hardwareConcurrency <= 4`).
- Targets: 60fps on mid-range mobile during a deal, and Lighthouse performance of at least 90 (Quinn measures).
