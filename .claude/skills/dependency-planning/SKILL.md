---
name: dependency-planning
description: "Order tasks by their dependencies and find what can run in parallel. Use when planning a multi-agent sequence."
user-invocable: false
---

# Dependency planning

1. For each task, list what it needs as input (another task's deliverable, or a user decision).
2. Build the chain. Tasks with no unmet inputs can start now, in parallel.
3. Default POC chain:
   - Wave 1: Morgan (scope). **Get the user's approval.**
   - Wave 2, in parallel: Juno (journey and flows), Lou (rules and tables), Priya (metrics and benchmarks)
   - Wave 3: Atlas (architecture, needs waves 1 and 2)
   - Wave 4: Iris (visual system, needs Juno and Atlas's token location)
   - Wave 5, in parallel: Kai (engine), Remy (UI, can start the shell against Atlas's interfaces)
   - Wave 6: Quinn (verify), then Skye (deploy preview). Quinn verifies the preview
4. Mark the critical path, the chain where a delay delays everything, and watch it closely.
5. Use TaskUpdate to block tasks until their inputs exist.
