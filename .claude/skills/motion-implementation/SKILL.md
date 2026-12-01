---
name: motion-implementation
description: "Implement micro-interaction specs with Motion (motion/react) or CSS, driven by engine events, with reduced-motion support. Use when coding any animation."
user-invocable: false
---

# Motion implementation (verify the API at https://motion.dev)

- Import: `import { motion, AnimatePresence, useReducedMotion } from "motion/react"`.
- Map each row of Juno's `micro-interactions.md` to code: trigger (engine event) → the `animate`/`initial`/`exit` props with the spec's duration and easing, using the motion tokens.
- **Card deal:** `initial={{ x: shoeX, y: shoeY, opacity: 0, rotate: -8 }}` → `animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}`, with `transition={{ type: "spring", ... , delay: i * stagger }}`.
- **Hole-card flip:** rotateY 0 → 180 with `backface-visibility: hidden` front and back faces, perspective on the parent.
- **Layout changes** (splitting hands): the `layout` prop, plus `AnimatePresence` for hands appearing and disappearing.
- **Reduced motion:** `const reduce = useReducedMotion()`. If it's true, use opacity-only transitions (≤ 150ms) or no animation. Same meaning, no movement.
- Animate `transform` and `opacity` only. Never block input with an animation unless the spec says so.
- Simple hover and press feedback: use CSS transitions with the Tailwind `motion-safe:` variant. Don't use Motion for those.
