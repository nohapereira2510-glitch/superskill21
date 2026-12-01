---
name: 21st-dev-components
description: "Find, judge, install and adapt React plus Tailwind plus shadcn components from 21st.dev. Use when choosing or implementing UI components."
user-invocable: false
---

# 21st.dev components

**What it is:** https://21st.dev, a marketplace of 12,000+ React + Tailwind CSS components, templates and
shadcn themes made by design engineers. There's a free plan with limits, and a paid plan for unlimited AI generation.

**Find:** browse by category (heroes, buttons, cards, dialogs, tabs, inputs, backgrounds, animated). Preview each live.

**Judge each candidate:**
- Fits the glass system? Can it take our tokens? (Iris decides)
- Behavior and motion fit the micro-interaction spec? (Juno decides)
- Accessible: keyboard, focus, ARIA, reduced motion?
- Its dependencies are acceptable (prefer what we already use: Tailwind, shadcn, Motion)?
- Small and easy to read?

**Install:** copy the install command from the component page (a `npx shadcn@latest add "<21st.dev registry URL>"`
command). It adds the source to the project, so we own the code and can restyle it.
Record the exact command in `docs/specs/ui/components.md`.

**Adapt:** replace hard-coded colors and radii with our tokens, and add a reduced-motion branch.
Remove anything unused. Don't use the AI generator features without the user's say-so (paid feature).
