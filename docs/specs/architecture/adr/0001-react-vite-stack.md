# 0001. React + TypeScript + Vite stack with Tailwind v4, shadcn-style components, Motion, Recharts, Vitest
Date: 2026-12-01 · Status: accepted

## Context
The stack is locked by the user (CLAUDE.md). This ADR records the concrete versions and the scaffold choices.
21st.dev and React Bits components are React + Tailwind + shadcn. The build container cannot reach the shadcn,
21st.dev or React Bits registries, but can reach npm.

## Decision
Vite 8 SPA with React 19 and TypeScript 7 (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`verbatimModuleSyntax`). Tailwind CSS 4 through `@tailwindcss/vite`. shadcn-style components are hand-written on the
installed primitives (Radix dialog, tabs, tooltip, switch, select, slider, slot; `class-variance-authority`, `clsx`,
`tailwind-merge`, `lucide-react`, `tw-animate-css`) with `cn()` in `src/ui/lib/utils.ts`. Motion 14 (`motion/react`),
Recharts 3 (+ `react-is` peer). Vitest 5 (node by default, jsdom + Testing Library for UI tests). Playwright later.
All versions pinned exactly (`.npmrc save-exact=true`).

## Alternatives
- `npx shadcn init/add`: the right tool normally, but the registry is unreachable here. Remy can copy component source
  later; the installed packages are the same ones the CLI would add.
- TypeScript 5.x/6.x (JS compiler): 7.0.2 is current and the scaffold builds with `tsc -b`. If a tool proves
  incompatible, pinning back to 6.x is a one-line change.
- Next.js / Remix: server features we don't need (ADR 0005).

## Consequences
- Fast dev server and builds; one tsconfig per environment (app, node configs).
- Kai and Remy never touch `package.json`; dependency additions go through Atlas with an ADR (tech-stack-selection).
- **Follow-up:** Playwright + axe install when Quinn starts e2e (needs its own ADR line only if browsers can't be installed).
