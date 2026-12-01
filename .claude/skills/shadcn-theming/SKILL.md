---
name: shadcn-theming
description: "Customize the shadcn/ui theme and component variants to match the glass system. Use when setting up or styling shadcn components."
user-invocable: false
---

# shadcn/ui theming (verify at https://ui.shadcn.com/docs)

- Init: `npx shadcn@latest init` creates `components.json` and theme CSS variables. Add components with `npx shadcn@latest add button dialog tabs …`. The source lands in `src/ui/components/ui/` and we own it.
- Theme variables (in `:root` and `.dark`): `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`. Map them onto our tokens (for example `--card: var(--color-surface-glass)`).
- Glass variants: add a `variant: "glass"` to Card, Dialog, Popover and Button through their `cva` definitions, rather than overriding with ad-hoc classes.
- 21st.dev components install into the same shadcn structure, so restyle them through the same variables.
- Keep the accessibility that Radix-based primitives provide (focus trapping, ARIA). Don't replace them with plain divs.
