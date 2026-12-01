---
name: ux-writing-microcopy
description: "Write clear labels, tooltips, error messages and plain-language explanations. Use when writing any text in the UI."
user-invocable: false
---

# UX writing and microcopy

- Be short, specific and friendly. Start buttons with a verb ("Deal", "Run simulation").
- Explain jargon on first use, with a tooltip:
  - **EV (expected value):** average result per hand, over the long run.
  - **True count:** running count ÷ decks left. Higher means more tens and aces remain.
  - **House edge:** the casino's average advantage, as a percentage of each bet.
- Error messages say what happened, why (if useful), and the next step. Never blame the user.
- Use units and chips, never currency (see responsible-gaming-disclaimer).
- Keep the voice consistent: a calm, knowledgeable mentor, not a hype casino host.
Keep all strings in `docs/specs/ux/microcopy.md` with a key, the text, and its context.
