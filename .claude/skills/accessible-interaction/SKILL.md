---
name: accessible-interaction
description: "Design accessible interactions, including keyboard flow, focus, reduced motion and screen-reader announcements for game events. Use when specifying interactions."
user-invocable: false
---

# Accessible interaction

- **Keyboard:** the whole game is playable by keyboard. Suggested shortcuts: H hit, S stand, D double, P split, R surrender, N new hand. Show them in tooltips. Keep a logical tab order.
- **Focus:** always visible (a ring at least 3:1 against glass). Move focus to the result after the hand settles, and back to Deal.
- **Screen readers:** announce game events through a polite live region ("Dealer shows 10. Your hand: soft 17.").
- **Reduced motion:** every motion spec has a fallback (see motion-design-principles).
- **Targets:** at least 44×44px on touch. Never use color alone for meaning (win and loss also get an icon and text).
