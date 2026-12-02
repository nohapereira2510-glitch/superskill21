# Screen: App shell (header, tabs, bottom bar, footer disclaimer)

Owner: Iris (UI). Structure: Juno's `information-architecture.md`. Tokens: `../tokens.md`. Components: `../components.md`.

## Desktop and tablet (≥ `md`, 768px)

```
┌──────────────────────────────── glass-1 header, sticky top-0, h-(--header-h) 56px, z-(--z-header) ───────────────────────────────┐
│ [mark] Strategy Lab      ( Play ) Simulate  Results  Learn                                   About   [◐ theme]           │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
  <Backdrop variant="felt|midnight"> (fixed, -z-1)

  <main> max-w-app mx-auto px-6 lg:px-8 pt-6 pb-12
      …screen…

  footer: disclaimer line (centered)
```

| Element | Spec |
|---|---|
| Header bar | `<Glass level={1}>`, full width, square corners, bottom border only (`border-b border-glass-border`, no side borders). Inner row: `max-w-app mx-auto h-14 px-6 lg:px-8 flex items-center gap-6` |
| Wordmark | An original mark: two overlapping 16px squares with `rounded-xs` corners, stroke `text-accent` at 1.75px, the second rotated 12°. Then "Strategy Lab" in `text-base font-semibold tracking-tight text-fg`. It isn't a link target for tests. It links to Play |
| Tabs | Centered `Tabs` (nav variant). Items `h-9 px-4 rounded-full text-sm font-medium`. Inactive `text-fg-secondary`, hover `text-fg`. Active `text-fg` over a sliding pill `bg-glass-pill-strong` + `inset 0 1px 0 var(--glass-highlight)` (`layoutId="nav-pill"`, Juno row 28). Focus: `focus-ring-inset` |
| Tab badges | Simulate while running: a `tabular-nums text-xs font-medium` percent in a `glass-0 rounded-full px-1.5 h-5` pill, right of the label. Results after a finish: a 6px dot in `bg-accent`, top right of the label. Error: a 6px dot in `bg-push` plus the aria-label (Juno: red-free) |
| About | `text-sm text-fg-secondary hover:text-fg`, underline on hover |
| Theme toggle | Ghost icon button 36×36 `rounded-full`, lucide `Moon` (in light) / `Sun` (in dark), `aria-label="Switch to light theme"` / `"…dark theme"` |
| Blur count | 1 (header) |

## Mobile (< `md`)

```
┌──────── glass-1 header 48px ────────┐
│ [mark] Strategy Lab        [◐]      │
└─────────────────────────────────────┘
   …screen… (pb = dock height + tab bar + safe area)

┌──────── glass-1 bottom dock, rounded-t-lg, z-(--z-dock) ────────┐
│  (Play only) action row / insurance panel                       │
│ ─ hairline border-t border-glass-border ─                       │
│  [♠ Play]  [▶ Simulate]  [▥ Results]  [◫ Learn]                 │
│  padding-bottom: var(--safe-bottom)                             │
└─────────────────────────────────────────────────────────────────┘
```

| Element | Spec |
|---|---|
| Header | `glass-1`, `h-12 px-4`. Wordmark + theme toggle only. About lives in the Learn footer (Juno) |
| Bottom tab bar | Part of **one** `glass-1` bottom dock (shared with Play's action bar, so it's a single blurred surface). Four equal items, each ≥ 44×44 (`h-14`). Icon 20px above a `text-xs font-medium` label. Lucide icons: `Spade` (Play), `FlaskConical` (Simulate), `ChartLine` (Results), `BookOpen` (Learn). Inactive `text-fg-secondary`. Active `text-fg` with a `bg-glass-pill-strong rounded-full` pill (h-8 w-14) behind the icon, `layoutId="nav-pill-mobile"` |
| Safe area | Dock `pb-(--safe-bottom)`. Page content gets bottom padding equal to the dock height + `--safe-bottom` + 16px |
| Badges | Same tokens as desktop, placed top right of the icon |
| Blur count | 2 (header + dock) |

## Footer disclaimer (every screen)
- Text `disclaimer.short`, then a `·` and an "About" link.
- `text-xs text-fg-secondary text-center`, `py-6`. Sits directly on the backdrop with no glass (secondary passes 6.2:1 on the brightest felt). The link is `underline underline-offset-2 hover:text-fg`.
- Play: the line sits just under the table, above the dock on mobile, and is always visible without scrolling at ≥ 390×700 (Juno: "under the table").
- Results adds Priya's educational line (`presentation-guide.md` §1.6) as a second line in the same style.

## Global overlays
- **Toast region:** desktop, top center of the content area, `top-[calc(var(--header-h)+12px)]`. On Play it sits inside the table's reserved top gutter (see `play.md`). Mobile: the same, under the header. Max 2 stacked, gap 8px. `z-(--z-toast)`.
- **Skeleton (app load over 300ms):** glass-0 blocks shaped like the table (2 card slots per row + the dock), no shimmer, a static `bg-glass-pill` fill. No splash screen.
- **Fatal error (`error.app`):** a centered `glass-3` card, `max-w-sm p-6 rounded-xl`, lucide `TriangleAlert` in `text-fg-secondary` (not red), the message in `text-fg`, and a **Reload** primary button.
