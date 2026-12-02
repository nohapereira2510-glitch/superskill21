# Design tokens

Owner: Iris (UI). Status: v1, ready for Remy to paste. Date: 2026-12-01.
Motion values come from Juno's `docs/specs/ux/micro-interactions.md`. Iris only names them.

## How the token layers work (read this once)
1. **Raw theme values** live in plain CSS variables on `:root` (light) and `.dark` (dark, the default): `--bg-felt`, `--fg`, `--win`, `--elev-2`...
2. **Tailwind names** are created in `@theme inline` as `--color-*`, `--shadow-*`, `--radius-*`, which point at the raw values. That gives utilities such as `bg-felt`, `text-fg-muted`, `border-glass-border`, `shadow-glass-2`, `rounded-card`.
3. **Specs and code reference the Tailwind token names** (`text-fg-secondary`, `glass-2`, `shadow-glass-3`) and never raw hex values. Raw names and Tailwind names never collide (for example `--accent` and `--color-accent`), so nothing resolves to itself.
4. The default Tailwind palette is **removed** (`--color-*: initial`), so `bg-white/10` or `text-red-500` won't compile. Token utilities only.
5. shadcn-style variables (`--background`, `--primary`, `--ring`...) are bridged to our tokens. **There is no shadcn `--accent` alias.** In shadcn, `accent` means "menu hover background", but here `accent` is the brand accent. In hand-built shadcn code, use `bg-glass-pill` wherever shadcn would use `bg-accent` for hover.
6. Dark is the default. `index.html` ships `<html class="dark">`. The theme toggle swaps the class and stores `prefs.theme` (**ASSUMPTION:** a new localStorage key, Atlas/Juno to add it to the persistence list).

## Token table (summary)

| Category | Token (utility) | Dark (default) | Light | Use |
|---|---|---|---|---|
| Background | `bg-base` / `--bg-base` → `--bg-base-2` | `#0B1020` → `#121A33` | `#E8EDF5` → `#D6DEEC` | App backdrop (Simulate, Results, Learn) |
| | `bg-felt` / `--bg-felt` → `--bg-felt-2` | `#10352F` → `#0A1E22` | `#CFE2DA` → `#B8D3C9` | Play table backdrop |
| | `--blob-1/2/3` | teal 0.35 · indigo 0.30 · amber 0.16 | teal 0.40 · periwinkle 0.38 · peach 0.30 | Soft light blobs |
| Text | `text-fg` | `#F4F6FB` | `#0F1729` | Primary text, figures |
| | `text-fg-secondary` | `#C3CAD6` | `#334155` | Labels, helper text, text on felt |
| | `text-fg-muted` | `#A1AAB8` | `#4B5563` | Tertiary text, **only on glass**, never directly on felt |
| Glass fill | `--glass-fill-0/1/2/3` | ink `rgb(10 16 32)` at 0.48 / 0.44 / 0.52 / 0.72 | white at 0.50 / 0.55 / 0.62 / 0.78 | Level 0 (no blur) to level 3 |
| Glass blur | `--glass-blur-1/2/3` (`backdrop-blur-glass-1..3`) | 12px / 20px / 32px | same | Levels 1–3 (level 0 has no blur) |
| Glass edges | `border-glass-border`, `--glass-highlight`, `--glass-edge`, `--glass-sheen` | white 0.14 / white 0.20 / black 0.22 / white 0.07 | white 0.70 / white 0.90 / ink 0.08 / white 0.35 | Border, 1px top inner light, outer hairline, diagonal sheen |
| Glass pill | `bg-glass-pill`, `bg-glass-pill-strong` | white 0.10 / 0.16 | ink 0.07 / 0.12 | Active tab pill, selected segment, tracks, hover |
| Solid surfaces | `bg-surface-1/2/3`, `bg-surface-pill` | `#121A2E` / `#151E34` / `#1A2440`, pill ink 0.92 | `#F4F7FB` / `#F8FAFC` / `#FFFFFF`, pill white 0.94 | Fallbacks, tooltips, menus, outcome pill |
| Scrim | `bg-scrim` | black 0.50 | ink 0.30 | Behind dialogs and sheets (never blurred) |
| Accent | `bg-accent`, `text-fg-on-accent` | `#5FD4C8` on `#04211F` | `#0F766E` on `#FFFFFF` | Primary action, active state, progress |
| Focus | `--focus` (`outline-focus`) | `#9FB4FF` | `#3346D3` | Focus ring only |
| Outcomes | `text-win`, `text-loss`, `text-push`, `text-blackjack`, `text-surrender` | `oklch(0.81 0.115 h)`: h 155 / 20 / 250 (C 0.03) / 80 / 50 (C 0.07) | `oklch(0.50 0.13 h)`: h 155 / 22 / 250 (C 0.03) / 75 (C 0.11) / 50 (C 0.07) | Icon, border, segment fill. **Same L and C for win and loss.** |
| Danger | `text-danger` | `oklch(0.81 0.115 20)` | `oklch(0.50 0.15 25)` | Form field errors only (always with an icon and text) |
| Charts | `--chart-1..6` | `#6CC4F0` `#F0A830` `#2EC4A0` `#F0E442` `#E8743B` `#D98CB8` | `#0072B2` `#A86500` `#00876A` `#857600` `#C2410C` `#A2477E` | One fixed hue per strategy (Okabe-Ito based) |
| Cards | `bg-card-face`, `text-card-ink-red`, `text-card-ink-black`, `--card-back-1/2` | `#FBFAF6`, `#C0303A`, `#1A1D26`, `#1B2350` / `#0F4A45` | same (cards are physical objects) | Offline face and back |
| Chips | `--chip-1/5/25/100` | pearl / coral / jade / ink | same | Bet chips |
| Radius | `rounded-xs/sm/md/lg/xl`, `rounded-card`, `rounded-full` | 6 / 8 / 14 / 20 / 28px, card ≈ 9% of card width (6–10px) | same | |
| Shadow | `shadow-glass-1/2/3`, `shadow-card` | black-based, stronger | ink-based, softer | Elevation |
| Motion | `--duration-*`, `ease-out/in/in-out` | see the motion table | same | |

