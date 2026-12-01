# Personas

Owner: Juno (UX). Status: first draft. No user research exists yet, so all three personas are **ASSUMPTION**s based on `docs/blackjack-plan.md` and the brief. Refine them when the user adds research to `knowledge/juno-ux-designer/`.

---

## 1. Theo, the strategy experimenter (primary)
*Knows basic strategy. Wants numbers he can trust, side-by-side comparisons, and control over the rules.*

- **Knowledge:** high. He knows H17/S17, DAS and Hi-Lo, and has read about EV.
- **Jobs to be done:**
  - When I wonder whether H17 costs more than 6:5, I want to run both rule sets over 1M hands, so I can see the real EV gap with error bars.
  - When I test a count-based bet spread, I want EV broken down by true count, so I can tell whether the spread actually helps.
- **Motivations:** precision, reproducibility (seeds), speed.
- **Frustrations:** hidden rule assumptions, results with no confidence interval, waiting with no progress shown, tools that make him re-enter everything.
- **Success:** he configures, runs and compares 3 runs in under 5 minutes, and trusts the numbers.

## 2. Maya, the curious learner
*Knows the rules loosely. Wants to understand **why** basic strategy says what it says, with gentle guidance.*

- **Knowledge:** low to medium. She isn't sure what "soft 17" means or why you'd split 8s.
- **Jobs to be done:**
  - When I'm holding 16 against a 10, I want a hint that explains itself, so I can learn instead of guessing.
  - When I see "EV −0.5%", I want a plain explanation, so the numbers mean something to me.
- **Motivations:** understanding, low stakes, no judgement.
- **Frustrations:** jargon, casino hype, being told she was "wrong" without a reason, forced tutorials.
- **Success:** within 30 seconds she plays her first hand. After a session she can explain why the house wins over time.

## 3. Sam, the system believer (secondary)
*Thinks a betting system (Martingale, say) can beat the game. Arrives wanting to prove it.*

- **Knowledge:** medium on rules, low on probability.
- **Jobs to be done:**
  - When I think Martingale "always wins eventually", I want to simulate it against flat betting, so I can see what really happens.
- **Motivations:** testing a belief, curiosity.
- **Frustrations:** being lectured. He wants evidence, not opinions.
- **Success:** he sees with his own runs that EV per unit wagered doesn't change, and that risk of ruin goes up. The results view explains this calmly and doesn't mock him.
- **Why he matters for the design:** he's the persona most exposed to gambling-style thinking. The results must be honest and symmetrical, and must never celebrate.
