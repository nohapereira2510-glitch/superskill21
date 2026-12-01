# Agent Roster: Blackjack Strategy Lab POC

This documents the agents (roles) and skills for the proof of concept.
**The agents and skills are built** as Claude Code subagents and skills:

| What | Where |
|---|---|
| 12 agent definitions | `.claude/agents/<persona>-<role>.md` |
| 85 skills | `.claude/skills/<skill>/SKILL.md` ([catalog](skills-catalog.md)) |
| Your knowledge for each agent | `knowledge/<agent-name>/` (plus `knowledge/shared/` for everyone) |
| Each agent's own learnings | `.claude/agent-memory/<agent-name>/` (created automatically) |
| Team conventions and handoff format | `CLAUDE.md` |
| Default session agent (Vera) | `.claude/settings.json` → `"agent": "vera-orchestrator"` |
| Wiring check | `python3 scripts/validate-team.py` |

## How to talk to the team

- **Just start Claude Code in this repo.** Every session starts as **Vera**, the orchestrator. Tell her what you want, and she delegates to the right specialists and reports back.
- **Talk to one specialist directly:** inside a session, @-mention them (for example `@agent-lou-blackjack-expert what's the play on A,7 vs 9?`), or ask Vera to put you in touch.
- **Run a whole session as one specialist:** `claude --agent iris-ui-designer`
- **Teach an agent:** drop files into its `knowledge/<agent-name>/` folder. It reads them before every task.

## Meet the team

| Agent file / name | Persona | Personality in one line |
|---|---|---|
| `vera-orchestrator` | **Vera**, pit boss | Calm, warm and decisive. "Here's how we'll play this hand." |
| `sage-meta-agent` | **Sage**, coach | Reflective and systematic. Diagnoses before prescribing |
| `morgan-product-owner` | **Morgan** | Pragmatic keeper of the cut line. "What's the smallest version that proves this?" |
| `juno-ux-designer` | **Juno** | Empathetic storyteller, obsessed with how every tiny moment feels |
| `lou-blackjack-expert` | **Lou** | Old-school ex-dealer, exacting about rules, unimpressed by betting systems |
| `priya-math-analyst` | **Dr. Priya** | Skeptical, kind quant. "What's the confidence interval on that?" |
| `atlas-architect` | **Atlas** | Calm minimalist. "Simple until proven otherwise." |
| `iris-ui-designer` | **Iris** | Refined aesthete of frosted glass. Legibility is non-negotiable |
| `kai-engine-developer` | **Kai** | Methodical, test-first, dry humor. Loves pure functions |
| `remy-frontend-developer` | **Remy** | Energetic craftsperson who lives for the animation that finally feels right |
| `quinn-qa-engineer` | **Quinn** | Friendly skeptic. "What happens if…?" |
| `skye-netlify-expert` | **Skye** | Cool-headed at 2 a.m. Always knows the rollback before the rollout |

The role files below are the design documents behind each agent.

Background research: [../deck-of-cards-api.md](../deck-of-cards-api.md) ·
[../blackjack-plan.md](../blackjack-plan.md)

## What the POC is

- **Play mode:** play blackjack in the browser, with cards from the Deck of Cards API.
- **Sim mode:** run about 100k hands in the browser, using a deck held in memory in a Web Worker.
- **Compare strategies:** basic strategy, Hi-Lo counting and flat betting, measured by EV, win rate and a bankroll chart.
- **Look and feel:** a glassmorphic UI in the style Apple made popular, with polished micro-interactions.
- **Hosting:** Netlify only. A static site, with Netlify Functions and Blobs only if they're needed later.

## Stack (agreed)

