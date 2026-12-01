---
name: glassmorphism-design
description: "Apple-inspired glassmorphism, covering translucent layers, blur, borders, highlights, depth and the fallbacks. Use when designing or reviewing any glass surface."
user-invocable: false
---

# Glassmorphism design

The look: frosted, translucent panels floating over a rich, softly lit background. Light seems to pass through, with a crisp edge highlight and soft depth.
Inspired by Apple's system materials (including its newer "Liquid Glass" style). Recreate the feeling, never Apple's assets.

## Glass recipe (dark theme, starting values)
```css
.glass {
  background: rgb(255 255 255 / 0.10);
  backdrop-filter: blur(var(--glass-blur, 20px)) saturate(160%);
  -webkit-backdrop-filter: blur(var(--glass-blur, 20px)) saturate(160%);
  border: 1px solid rgb(255 255 255 / 0.18);
  box-shadow: 0 8px 32px rgb(0 0 0 / 0.28), inset 0 1px 0 rgb(255 255 255 / 0.22);  /* depth + top highlight */
  border-radius: var(--radius-lg, 20px);
}
```
Light theme: background `rgb(255 255 255 / 0.55)`, border `rgb(255 255 255 / 0.6)`, softer shadow.

## Elevation levels (tokens)
`glass-1` subtle (bars, chips): blur 12px · `glass-2` panels (table rail, sidebar): blur 20px · `glass-3` overlays (dialogs, results sheet): blur 32px, stronger shadow.

## Rules
- The background must have color and texture for the glass to read: a deep felt-green or midnight gradient with soft light blobs. Don't use glass on flat white.
- At most 2 glass layers stacked at any point. Content on glass sits on an inner tint if contrast fails.
- Highlights: a 1px top inner light plus an optional faint diagonal gradient sheen. No heavy glows.
- **Fallbacks:** `@supports not (backdrop-filter: blur(1px))` → a solid surface at 0.9 opacity. `@media (prefers-reduced-transparency: reduce)` → solid. Low-power mode → lower blur.
