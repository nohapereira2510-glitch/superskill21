---
name: responsive-visual-design
description: "Layouts that work from phone to desktop for the table, sim setup and results. Use when designing or reviewing layouts at different sizes."
user-invocable: false
---

# Responsive visual design

- **Breakpoints:** mobile below 640px · tablet 640–1024px · desktop above 1024px. Design mobile-first.
- **Table on mobile:** the dealer and player stack vertically, cards scale with the viewport width (with a minimum readable size), the action bar is fixed to the bottom within the safe area (`env(safe-area-inset-bottom)`), and buttons are at least 44px.
- **Split hands on mobile:** a horizontal scroll-snap row, with the active hand centered.
- **Sim setup:** a single column on mobile, a two-column form and preview on desktop.
- **Results:** charts reflow to full width on mobile, and comparison tables become cards.
- Test at 360, 390, 768, 1024 and 1440px widths. No horizontal page scroll.
