# Skills Catalog

There are 85 skills across 12 agents. **All are built** at `.claude/skills/<skill>/SKILL.md`, and each agent
preloads its skills through the `skills:` list in its `.claude/agents/` file. **Shared skills are written once**
and attached to every agent that uses them. Run `python3 scripts/validate-team.py` after any change.

## Shared skills (10 skills, used by 2–3 agents each)

| Skill | Used by | Source material |
|---|---|---|
| `21st-dev-components` | UX designer, UI designer, frontend developer | https://21st.dev: React + Tailwind + shadcn components, installed with the shadcn CLI. Free plan with limits; a paid plan adds unlimited AI generation |
| `reactbits-components` | UX designer, UI designer, frontend developer | https://reactbits.dev: free animated React components, installed with shadcn or jsrepo, or copied. JS/TS × CSS/Tailwind versions |
| `tailwind-styling` | UI designer, frontend developer | Tailwind docs. Theme config, `backdrop-blur`, dark mode |
| `shadcn-theming` | UI designer, frontend developer | shadcn/ui theming and variants |
| `deck-of-cards-api` | Architect, engine developer | [../deck-of-cards-api.md](../deck-of-cards-api.md) |
| `blackjack-rules` | Blackjack expert, engine developer | The blackjack expert's rules spec |
| `blackjack-edge-cases` | Blackjack expert, QA engineer | The blackjack expert's rulings list |
| `typescript` | Engine developer, frontend developer | |
| `unit-testing` | Engine developer, QA engineer | Vitest |
| `web-workers` | Engine developer, frontend developer | |

## Skills by agent

### Orchestrator (7)
`task-breakdown` · `agent-routing` · `handoff-briefs` · `dependency-planning` · `progress-tracking` · `conflict-resolution` · `status-reporting`

### Meta agent (5)
`agent-authoring` · `skill-authoring` · `agent-evaluation` · `prompt-refinement` · `roster-maintenance`

### Product owner (6)
`poc-scoping` · `user-stories` · `acceptance-criteria` · `prioritization` · `success-metrics` · `responsible-gaming-disclaimer`

### UX designer (15), new
`customer-journey-mapping` · `user-personas` · `user-flows` · `information-architecture` ·
`microinteraction-design` · `motion-design-principles` · `feedback-and-states` ·
`onboarding-first-run` · `ux-writing-microcopy` · `usability-heuristics` · `usability-testing` ·
`accessible-interaction` · `responsible-gaming-ux` · `21st-dev-components`* · `reactbits-components`*

### Blackjack domain expert (6)
`blackjack-rules`* · `basic-strategy-tables` · `card-counting` · `strategy-deviations` · `betting-systems` · `blackjack-edge-cases`*

### Game math & simulation analyst (5)
`expected-value-and-variance` · `monte-carlo-simulation` · `statistical-significance` · `known-house-edge-benchmarks` · `honest-data-presentation`

### Architect (6)
`system-design` · `interface-contracts` · `tech-stack-selection` · `react-app-architecture` · `architecture-decision-records` · `deck-of-cards-api`*

### UI designer (12), new
`glassmorphism-design` · `design-tokens` · `tailwind-styling`* · `shadcn-theming`* ·
`21st-dev-components`* · `reactbits-components`* · `typography-and-layout` · `color-and-contrast` ·
`game-table-visual-design` · `data-viz-styling` · `visual-performance` · `responsive-visual-design`

### Game engine developer (8)
`typescript`* · `game-state-machine` · `deck-of-cards-api`* · `blackjack-rules`* · `seeded-rng-and-shuffling` · `web-workers`* · `event-driven-design` · `unit-testing`*

### Frontend developer (11)
`react` · `typescript`* · `tailwind-styling`* · `shadcn-theming`* · `21st-dev-components`* · `reactbits-components`* · `motion-implementation` · `accessible-frontend` · `charting` · `web-workers`* · `frontend-performance`

### QA / test engineer (9)
`test-planning` · `unit-testing`* · `blackjack-edge-cases`* · `end-to-end-testing` · `interaction-testing` · `accessibility-testing` · `performance-testing` · `deploy-verification` · `bug-reporting`

### Netlify expert (7)
`netlify-deploy` · `netlify-toml-config` · `netlify-deploy-previews` · `netlify-rollbacks` · `netlify-functions` · `netlify-blobs` · `netlify-cli`

\* shared skill

## Suggested build order for skills

1. **Domain knowledge** (it unblocks everything else): `deck-of-cards-api`, `blackjack-rules`, `basic-strategy-tables`, `blackjack-edge-cases`, `known-house-edge-benchmarks`
2. **Coordination:** the orchestrator and meta agent skills
3. **Experience:** `glassmorphism-design`, `microinteraction-design`, `21st-dev-components`, `reactbits-components`, `design-tokens`
4. **Engineering and platform:** everything else