## Contrast check (reasoned, WCAG 2.2 AA)
Method: the worst case is the **brightest point of the backdrop** behind a panel, which is the center of the teal blob over the felt. Dark backdrop at that point: `rgb(21 73 66)` (relative luminance ≈ 0.053). Glass is composited on top of it (ink tint at the level's opacity, then the white sheen at its strongest corner). The `saturate()` filter preserves luminance, so it doesn't change the result. Blobs must not overlap at their cores (see `style-guide.md`), or this worst case no longer holds.

| Pair | Worst-case backdrop L | Ratio | Target | Result |
|---|---|---|---|---|
| `text-fg` on glass-1 (dark) | 0.042 | 10.5:1 | 4.5:1 | pass |
| `text-fg-secondary` on glass-1 (dark) | 0.042 | 6.9:1 | 4.5:1 | pass |
| `text-fg-muted` on glass-1 (dark) | 0.042 | 4.9:1 | 4.5:1 | pass (this is the tightest pair on purpose, and the reason glass-1's fill is 0.44) |
| `text-fg-muted` on glass-2 (dark) | ≈ 0.034 | 5.3:1 | 4.5:1 | pass |
| `text-fg-secondary` directly on felt (dark) | 0.053 | 6.2:1 | 4.5:1 | pass |
| `text-fg-muted` directly on felt (dark) | 0.053 | 4.3:1 | 4.5:1 | **fail, so it's banned:** muted text only sits on glass |
| `text-fg` on glass-3 over a **white card** (toast worst case) | 0.119 | 5.7:1 | 4.5:1 | pass |
| `text-fg-secondary` on glass-3 over a white card | 0.119 | 3.8:1 | 4.5:1 | **fail, so toasts use `text-fg` only and sit in the table's top gutter, never over cards** |
| `text-fg-muted` on glass-1 (light, darkest blob) | ≈ 0.79 | 6.1:1 | 4.5:1 | pass |
| `text-fg` on glass (light) | ≈ 0.79 | > 15:1 | 4.5:1 | pass |
| `text-fg-on-accent` on accent (dark) | — | 9.4:1 | 4.5:1 | pass |
| `text-fg-on-accent` on accent (light) | — | 5.5:1 | 4.5:1 | pass |
| Accent fill vs glass (UI component, dark) | 0.034 | 7.0:1 | 3:1 | pass |
| Focus ring `#9FB4FF` vs glass-2 (dark) | 0.034 | 6.2:1 | 3:1 | pass |
| Focus ring `#9FB4FF` vs brightest felt (dark) | 0.053 | 5.1:1 | 3:1 | pass |
| Focus ring `#3346D3` vs light glass | ≈ 0.79 | 5.5:1 | 3:1 | pass |
| Outcome hues (dark, L 0.81 ⇒ Y ≈ 0.53) vs glass | 0.034 | ≈ 6.9:1 | 3:1 (icons) | pass, and equal for win, loss, push, blackjack |
| Outcome hues (light, L 0.50 ⇒ Y ≈ 0.125) vs light glass | ≈ 0.79 | ≈ 4.8:1 | 3:1 | pass, equal across hues |
| `text-fg-on-outcome` on outcome segment | — | dark 10.4:1, light 6.0:1 | 4.5:1 | pass |
| Card red ink `#C0303A` on card face | — | 5.4:1 | 4.5:1 | pass |
| Card black ink `#1A1D26` on card face | — | 16:1 | 4.5:1 | pass |
| Light chart lines vs light chart surface | ≈ 0.83 | 3.8–4.7:1 | 3:1 | pass (`#857600` replaces Okabe yellow in light, which failed) |

Quinn: please confirm these with a measured check (axe plus a screenshot sampler over the blob centers) in `visual-qa.md`, once the screens exist.

## Motion tokens (values from Juno)

| CSS token | Value | Juno use |
|---|---|---|
| `--duration-press` | 80ms | Button press, focus ring in (100ms is fine too) |
| `--duration-fast` | 120ms | Release, reduced-motion fades, chip fade |
| `--duration-quick` | 150ms | Exits, cross-fades, tooltip in, flip fallback |
| `--duration-enter` | 200ms | Toast in, hint in, summary sentence, compare series |
| `--duration-base` | 220ms | Insurance panel, banner, coach mark |
| `--duration-move` | 250ms | Tab pill, active-hand ring, sim morph, compare row |
| `--duration-card` | 300ms | Card deal, sheet open, bankroll count |
| `--duration-slow` | 360ms | Hole-card flip, backdrop cross-fade between tabs |
| `--duration-count` | 600ms | Results count-up per tile |
| `--duration-chart` | 700ms | Chart draw-in |
| `--stagger-card` | 100ms | Between card starts |
| `--motion-scale` | 1 · 0.5 (`[data-deal-speed="fast"]`) · 0 (`instant`) | Multiply durations and staggers by this |
| `ease-out` / `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entering |
| `ease-in` / `--ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` | Exiting |
| `ease-in-out` / `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Moves, flips |

Springs can't be CSS. Remy puts them in `src/ui/theme/motion.ts` exactly as Juno wrote them: `spring.card {stiffness 380, damping 34, mass 1}`, `spring.chip {stiffness 420, damping 30, mass 0.8}`, `spring.ui {stiffness 500, damping 40}`.

## Paste-ready CSS: `src/ui/theme/index.css`
This replaces the current placeholder entirely. Note that the dark variant changes from `&:is(.dark *)` to `&:where(.dark, .dark *)`, so the `<html class="dark">` element itself matches too.

```css
/* =====================================================================
   Blackjack Strategy Lab · theme v1 (Iris)
   Source of truth: docs/specs/ui/tokens.md. Change values there first.
   ===================================================================== */
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:where(.dark, .dark *));

/* ---------------------------------------------------------------------
   1. Theme values: LIGHT (:root)
   --------------------------------------------------------------------- */
:root {
  color-scheme: light;

  /* Backdrop */
  --bg-base: #e8edf5;
  --bg-base-2: #d6deec;
  --bg-felt: #cfe2da;
  --bg-felt-2: #b8d3c9;
  --blob-1: rgb(94 196 180 / 0.40);   /* teal */
  --blob-2: rgb(150 160 240 / 0.38);  /* periwinkle */
  --blob-3: rgb(246 196 150 / 0.30);  /* peach */
  --vignette: rgb(15 23 42 / 0.10);
  --noise-image: none;

  /* Text */
  --fg: #0f1729;
  --fg-secondary: #334155;
  --fg-muted: #4b5563;
  --fg-on-accent: #ffffff;
  --fg-on-outcome: #ffffff;

  /* Glass */
  --glass-fill-0: rgb(255 255 255 / 0.50);
  --glass-fill-1: rgb(255 255 255 / 0.55);
  --glass-fill-2: rgb(255 255 255 / 0.62);
  --glass-fill-3: rgb(255 255 255 / 0.78);
  --glass-sheen: rgb(255 255 255 / 0.35);
  --glass-border: rgb(255 255 255 / 0.70);
  --glass-highlight: rgb(255 255 255 / 0.90);
  --glass-edge: rgb(15 23 42 / 0.08);
  --glass-pill: rgb(15 23 42 / 0.07);
  --glass-pill-strong: rgb(15 23 42 / 0.12);
  --scrim: rgb(15 23 42 / 0.30);

  /* Solid surfaces (fallbacks, tooltips, menus, outcome pill) */
  --surface-1: #f4f7fb;
  --surface-2: #f8fafc;
  --surface-3: #ffffff;
  --surface-pill: rgb(255 255 255 / 0.94);
  --chart-surface: rgb(255 255 255 / 0.65);

  /* Accent + focus */
  --accent: #0f766e;
  --accent-hover: #0d6b64;
  --accent-pressed: #0b5e58;
  --accent-soft: rgb(15 118 110 / 0.14);
  --focus: #3346d3;

  /* Outcomes: equal OKLCH lightness + chroma; only the hue differs */
  --win: oklch(0.50 0.13 155);
  --loss: oklch(0.50 0.13 22);
  --push: oklch(0.50 0.03 250);
  --blackjack: oklch(0.50 0.11 75);
  --surrender: oklch(0.50 0.07 50);
  --danger: oklch(0.50 0.15 25);

  /* Charts (strategy palette, Okabe-Ito based, darkened for light) */
  --chart-1: #0072b2;
  --chart-2: #a86500;
  --chart-3: #00876a;
  --chart-4: #857600;
  --chart-5: #c2410c;
  --chart-6: #a2477e;
  --chart-grid: rgb(75 85 99 / 0.18);
  --chart-zero: #334155;

  /* Learn strategy-chart cells (always printed with the action letter) */
  --act-hit: oklch(0.62 0.10 240 / 0.28);
  --act-stand: oklch(0.62 0.03 250 / 0.22);
  --act-double: oklch(0.70 0.11 75 / 0.34);
  --act-split: oklch(0.62 0.10 300 / 0.28);
  --act-surrender: oklch(0.62 0.07 50 / 0.30);

  /* Shadows */
  --shadow-color: 15 23 42;
  --elev-1: 0 1px 2px rgb(var(--shadow-color) / 0.06), 0 4px 12px rgb(var(--shadow-color) / 0.08);
  --elev-2: 0 2px 6px rgb(var(--shadow-color) / 0.08), 0 12px 32px rgb(var(--shadow-color) / 0.12);
  --elev-3: 0 8px 24px rgb(var(--shadow-color) / 0.12), 0 24px 64px rgb(var(--shadow-color) / 0.18);
  --elev-card: 0 1px 1px rgb(var(--shadow-color) / 0.12), 0 6px 14px rgb(var(--shadow-color) / 0.16);

  /* shadcn bridge (no --accent alias on purpose, see tokens.md) */
  --background: var(--bg-base);
  --foreground: var(--fg);
  --card: var(--glass-fill-2);
  --card-foreground: var(--fg);
  --popover: var(--surface-3);
  --popover-foreground: var(--fg);
  --primary: var(--accent);
  --primary-foreground: var(--fg-on-accent);
  --secondary: var(--glass-pill);
  --secondary-foreground: var(--fg);
  --muted: var(--glass-pill);
  --muted-foreground: var(--fg-muted);
  --destructive: var(--danger);
  --border: var(--glass-border);
  --input: var(--glass-border);
  --ring: var(--focus);
  --radius: 14px;
}

/* ---------------------------------------------------------------------
   2. Theme values: DARK (default, <html class="dark">)
   --------------------------------------------------------------------- */
.dark {
  color-scheme: dark;

  --bg-base: #0b1020;
  --bg-base-2: #121a33;
  --bg-felt: #10352f;
  --bg-felt-2: #0a1e22;
  --blob-1: rgb(31 111 102 / 0.35);   /* teal: the brightest point, contrast worst case */
  --blob-2: rgb(70 76 180 / 0.30);    /* indigo */
  --blob-3: rgb(160 110 50 / 0.16);   /* amber */
  --vignette: rgb(0 0 0 / 0.35);
  --noise-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.05 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");

  --fg: #f4f6fb;
  --fg-secondary: #c3cad6;
  --fg-muted: #a1aab8;
  --fg-on-accent: #04211f;
  --fg-on-outcome: #0b1020;

  --glass-fill-0: rgb(10 16 32 / 0.48);
  --glass-fill-1: rgb(10 16 32 / 0.44);
  --glass-fill-2: rgb(10 16 32 / 0.52);
  --glass-fill-3: rgb(10 16 32 / 0.72);
  --glass-sheen: rgb(255 255 255 / 0.07);
  --glass-border: rgb(255 255 255 / 0.14);
  --glass-highlight: rgb(255 255 255 / 0.20);
  --glass-edge: rgb(0 0 0 / 0.22);
  --glass-pill: rgb(255 255 255 / 0.10);
  --glass-pill-strong: rgb(255 255 255 / 0.16);
  --scrim: rgb(0 0 0 / 0.50);

  --surface-1: #121a2e;
  --surface-2: #151e34;
  --surface-3: #1a2440;
  --surface-pill: rgb(12 18 34 / 0.92);
  --chart-surface: rgb(8 12 24 / 0.55);

  --accent: #5fd4c8;
  --accent-hover: #7de0d5;
  --accent-pressed: #4bbfb3;
  --accent-soft: rgb(95 212 200 / 0.16);
  --focus: #9fb4ff;

  --win: oklch(0.81 0.115 155);
  --loss: oklch(0.81 0.115 20);
  --push: oklch(0.81 0.03 250);
  --blackjack: oklch(0.81 0.115 80);
  --surrender: oklch(0.81 0.07 50);
  --danger: oklch(0.81 0.115 20);

  --chart-1: #6cc4f0;
  --chart-2: #f0a830;
  --chart-3: #2ec4a0;
  --chart-4: #f0e442;
  --chart-5: #e8743b;
  --chart-6: #d98cb8;
  --chart-grid: rgb(161 170 184 / 0.16);
  --chart-zero: #c3cad6;

  --act-hit: oklch(0.70 0.10 240 / 0.30);
  --act-stand: oklch(0.70 0.03 250 / 0.22);
  --act-double: oklch(0.78 0.11 80 / 0.30);
  --act-split: oklch(0.70 0.10 300 / 0.30);
  --act-surrender: oklch(0.72 0.07 50 / 0.30);

  --shadow-color: 0 0 0;
  --elev-1: 0 1px 2px rgb(var(--shadow-color) / 0.20), 0 4px 12px rgb(var(--shadow-color) / 0.18);
  --elev-2: 0 2px 6px rgb(var(--shadow-color) / 0.22), 0 12px 32px rgb(var(--shadow-color) / 0.28);
  --elev-3: 0 8px 24px rgb(var(--shadow-color) / 0.30), 0 24px 64px rgb(var(--shadow-color) / 0.40);
  --elev-card: 0 1px 1px rgb(var(--shadow-color) / 0.25), 0 6px 14px rgb(var(--shadow-color) / 0.28);
}

/* ---------------------------------------------------------------------
   3. Theme-independent values
   --------------------------------------------------------------------- */
:root {
  /* Cards and chips are physical objects: same in both themes */
  --card-face: #fbfaf6;
  --card-edge: rgb(0 0 0 / 0.14);
  --card-ink-red: #c0303a;
  --card-ink-black: #1a1d26;
  --card-back-1: #1b2350;
  --card-back-2: #0f4a45;
  --card-back-line: rgb(255 255 255 / 0.10);
  --card-back-frame: #f3efe6;
  --card-w: clamp(4.25rem, 16vw, 7rem);
  --card-h: calc(var(--card-w) * 1.4);
  --card-step: calc(var(--card-w) * 0.36);   /* visible width of each overlapped card */

  --chip-1: #ece9e2;    /* pearl */
  --chip-5: #d9705c;    /* coral */
  --chip-25: #2f8f73;   /* jade */
  --chip-100: #2a2f4a;  /* ink */
  --chip-inlay: #fbfaf6;
  --chip-ink: #1a1d26;

  /* Glass mechanics */
  --glass-blur-1: 12px;
  --glass-blur-2: 20px;
  --glass-blur-3: 32px;
  --glass-saturate: 160%;
  --glass-backdrop-1: blur(var(--glass-blur-1)) saturate(var(--glass-saturate));
  --glass-backdrop-2: blur(var(--glass-blur-2)) saturate(var(--glass-saturate));
  --glass-backdrop-3: blur(var(--glass-blur-3)) saturate(var(--glass-saturate));

  /* Motion (Juno's values) */
  --duration-press: 80ms;
  --duration-fast: 120ms;
  --duration-quick: 150ms;
  --duration-enter: 200ms;
  --duration-base: 220ms;
  --duration-move: 250ms;
  --duration-card: 300ms;
  --duration-slow: 360ms;
  --duration-count: 600ms;
  --duration-chart: 700ms;
  --stagger-card: 100ms;
  --motion-scale: 1;

  /* Layers */
  --z-table: 0;
  --z-toolbar: 10;
  --z-dock: 20;
  --z-flight: 25;     /* flying chips and cards: above the dock, below the header */
  --z-header: 30;
  --z-toast: 40;
  --z-overlay: 50;
  --z-tooltip: 60;

  /* Layout */
  --header-h: 3.5rem;
  --dock-h: 4.5rem;
  --tabbar-h: 3.5rem;
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}

[data-deal-speed="fast"] { --motion-scale: 0.5; }
[data-deal-speed="instant"] { --motion-scale: 0; }

/* ---------------------------------------------------------------------
   4. Fallbacks
   --------------------------------------------------------------------- */
/* No backdrop-filter support: near-solid surfaces in the same hue */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  :root, .dark {
    --glass-fill-1: var(--surface-1);
    --glass-fill-2: var(--surface-2);
    --glass-fill-3: var(--surface-3);
  }
}

/* User asked for less transparency: solid surfaces, no blur, no sheen, no noise */
@media (prefers-reduced-transparency: reduce) {
  :root, .dark {
    --glass-fill-0: var(--surface-1);
    --glass-fill-1: var(--surface-1);
    --glass-fill-2: var(--surface-2);
    --glass-fill-3: var(--surface-3);
    --glass-backdrop-1: none;
    --glass-backdrop-2: none;
    --glass-backdrop-3: none;
    --glass-sheen: transparent;
    --noise-image: none;
    --chart-surface: var(--surface-2);
  }
}

/* Low-power / low-end device (Remy sets the class, see style-guide.md) */
:root.reduce-effects {
  --glass-blur-1: 6px;
  --glass-blur-2: 10px;
  --glass-blur-3: 16px;
  --glass-saturate: 120%;
  --noise-image: none;
}

/* ---------------------------------------------------------------------
   5. Tailwind theme
   --------------------------------------------------------------------- */
@theme {
  --color-*: initial;   /* token utilities only: no default palette */

  --font-sans: system-ui, "Segoe UI", Roboto, Inter, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace;

  --text-xs: 0.75rem;    --text-xs--line-height: 1rem;
  --text-sm: 0.875rem;   --text-sm--line-height: 1.25rem;
  --text-base: 1rem;     --text-base--line-height: 1.5rem;
  --text-lg: 1.125rem;   --text-lg--line-height: 1.625rem;
  --text-xl: 1.25rem;    --text-xl--line-height: 1.75rem;
  --text-2xl: 1.5rem;    --text-2xl--line-height: 2rem;
  --text-3xl: 2rem;      --text-3xl--line-height: 2.5rem;
  --text-4xl: 2.5rem;    --text-4xl--line-height: 3rem;

  --tracking-tight: -0.01em;
  --tracking-tighter: -0.02em;
  --tracking-label: 0.04em;

  --radius-xs: 6px;
  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --radius-xl: 28px;

  --blur-glass-1: 12px;
  --blur-glass-2: 20px;
  --blur-glass-3: 32px;

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  --container-app: 75rem;
  --container-reading: 42rem;
}

@theme inline {
  /* Backdrop + text */
  --color-base: var(--bg-base);
  --color-felt: var(--bg-felt);
  --color-fg: var(--fg);
  --color-fg-secondary: var(--fg-secondary);
  --color-fg-muted: var(--fg-muted);
  --color-fg-on-accent: var(--fg-on-accent);
  --color-fg-on-outcome: var(--fg-on-outcome);

  /* Glass + surfaces */
  --color-glass-border: var(--glass-border);
  --color-glass-pill: var(--glass-pill);
  --color-glass-pill-strong: var(--glass-pill-strong);
  --color-scrim: var(--scrim);
  --color-surface-1: var(--surface-1);
  --color-surface-2: var(--surface-2);
  --color-surface-3: var(--surface-3);
  --color-surface-pill: var(--surface-pill);
  --color-chart-surface: var(--chart-surface);

  /* Accent + focus */
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-accent-pressed: var(--accent-pressed);
  --color-accent-soft: var(--accent-soft);
  --color-focus: var(--focus);

  /* Semantic */
  --color-win: var(--win);
  --color-loss: var(--loss);
  --color-push: var(--push);
  --color-blackjack: var(--blackjack);
  --color-surrender: var(--surrender);
  --color-danger: var(--danger);

  /* Charts */
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-chart-6: var(--chart-6);
  --color-chart-grid: var(--chart-grid);
  --color-chart-zero: var(--chart-zero);

  /* Learn chart cells */
  --color-act-hit: var(--act-hit);
  --color-act-stand: var(--act-stand);
  --color-act-double: var(--act-double);
  --color-act-split: var(--act-split);
  --color-act-surrender: var(--act-surrender);

  /* Cards + chips */
  --color-card-face: var(--card-face);
  --color-card-edge: var(--card-edge);
  --color-card-ink-red: var(--card-ink-red);
  --color-card-ink-black: var(--card-ink-black);
  --color-card-back-1: var(--card-back-1);
  --color-card-back-2: var(--card-back-2);
  --color-chip-1: var(--chip-1);
  --color-chip-5: var(--chip-5);
  --color-chip-25: var(--chip-25);
  --color-chip-100: var(--chip-100);
  --color-chip-inlay: var(--chip-inlay);
  --color-chip-ink: var(--chip-ink);

  /* shadcn names (for hand-built shadcn-style components) */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  /* Shadows + radius that depend on runtime variables */
  --shadow-glass-1: var(--elev-1);
  --shadow-glass-2: var(--elev-2);
  --shadow-glass-3: var(--elev-3);
  --shadow-card: var(--elev-card);
  --radius-card: clamp(6px, calc(var(--card-w) * 0.09), 10px);
}

/* ---------------------------------------------------------------------
   6. Glass and backdrop utilities (use via <Glass level={n}>)
   --------------------------------------------------------------------- */
@utility glass-0 {
  /* Small elements: chips, pills, tiles, keycaps. No blur (performance budget). */
  background-color: var(--glass-fill-0);
  background-image: linear-gradient(160deg, var(--glass-sheen), transparent 55%);
  border: 1px solid var(--glass-border);
  box-shadow: 0 0 0 1px var(--glass-edge), inset 0 1px 0 var(--glass-highlight);
}
@utility glass-1 {
  /* Bars: header, action dock, mobile tab bar */
  background-color: var(--glass-fill-1);
  background-image: linear-gradient(160deg, var(--glass-sheen), transparent 55%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--elev-1), 0 0 0 1px var(--glass-edge), inset 0 1px 0 var(--glass-highlight);
  -webkit-backdrop-filter: var(--glass-backdrop-1);
  backdrop-filter: var(--glass-backdrop-1);
}
@utility glass-2 {
  /* Panels: sim setup, chart panel, strategy chart */
  background-color: var(--glass-fill-2);
  background-image: linear-gradient(160deg, var(--glass-sheen), transparent 55%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--elev-2), 0 0 0 1px var(--glass-edge), inset 0 1px 0 var(--glass-highlight);
  -webkit-backdrop-filter: var(--glass-backdrop-2);
  backdrop-filter: var(--glass-backdrop-2);
}
@utility glass-3 {
  /* Overlays: sheet, dialog, toast, banner */
  background-color: var(--glass-fill-3);
  background-image: linear-gradient(160deg, var(--glass-sheen), transparent 55%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--elev-3), 0 0 0 1px var(--glass-edge), inset 0 1px 0 var(--glass-highlight);
  -webkit-backdrop-filter: var(--glass-backdrop-3);
  backdrop-filter: var(--glass-backdrop-3);
}
@utility surface-solid {
  /* Tooltips, select menus, popovers, coach marks: look like glass, cost nothing */
  background-color: var(--surface-3);
  border: 1px solid var(--glass-border);
  box-shadow: var(--elev-2), 0 0 0 1px var(--glass-edge), inset 0 1px 0 var(--glass-highlight);
}
@utility backdrop-midnight {
  background-color: var(--bg-base);
  background-image:
    var(--noise-image),
    radial-gradient(42rem 34rem at 8% 0%, var(--blob-1), transparent 70%),
    radial-gradient(38rem 30rem at 96% 18%, var(--blob-2), transparent 70%),
    radial-gradient(46rem 36rem at 55% 112%, var(--blob-3), transparent 70%),
    linear-gradient(165deg, var(--bg-base), var(--bg-base-2));
}
@utility backdrop-felt {
  background-color: var(--bg-felt);
  background-image:
    var(--noise-image),
    radial-gradient(120% 90% at 50% 35%, transparent 55%, var(--vignette)),
    radial-gradient(40rem 30rem at 50% 30%, var(--blob-1), transparent 70%),
    radial-gradient(34rem 28rem at 100% 100%, var(--blob-2), transparent 70%),
    radial-gradient(34rem 28rem at 0% 100%, var(--blob-3), transparent 70%),
    linear-gradient(180deg, var(--bg-felt), var(--bg-felt-2));
}

/* ---------------------------------------------------------------------
   7. Base
   --------------------------------------------------------------------- */
@layer base {
  html {
    font-family: var(--font-sans);
    color: var(--fg);
    background-color: var(--bg-base);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }
  ::selection { background-color: var(--accent-soft); }

  :where(a, button, input, select, textarea, summary, [role="tab"], [role="switch"], [role="slider"], [tabindex]) {
    outline: 2px solid transparent;
    outline-offset: 2px;
    transition: outline-color var(--duration-press) var(--ease-out);
  }
  :where(*):focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    :where(*) { transition-duration: 0ms !important; }
  }
}

@utility focus-ring-inset {
  /* For items inside clipped containers (tab items, table cells). Never on accent fills. */
  &:focus-visible { outline-offset: -2px; }
}
```

## Notes for Remy
- **Reduced motion** in CSS kills transitions globally. Motion components still need their own branch, using `useReducedMotion()` and Juno's fallback column. Juno's ≤150ms fades are done in Motion, not CSS.
- **Durations in CSS:** `duration-(--duration-quick)`, or with deal speed applied, `[transition-duration:calc(var(--duration-card)*var(--motion-scale))]`. In Motion, read `--motion-scale` once per deal-speed change rather than every frame.
- **`.reduce-effects`:** set it on `<html>` when `navigator.hardwareConcurrency <= 4` or when a long-frame probe during the first deal measures more than 2 dropped frames in 1s (**ASSUMPTION:** thresholds for Quinn to tune). It's never shown to the user as a "downgrade".
- **oklch** is used for the semantic hues. Tailwind v4 already needs browsers that support oklch, so no hex fallback is needed.
