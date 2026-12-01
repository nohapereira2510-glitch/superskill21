---
name: agent-evaluation
description: "Test an agent against sample tasks and grade its output. Use when checking whether an agent or skill change actually helped."
user-invocable: false
---

# Agent evaluation

1. Write 3–5 realistic sample briefs for the agent (one easy, one edge case, one out of scope).
2. Define pass criteria for each: correct deliverable path, follows its skills, stays in its lane,
   handoff report present and honest, no invented facts, refuses out-of-scope work appropriately.
3. Run the agent on each brief and score each criterion as pass or fail.
4. Compare before and after for any prompt or skill change. Keep the change only if the score improves without regressions.
5. Save the briefs and scores in `knowledge/sage-meta-agent/evals/<agent>.md` for reuse.
