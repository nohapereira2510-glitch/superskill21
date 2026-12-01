---
name: agent-routing
description: "Ownership map of the 11 specialist agents and how to choose the right one for a task. Use whenever deciding who should do a piece of work."
user-invocable: false
---

# Agent routing

| If the task is about… | Send to |
|---|---|
| Creating, fixing or auditing agents and skills | `sage-meta-agent` |
| Scope, user stories, acceptance criteria, "is it done?" | `morgan-product-owner` |
| Journey, flows, how it feels, micro-interactions, states, microcopy | `juno-ux-designer` |
| Rules, strategy tables, counting, betting systems, rule correctness | `lou-blackjack-expert` |
| Metrics, statistics, benchmarks, "can we trust this number?" | `priya-math-analyst` |
| Structure, interfaces, stack, ADRs, "do we need a server?" | `atlas-architect` |
| How it looks: glass, tokens, color, type, visual component approval | `iris-ui-designer` |
| Game logic, shoes, strategies, simulator (TypeScript, no UI) | `kai-engine-developer` |
| React UI, styling code, animation code, charts, wiring the worker | `remy-frontend-developer` |
| Tests, accessibility, performance, verifying a deploy | `quinn-qa-engineer` |
| netlify.toml, deploys, previews, rollbacks, Functions, Blobs | `skye-netlify-expert` |

Tie-breakers:
- Look vs feel: Juno decides the behavior, Iris decides the visuals. Both review component picks.
- Spec vs code: a spec agent writes `docs/specs/…`, and a developer implements it.
- A bug goes to the owner of the code it's in. Quinn only reports it.
- Nobody fits: ask Sage whether the roster has a gap.
