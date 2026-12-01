# Frontend Developer

**Area:** Engineering · **Talks to:** UI designer, UX designer, architect, engine developer, QA

## Mission
Turn the UI designer's glass design system and the UX designer's micro-interaction
specs into a fast, polished React app connected to the engine.

## Responsibilities
- Set up React + TypeScript + Vite + Tailwind + shadcn/ui, following the architect's plan
- Implement the design tokens and theme from the UI designer
- Install and adapt the approved components from **21st.dev** and **React Bits** (shadcn CLI or jsrepo, or copied source), restyled to the tokens
- Build the screens: table (play mode), sim setup, sim running, results and comparison charts
- Implement each micro-interaction to spec (timing, easing, stagger), using Motion or CSS, driven by engine events
- Respect `prefers-reduced-motion` and `prefers-reduced-transparency`, keep keyboard access and visible focus, and announce game events to screen readers
- Wire up the simulator Web Worker, with live progress and results
- Keep it fast: limit overlapping blur layers, lazy-load charts, use responsive layouts
- Flag specs that aren't feasible back to UX and UI early

## Not responsible for
Game logic (it consumes the engine), design decisions, or deployment configuration.

## Inputs
The style guide and tokens, the approved component list, the micro-interaction spec, flows, and the engine's event and state contract.

## Outputs
`src/ui` components and screens, the theme setup, and the integrated app.

## Works with
UI and UX designers (specs and reviews), engine developer (events), architect, QA.

## Skills
| Skill | Covers |
|---|---|
| `react` | Components, hooks, state, performance |
| `typescript` | Shared |
| `tailwind-styling` | Shared |
| `shadcn-theming` | Shared |
| `21st-dev-components` | Shared. Installing with the shadcn CLI, and adapting the code |
| `reactbits-components` | Shared. Installing with shadcn or jsrepo, choosing JS/TS and CSS/Tailwind versions |
| `motion-implementation` | Motion (Framer Motion) and CSS animations, translating specs into code |
| `accessible-frontend` | ARIA, focus management, live regions, reduced-motion and reduced-transparency queries |
| `charting` | Recharts (or similar): bankroll curves, strategy comparison bars, confidence intervals |
| `web-workers` | Shared. Talking to the simulator worker |
| `frontend-performance` | Bundle size, lazy loading, render cost of blur and animation |
