#!/usr/bin/env python3
"""Validate the agent team wiring: agents, skills, the orchestrator allowlist, and knowledge folders.

Run from the repo root:  python3 scripts/validate-team.py
Exits 1 if any check fails.
"""
import re
import sys
from pathlib import Path

try:
    import yaml  # PyYAML
except ImportError:
    sys.exit("PyYAML is required: pip install pyyaml")

ROOT = Path(__file__).resolve().parent.parent
AGENTS = ROOT / ".claude" / "agents"
SKILLS = ROOT / ".claude" / "skills"
KNOWLEDGE = ROOT / "knowledge"
CATALOG = ROOT / "docs" / "agents" / "skills-catalog.md"
ORCHESTRATOR = "vera-orchestrator"
COLORS = {"red", "blue", "green", "yellow", "purple", "orange", "pink", "cyan"}

errors: list[str] = []


def frontmatter(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        errors.append(f"{path.relative_to(ROOT)}: frontmatter must start on line 1")
        return {}
    try:
        _, fm, _ = text.split("---\n", 2)
        data = yaml.safe_load(fm) or {}
    except Exception as e:  # noqa: BLE001
        errors.append(f"{path.relative_to(ROOT)}: YAML does not parse ({e})")
        return {}
    return data


# Skills
skills = {}
for skill_md in sorted(SKILLS.glob("*/SKILL.md")):
    folder = skill_md.parent.name
    fm = frontmatter(skill_md)
    skills[folder] = fm
    if fm.get("name") != folder:
        errors.append(f"skill {folder}: name '{fm.get('name')}' must match folder name")
    desc = fm.get("description") or ""
    if not desc:
        errors.append(f"skill {folder}: missing description")
    if len(desc) > 1536:
        errors.append(f"skill {folder}: description over 1536 chars")
    if fm.get("disable-model-invocation") is True:
        errors.append(f"skill {folder}: disable-model-invocation blocks preloading into agents")
    lines = skill_md.read_text(encoding="utf-8").count("\n")
    if lines > 500:
        errors.append(f"skill {folder}: SKILL.md over 500 lines ({lines})")

# Agents
agents = {}
for agent_md in sorted(AGENTS.glob("*.md")):
    fm = frontmatter(agent_md)
    name = fm.get("name")
    if not name:
        errors.append(f"{agent_md.name}: missing name")
        continue
    agents[name] = fm
    if ":" in name or name.startswith("-"):
        errors.append(f"agent {name}: invalid name")
    if not fm.get("description"):
        errors.append(f"agent {name}: missing description")
    if fm.get("color") and fm["color"] not in COLORS:
        errors.append(f"agent {name}: unsupported color {fm['color']}")
    agent_skills = fm.get("skills") or []
    if len(agent_skills) > 32:
        errors.append(f"agent {name}: more than 32 preloaded skills")
    for s in agent_skills:
        if s not in skills:
            errors.append(f"agent {name}: skill '{s}' not found in .claude/skills")
    if not (KNOWLEDGE / name / "README.md").exists():
        errors.append(f"agent {name}: missing knowledge/{name}/README.md")
    tools = str(fm.get("tools", ""))
    if name != ORCHESTRATOR and re.search(r"\bAgent\b", tools):
        errors.append(f"agent {name}: specialists should not have the Agent tool")

# Orchestrator allowlist must list exactly the other agents
vera = agents.get(ORCHESTRATOR)
if not vera:
    errors.append(f"orchestrator '{ORCHESTRATOR}' not found")
else:
    m = re.search(r"Agent\(([^)]*)\)", str(vera.get("tools", "")))
    allow = {a.strip() for a in m.group(1).split(",")} if m else set()
    others = set(agents) - {ORCHESTRATOR}
    if allow != others:
        errors.append(f"Vera's Agent() allowlist mismatch. Missing: {sorted(others - allow)}, unknown: {sorted(allow - others)}")

settings = ROOT / ".claude" / "settings.json"
if ORCHESTRATOR not in settings.read_text(encoding="utf-8"):
    errors.append(f".claude/settings.json does not set agent to {ORCHESTRATOR}")

# Every skill used by at least one agent; catalog lists every skill
used = {s for fm in agents.values() for s in (fm.get("skills") or [])}
for s in sorted(set(skills) - used):
    errors.append(f"skill {s}: not preloaded by any agent")
if CATALOG.exists():
    cataloged = set(re.findall(r"`([a-z0-9-]+)`", CATALOG.read_text(encoding="utf-8")))
    for s in sorted(set(skills) - cataloged):
        errors.append(f"skill {s}: missing from docs/agents/skills-catalog.md")

print(f"Agents: {len(agents)}   Skills: {len(skills)}   Skill assignments: {sum(len(fm.get('skills') or []) for fm in agents.values())}")
if errors:
    print(f"\n{len(errors)} problem(s):")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print("All checks passed.")
