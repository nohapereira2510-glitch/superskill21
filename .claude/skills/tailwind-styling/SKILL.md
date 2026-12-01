---
name: tailwind-styling
description: "Tailwind CSS v4 usage for the lab, covering CSS-first theme config, utilities for glass, dark mode and conventions. Use when writing or specifying Tailwind styles."
user-invocable: false
---

# Tailwind styling (v4; verify details at https://tailwindcss.com/docs)

- Setup with Vite: the `@tailwindcss/vite` plugin. In the main CSS: `@import "tailwindcss";`
- Theme is CSS-first: define tokens in `@theme { --color-felt: …; --radius-lg: 20px; }` and they become utilities (`bg-felt`, `rounded-lg`).
- Glass utilities: `bg-white/10 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-lg`. Wrap repeated recipes in a component (`<Glass level={2}>`), not long class strings.
- Dark mode: class-based (`.dark` on `<html>`), so the user can toggle it, using `@custom-variant dark (&:where(.dark, .dark *));`
- Motion preferences: the `motion-safe:` and `motion-reduce:` variants.
- Conventions: use token-based utilities only (no arbitrary hex values like `bg-[#123]`), order classes layout → box → visual → state, and use `cn()` (clsx + tailwind-merge) for conditional classes.
