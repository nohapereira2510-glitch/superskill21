---
name: poc-scoping
description: "Define the smallest product that proves the idea, with explicit in-scope and out-of-scope lists. Use when writing or revising the POC brief."
user-invocable: false
---

# POC scoping

The POC proves two things: (1) you can play blackjack pleasantly in the browser, and (2) you can compare
strategies over many simulated hands and trust the result.

Brief template (`docs/specs/product/poc-brief.md`):
- **Problem / why:** one paragraph
- **Target users:** link to Juno's personas
- **In scope:** play mode (one player against the dealer, configurable rules), sim mode (choose strategies, N hands, results), 3 strategies (basic, Hi-Lo with bet spread, flat bet with a never-bust comparison), glass UI, Netlify deploy
- **Out of scope (for now):** accounts, multiplayer, real money, saving runs, side bets, native app
- **Success metrics:** see success-metrics
- **Risks and assumptions**

Test every proposed feature: "Does the POC fail to prove its point without this?" If not, it's later.
