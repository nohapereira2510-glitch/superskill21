---
name: accessible-frontend
description: "Implement accessibility in React, covering semantics, ARIA, focus management, live regions and reduced motion and transparency. Use when coding or reviewing UI for accessibility."
user-invocable: false
---

# Accessible frontend

- **Semantics:** real `<button>`s for actions, `<main>`, `<nav>` and headings in order. Cards get `aria-label` ("Ten of hearts"), and face-down cards are labelled "Face-down card".
- **Keyboard:** shortcuts H, S, D, P and R, shown in button tooltips. They're ignored while focus is in a text input. Logical tab order, with a visible `focus-visible` ring that uses `--color-focus`.
- **Live region:** one polite `aria-live` region announces game events, generated from engine events ("You drew a 7. Hard 15. Dealer shows 10.").
- **Dialogs:** use shadcn or Radix primitives (focus trap, Escape closes, focus returns to the trigger).
- **Media queries:** respect `prefers-reduced-motion` (via `useReducedMotion`) and `prefers-reduced-transparency` (solid surfaces).
- **Color:** never color alone. Outcomes always have text and an icon.
- Check with axe in tests (Quinn), plus a manual keyboard-only pass of a full hand.
