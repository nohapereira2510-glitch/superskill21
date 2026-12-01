---
name: accessibility-testing
description: "Accessibility audits with axe, contrast checks on glass, keyboard and screen-reader passes. Use when verifying accessibility."
user-invocable: false
---

# Accessibility testing

- **Automated:** `@axe-core/playwright` on every screen, in light and dark, with zero serious or critical violations.
- **Contrast on glass:** take screenshots and sample the text against the worst-case background behind it. The minimum is 4.5:1 for body text and 3:1 for large text and UI. Re-check with `prefers-reduced-transparency`.
- **Keyboard:** complete a full hand, a split and a simulation using only the keyboard. Focus is always visible and never lost.
- **Screen reader** (manual, with VoiceOver or NVDA): game events are announced once, in order, and buttons have names.
- **Reduced motion and transparency:** emulate both. The app stays fully usable and understandable.
- **Touch targets:** at least 44px on mobile viewports.
