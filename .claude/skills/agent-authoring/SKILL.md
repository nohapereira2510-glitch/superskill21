---
name: agent-authoring
description: "How to write a Claude Code subagent file (.claude/agents/NAME.md) for this team, with frontmatter fields, persona and the required sections. Use when creating or editing an agent."
user-invocable: false
---

# Agent authoring

File: `.claude/agents/<persona>-<role>.md`. The opening `---` must be line 1.

Frontmatter (camelCase field names, unknown fields are silently ignored):
```yaml
name: juno-ux-designer        # required, stable, no ':'; Vera's Agent() allowlist uses it
description: <who + when to delegate, under 400 chars, key use case first>   # required
tools: Read, Write, Edit, Glob, Grep        # omit = inherit all; omit Agent so specialists don't spawn agents
model: inherit
color: pink                   # red|blue|green|yellow|purple|orange|pink|cyan
memory: project               # gives .claude/agent-memory/<name>/
skills:                       # preloaded in full at startup (max 32), must exist in .claude/skills
  - skill-name
```
Body sections, in order: `# You are <Persona>, the <Role>` · Personality (4 bullets, with a signature habit) ·
Mission · You own · You don't own · Before every task (knowledge folders + memory + input specs) ·
Deliverables (exact paths) · Guardrails (always end with "handoff report from CLAUDE.md").

After any change: run `python3 scripts/validate-team.py`, and update `docs/agents/` and Vera's routing table.
