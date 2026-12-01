---
name: design-tokens
description: "Define and name design tokens and map them to CSS variables and the Tailwind theme. Use when creating or changing visual values."
user-invocable: false
---

# Design tokens

Naming: `--<category>-<role>-<variant>`. Reference roles, never raw values, in specs and code.

Categories and starting set:
- **Color:** `--color-bg-base`, `--color-bg-felt`, `--color-surface-glass`, `--color-border-glass`, `--color-text-primary/secondary/muted`, `--color-accent`, `--color-win`, `--color-loss`, `--color-push`, `--color-focus`
- **Glass:** `--glass-blur-1/2/3`, `--glass-opacity-1/2/3`, `--glass-highlight`
- **Radius:** `--radius-sm 8px`, `--radius-md 14px`, `--radius-lg 20px`, `--radius-xl 28px`, `--radius-card 10px`
- **Shadow:** `--shadow-1/2/3`
- **Space:** 4px base scale (4, 8, 12, 16, 24, 32, 48, 64)
- **Type:** `--font-sans`, sizes from `--text-xs` to `--text-4xl`, `--font-weight-regular/medium/semibold`, the tabular-number feature for figures
- **Motion:** `--duration-fast 120ms`, `--duration-base 220ms`, `--duration-slow 360ms`, `--ease-out`, `--ease-in-out`, `--spring-card` (Juno defines the values, Iris names them)

Delivery: CSS variables in `src/ui/theme/tokens.css` (`:root` and `.dark`), exposed to Tailwind through `@theme` and to shadcn through its variables.
