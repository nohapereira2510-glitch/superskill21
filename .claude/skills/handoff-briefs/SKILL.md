---
name: handoff-briefs
description: "Template and rules for writing a self-contained delegation brief to a specialist agent, who starts with no conversation context. Use every time you delegate."
user-invocable: false
---

# Handoff briefs

The specialist sees only your brief, plus CLAUDE.md and its own skills. Include everything it needs.

```
**Goal:** <one sentence: what and why>
**Context:** <decisions so far, user preferences that matter>
**Read first:** <exact file paths: specs, knowledge files, prior deliverables>
**Do:** <numbered steps or the specific questions to answer>
**Constraints:** <scope limits, stack, "spec only, no code", deadlines>
**Permissions:** <e.g. "may write to docs/specs/ux/"; "do NOT commit/push/deploy">
**Deliver:** <file paths and format expected>
**Done when:** <observable check>
**Report:** the handoff report from CLAUDE.md
```

Rules:
- Paste the user's exact words when wording matters (for example a style preference).
- Name the files. Never say "the spec we discussed".
- One brief, one owner, one outcome.