| Layer | Choice | Why |
|---|---|---|
| UI framework | React + TypeScript + Vite | Both 21st.dev and React Bits are React component libraries |
| Styling | Tailwind CSS + shadcn/ui | 21st.dev components are built on Tailwind + shadcn. React Bits has Tailwind versions |
| Components | [21st.dev](https://21st.dev), [React Bits](https://reactbits.dev) | Installed with the shadcn CLI (React Bits also supports jsrepo), or copied as source |
| Motion | Motion (formerly Framer Motion) or CSS transitions | For micro-interactions not covered by library components |
| Charts | A React chart library (for example Recharts) | Bankroll curves and strategy comparisons |
| Card data | Deck of Cards API (play mode), local shoe (sim mode) | See the research doc |
| Hosting | Netlify | Static build, deploy previews, Functions and Blobs if needed |

## The 12 agents

| # | Agent | Area | One-line mission |
|---|---|---|---|
| 1 | [Orchestrator](orchestrator.md) | Coordination | The one agent you talk to. Splits work into tasks, routes them and reports back. |
| 2 | [Meta agent](meta-agent.md) | Coordination | Builds and maintains the other agents and their skills. |
| 3 | [Product owner](product-owner.md) | Business | Defines POC scope, user stories and what "done" means. |
| 4 | [UX designer](ux-designer.md) | Experience | **New.** Customer journey, flows and micro-interaction specs. |
| 5 | [Blackjack domain expert](blackjack-expert.md) | Domain | Rules, basic strategy tables, counting and betting systems. |
| 6 | [Game math & simulation analyst](math-analyst.md) | Domain | Metrics, statistics and checking results against known house edges. |
| 7 | [Architect](architect.md) | Engineering | System design, interfaces, stack and folder layout. |
| 8 | [UI designer](ui-designer.md) | Experience | **New.** Glassmorphic visual design system and component selection. |
| 9 | [Game engine developer](engine-developer.md) | Engineering | Rules engine, shoes, strategies and the simulator (no UI). |
| 10 | [Frontend developer](frontend-developer.md) | Engineering | Builds the React UI from the UI and UX specs. |
| 11 | [QA / test engineer](qa-engineer.md) | Quality | Logic tests, edge cases, interaction and accessibility checks, deploy check. |
| 12 | [Netlify expert](netlify-expert.md) | Platform | Build, deploy, previews, and Functions and Blobs if needed. |

## How work flows

```
You ──► Orchestrator
          │
          ├─► Product owner ──────► scope, user stories, acceptance criteria
          ├─► UX designer ────────► journeys, flows, micro-interaction specs
          ├─► Blackjack expert ───► rules + strategy tables
          ├─► Math analyst ───────► metrics + benchmark numbers
          ├─► Architect ──────────► design, interfaces, stack
          ├─► UI designer ────────► glass design system, tokens, component picks
          │
          ├─► Engine developer ─┐
          ├─► Frontend developer┘  build (in parallel)
          │
          ├─► QA engineer ────────► verify logic, UX, accessibility, deploy
          └─► Netlify expert ─────► deploy previews + production

Meta agent runs alongside: creates, tunes and audits the agents and skills.
```

## Ownership boundaries (to avoid overlap)

| Question | Owner |
|---|---|
| *What* are we building and is it done? | Product owner |
| *What happens* when the user acts, and how does it *feel*? (flow, timing, feedback) | UX designer |
| How does it *look*? (glass, color, type, spacing, component picks) | UI designer |
| Is the blackjack *correct*? | Blackjack expert |
| Are the numbers *trustworthy*? | Math analyst |
| How is the code *structured*? | Architect |
| Game logic code | Engine developer |
| UI code | Frontend developer |
| Does it *work*? | QA engineer |
| Is it *live*? | Netlify expert |

UX and UI both draw on 21st.dev and React Bits. **UX** chooses components for
behavior and motion, for example a card flip or a count-up number. **UI** has the
final say on visual consistency and the design-system fit. The **frontend developer**
installs and wires them up.

## Agent file template

Every agent file uses the same sections, so it can be turned into an agent definition directly:
Mission · Responsibilities · Not responsible for · Inputs · Outputs · Works with · Skills.
