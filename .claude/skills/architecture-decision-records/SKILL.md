---
name: architecture-decision-records
description: "Write short ADRs covering context, decision and consequences. Use whenever a significant technical decision is made or changed."
user-invocable: false
---

# Architecture decision records

Path: `docs/specs/architecture/adr/NNNN-kebab-title.md` (numbered, never renumbered).
```
# NNNN. <Decision title>
Date: YYYY-MM-DD · Status: proposed | accepted | superseded by NNNN
## Context      <forces, constraints, what prompted this>
## Decision     <what we chose, in one or two sentences>
## Alternatives <options considered and why not>
## Consequences <what gets easier, what gets harder, follow-ups>
```
Initial ADRs to write: 0001 React+Vite stack · 0002 engine is pure TS, separate from UI · 0003 sim in a Web Worker with LocalShoe ·
0004 no API piles, hands tracked locally · 0005 no server for the POC.
A proposed ADR that changes a locked decision needs the user's approval through Vera.
