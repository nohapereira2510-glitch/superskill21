---
name: roster-maintenance
description: "Keep agent ownership clear and the roster docs in sync with .claude/. Use when adding, merging or splitting roles, or after any agent or skill change."
user-invocable: false
---

# Roster maintenance

Keep these sources consistent:
1. `.claude/agents/*.md` (the truth for what runs)
2. Vera's team table and the `tools: Agent(...)` allowlist in `vera-orchestrator.md`
3. The `agent-routing` skill table
4. `docs/agents/README.md` (roster and ownership), `docs/agents/<role>.md`, `docs/agents/skills-catalog.md`
5. `knowledge/<agent-name>/` folders (one per agent, with a README)

When adding an agent, update all five and run `python3 scripts/validate-team.py`.
Look for overlaps (two agents claim the same deliverable) and gaps (a deliverable nobody owns). Fix them in the ownership table first.
