---
name: success-metrics
description: "Define how we will know the POC worked. Use when writing the brief or judging the result."
user-invocable: false
---

# Success metrics

POC success = all of these are true:
1. **Correctness:** the basic strategy simulation over 10M hands matches Priya's benchmark within tolerance.
2. **Comparison:** at least 3 strategies can be compared side by side, with EV and confidence intervals.
3. **Usability:** a first-time user plays a hand within 30 seconds and runs a simulation within 2 minutes, without help (Juno's test).
4. **Quality:** no open must-fix bugs, WCAG AA contrast, keyboard-playable.
5. **Delivery:** live on Netlify, with deploy previews working.
Each metric needs an owner who measures it, and the place where the result is recorded.
