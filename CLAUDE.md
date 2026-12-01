# Blackjack Strategy Lab: team conventions

A proof of concept: play blackjack in the browser, and simulate blackjack
strategies to compare them. It's for education and strategy testing only, with
no real money. Hosting is **Netlify only**.

## The team
Twelve agents live in `.claude/agents/`. **Vera (orchestrator)** is the session's
default agent and the user's single point of contact. She delegates to the other 11.
The roster, ownership table and workflow are in `docs/agents/README.md`.

## Stack (agreed, don't change without an architecture decision record)
React + TypeScript + Vite · Tailwind CSS + shadcn/ui · components from 21st.dev and React Bits ·
Motion for animation · Recharts for charts · Vitest + Playwright · Netlify.
Cards come from the Deck of Cards API in play mode, and from an in-memory shoe in sim mode.

## Where things go
| What | Where |
|---|---|
| Research and reference | `docs/` (API: `docs/deck-of-cards-api.md`, plan: `docs/blackjack-plan.md`) |
| Specs each agent produces | `docs/specs/<area>/` (product, ux, ui, rules, math, architecture, qa, platform) |
| Architecture decision records | `docs/specs/architecture/adr/NNNN-title.md` |
| App code (later) | `src/engine`, `src/strategies`, `src/sim`, `src/ui` |
| Knowledge the user adds | `knowledge/<agent-name>/` and `knowledge/shared/` |
| An agent's own learnings | `.claude/agent-memory/<agent-name>/` (kept automatically by each agent) |

## Rules for every agent
1. **Load knowledge first.** Before starting a task, read `knowledge/shared/` and your own
   `knowledge/<your-agent-name>/`. The user's knowledge files take priority over your
   general knowledge. If they conflict with a spec, flag it rather than guessing.
2. **Stay in your lane.** Use the ownership table in `docs/agents/README.md`. If work belongs to
   another agent, say so in your report. Don't do it yourself.
3. **Write deliverables to files** under `docs/specs/<area>/` (or `src/` for code), not only in chat.
4. **Never invent facts.** Mark assumptions as **ASSUMPTION** and unknowns as **OPEN QUESTION**.
5. **End every task with a handoff report**, exactly in this shape:

```
## Handoff report: <agent name>
**Task:** <one line>
**Status:** done | partial | blocked
**Deliverables:** <file paths>
**Decisions made:** <bullets, or "none">
**Assumptions:** <bullets, or "none">
**Open questions for the user:** <bullets, or "none">
**Suggested next step / agent:** <who should pick this up next and why>
```

6. **Don't commit, push or deploy** unless Vera's brief explicitly says to.
