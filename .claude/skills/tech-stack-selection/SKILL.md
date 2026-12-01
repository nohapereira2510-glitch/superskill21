---
name: tech-stack-selection
description: "Choose and justify libraries for the lab. The stack is locked unless an ADR changes it. Use when evaluating or adding a dependency."
user-invocable: false
---

# Tech stack selection

Locked stack: React + TypeScript + Vite · Tailwind CSS (v4) + shadcn/ui · 21st.dev + React Bits components ·
Motion (`motion/react`) · Recharts · Vitest + Testing Library · Playwright (+ axe) · Netlify.

To add a dependency, it must satisfy all of these:
1. It solves a real spec requirement that the current stack doesn't.
2. It's maintained (recent releases), licensed MIT/Apache/BSD, and has an acceptable bundle size.
3. It doesn't duplicate an existing library (no second animation or charting library).
4. It's recorded in an ADR with the alternatives considered.
Pin exact versions in `package.json`. Check the current version and its docs before adding it, rather than relying on memory.
