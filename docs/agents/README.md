# Agent Roster: Blackjack Strategy Lab POC

This documents the agents (roles) and skills planned for the proof of concept.
**Nothing here is built yet.** Each file in this folder will later become one
agent, and [skills-catalog.md](skills-catalog.md) lists every skill those agents will use.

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
