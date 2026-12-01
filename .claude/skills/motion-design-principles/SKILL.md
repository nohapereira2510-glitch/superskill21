---
name: motion-design-principles
description: "Timing, easing, stagger and choreography rules so motion explains state changes. Use when setting durations and easing for animations."
user-invocable: false
---

# Motion design principles

- **Durations:** button press 80–120ms · small UI change 150–250ms · card deal 250–350ms per card, staggered 80–120ms · flip 300–400ms · results reveal up to 800ms total.
- **Easing:** entering = ease-out (decelerate) · exiting = ease-in · moving on screen = ease-in-out. Springs for physical objects (cards, chips): moderate stiffness, low bounce.
- **Choreography:** one focal motion at a time. Things the eye should follow move first, and secondary elements follow.
- **Purpose:** motion shows where something came from or went, or that the state changed. Remove decoration-only motion.
- **Reduced motion:** replace movement with an opacity cross-fade of 150ms or less, or an instant change. Keep the meaning.
- **Performance:** animate only `transform` and `opacity`.
