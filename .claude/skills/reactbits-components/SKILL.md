---
name: reactbits-components
description: "Pick, install and adapt animated React components from React Bits for micro-interactions. Use when choosing or implementing animated text, backgrounds, counters or effects."
user-invocable: false
---

# React Bits components

**What it is:** https://reactbits.dev, free, open-source animated React components for creative websites:
text animations, backgrounds, animated UI elements and counters.

**Versions:** each component comes in **JS or TS** × **plain CSS or Tailwind**. We use **TS + Tailwind**.

**Install:** with the shadcn CLI or the jsrepo CLI (copy the command from the component's install tab), or copy the source directly.
Record the exact command in `docs/specs/ui/components.md`.

**Good fits for the lab:** count-up numbers for results and bankroll, subtle text reveals for headings and outcomes,
soft animated backgrounds behind the glass table (keep them low-motion), and hover effects on cards and buttons.

**Rules:**
- Restraint: at most one animated background, and never animate behind text the user is reading.
- Check the animation library each component depends on. Prefer ones compatible with Motion or CSS, and avoid adding heavy dependencies for one effect.
- Every component needs a `prefers-reduced-motion` branch (static or a fade).
- Check its performance on mid-range mobile (Quinn).
