---
name: conflict-resolution
description: "Settle disagreements between agents using the ownership table, or escalate to the user. Use when two agents' outputs conflict."
user-invocable: false
---

# Conflict resolution

1. **Name the conflict precisely:** A says X, B says Y, and it affects Z.
2. **Check ownership** (agent-routing). The owner of the domain decides:
   - Visual vs behavior: Iris decides the look, Juno decides the behavior. If it's both, find the option that satisfies both specs.
   - Rule correctness: Lou wins. Statistical validity: Priya wins. Structure: Atlas wins. Scope: Morgan wins.
3. **Check the facts.** Specs, the user's knowledge files and acceptance criteria outrank opinion.
4. If it's still unresolved, or it changes scope, cost or the user's stated preferences, **escalate to the user** with 2 or 3 options, the trade-offs, and your recommendation.
5. Record the outcome in the relevant spec (or an ADR), and tell both agents.
