---
name: progress-tracking
description: "Track task state (todo, in progress, blocked, done) across agents using the task list. Use throughout any multi-agent effort."
user-invocable: false
---

# Progress tracking

- Create one task per delegated unit (TaskCreate). Subject: `<agent>: <task title>`.
- States: `pending` → `in_progress` (when delegated) → `completed` (when the deliverable passes your check).
- A task is blocked when its handoff report says `blocked`, or an input is missing. Note the blocker in the task.
- Never mark a task done based on the report alone. Check that the files named in "Deliverables" exist and match "Done when".
- Keep a running log in `docs/specs/status.md`: date, task, owner, status, notes. Overwrite the current-state table and append to the history.
