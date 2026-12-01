---
name: prompt-refinement
description: "Diagnose why an agent underperformed and fix its instructions with the smallest change. Use after a failed or poor-quality delegation."
user-invocable: false
---

# Prompt refinement

Diagnose first, and classify the failure:
- **Missing knowledge:** add or extend a skill, or tell the user to add a knowledge file.
- **Unclear scope:** tighten the You own / You don't own lists, or the description.
- **Ignored instruction:** move it higher and make it concrete ("write X to path Y").
- **Bad brief:** the problem is Vera's brief, not the agent. Improve handoff-briefs instead.
- **Tool problem:** a tool is missing or too permissive in `tools:`.

Fix with the smallest edit. Prefer replacing a vague line to adding a new one. Re-run agent-evaluation.
Log the change and the reason in your agent memory.
