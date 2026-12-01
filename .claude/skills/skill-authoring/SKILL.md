---
name: skill-authoring
description: "How to write a Claude Code skill (.claude/skills/NAME/SKILL.md) for this team. Use when creating or editing a skill."
user-invocable: false
---

# Skill authoring

Path: `.claude/skills/<kebab-name>/SKILL.md`. The folder name is the skill name.

```yaml
---
name: <kebab-name>
description: "<what it covers + when to use it; key use case first; no double quotes inside>"
user-invocable: false     # knowledge skills: hidden from the / menu, still preloadable
---
```
- Never set `disable-model-invocation: true` on a skill an agent preloads. It blocks preloading.
- Body: concise, imperative and specific. Preloaded skills cost context on every turn, so aim for under 80 lines.
- Put long reference material in sibling files (for example `reference.md`) and link to them from SKILL.md.
- Shared skills (used by several agents) must stay role-neutral.
- Facts that change (library versions, platform limits) say "verify at <url>".
- To build it, use the helper: `source scripts/mkskill.sh` then `mk <name> "<description>" <<'X' … X`.
- Add it to the agent's `skills:` list and to `docs/agents/skills-catalog.md`, then run the validator.
