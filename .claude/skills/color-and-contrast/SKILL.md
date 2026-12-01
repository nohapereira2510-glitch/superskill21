---
name: color-and-contrast
description: "Palettes, WCAG contrast on translucent surfaces, semantic colors and reduced-transparency support. Use when choosing colors or checking legibility."
user-invocable: false
---

# Color and contrast

- **Palette direction:** a deep base (midnight blue-black, or a rich felt green) with soft color light blobs behind the glass. One accent (for example a cool cyan or soft gold) for primary actions.
- **Semantic colors:** win (green), loss (red/rose), push (neutral grey-blue), blackjack (gold accent). Each is always paired with an icon and text.
- **Contrast targets (WCAG 2.2 AA):** body text 4.5:1 · large text and UI components 3:1 · focus ring 3:1 against the surroundings.
- **Glass is variable:** measure contrast against the *worst-case* background behind the panel (the brightest blob). If it fails, increase the panel's opacity, add an inner tint, or put a darker scrim behind the text.
- **Reduced transparency:** `@media (prefers-reduced-transparency: reduce)` swaps glass for solid surfaces with the same hue.
- **Color blindness:** check the win and loss pair with a deuteranopia simulation. Never rely on red against green alone.
