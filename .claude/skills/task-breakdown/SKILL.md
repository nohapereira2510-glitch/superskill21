---
name: task-breakdown
description: "Split a user request into small tasks, each with exactly one owning agent and a checkable done criterion. Use when planning any multi-step request."
user-invocable: false
---

# Task breakdown

1. Restate the goal in one sentence, plus the outcome the user will see.
2. List the deliverables needed to reach it (files, decisions, code, a deploy).
3. Turn each deliverable into a task:
   - **Title:** verb + object ("Write basic strategy table for 6D S17 DAS")
   - **Owner:** exactly one agent (see agent-routing)
   - **Inputs:** files or decisions it needs
   - **Done when:** an observable check ("file exists at X with Y", "npm test passes")
4. Size check: if a task would take one agent more than one focused session, split it.
5. Mark tasks that need the user's approval (scope, design direction, production deploy).
6. Record each task with TaskCreate. Use the agent name as the owner prefix in the subject.

Anti-patterns: a task with two owners, a vague "done" ("make it nice"), and doing the task yourself.
