# Style guide: "Frosted Lab"

Owner: Iris (UI). Status: v1 for today's build. Date: 2026-12-01.
Values live in [`tokens.md`](tokens.md). This file explains **how** to use them. Every reference here is a token or utility name, never a raw value.

**The feeling:** calm, premium, quiet. Frosted panels float over a softly lit felt or midnight backdrop. Light catches their top edges. Cards are the only fully opaque, bright objects on the table, so the eye goes to them first.
**Originality:** Apple-inspired material only. No Apple icons, SF fonts, wallpapers or "Liquid Glass" assets. No real casino's felt, logo, chip design or card back. Icons come from `lucide-react` (ISC licence, already installed).

---

## 1. Backdrop
| Screen | Utility | Description |
|---|---|---|
| Play | `backdrop-felt` | A deep felt-green vertical gradient (`--bg-felt` → `--bg-felt-2`), a soft vignette, a teal light blob over the table center, indigo and amber blobs in the bottom corners, and a fine noise grain (dark only). |
| Simulate, Results, Learn, About | `backdrop-midnight` | A midnight gradient (`--bg-base` → `--bg-base-2`) with teal (top left), indigo (top right) and amber (bottom) blobs, plus noise. |

- Rendered by a `<Backdrop variant>` component: a `position: fixed; inset: 0; z-index: -1` layer, so scrolling never repaints it (no `background-attachment: fixed`, which is janky on iOS).
- Switching tabs cross-fades the two backdrop layers by opacity over `--duration-slow`, with `ease-in-out`. Instant on reduced motion.
- **Static in this draft. No animated background.** A slow blob drift (React Bits "Aurora"-style) is a possible later enhancement, but it would sit behind text the user is reading, so it stays off.
- **Blob rule:** blob cores must not overlap. The contrast math in `tokens.md` assumes the teal blob core is the brightest backdrop point. If you move the blobs, keep them at least one blob radius apart.

## 2. Glass recipe and elevation
Every glass surface has the same five layers. Only the level changes the values.
1. **Fill:** `--glass-fill-N`. In dark mode it's an **ink tint** (not white), so light text stays readable over bright blobs. In light mode it's a white tint.
2. **Sheen:** a faint 160° diagonal gradient, `--glass-sheen` → transparent at 55%.
3. **Border:** 1px `border-glass-border`, plus an outer 1px hairline `--glass-edge` so panels separate from light backgrounds.
4. **Top light:** `inset 0 1px 0 var(--glass-highlight)`. This is the "light catching the edge" detail. No glows.
5. **Blur:** `backdrop-filter: blur(--glass-blur-N) saturate(160%)`. Level 0 has no blur.

| Level | Utility | Blur | Fill (dark / light) | Shadow | Radius | Used for |
|---|---|---|---|---|---|---|
| 0 · lite | `glass-0` | none | 0.48 / 0.50 | none (hairline only) | `rounded-full` or `rounded-sm` | Chips, hand-total pill, stat tiles, keycaps, action buttons, list rows |
| 1 · bar | `glass-1` | 12px | 0.44 / 0.55 | `shadow-glass-1` | `rounded-lg` (dock), 0 (full-width header) | Header, action dock, mobile tab bar |
| 2 · panel | `glass-2` | 20px | 0.52 / 0.62 | `shadow-glass-2` | `rounded-xl` | Sim setup panel, chart panel, Learn chart panel |
| 3 · overlay | `glass-3` | 32px | 0.72 / 0.78 | `shadow-glass-3` | `rounded-xl` | Rules sheet, dialogs, toast, fallback banner |
| solid | `surface-solid` | none | opaque `--surface-3` | `shadow-glass-2` | `rounded-md` | Tooltips, Select menus, popovers, coach marks |

**Implementation:** one `<Glass level={0|1|2|3} as="section">` component that applies the utility. No long ad-hoc class strings.

### Budget rules (performance + legibility)
- **At most 3 blurred surfaces visible at once, and at most 2 overlapping.** Each screen spec lists its count.
- Small or floating things (chips, pills, tooltips, menus, coach marks) are **never blurred**. Over our smooth gradient backdrop, an unblurred tint is visually almost the same, and it costs nothing.
- **Moving things are never glass.** Cards and chips in flight are solid. Never animate a blur radius. Never animate `box-shadow`: put the shadow on a pseudo-element and animate its `opacity`.
- **At most 2 glass layers stacked at any point.** Glass-0 chips inside a glass-1 bar count as one layer, because the chip doesn't blur.
- **Nested content** that fails contrast sits on an inner tint (`bg-chart-surface` for charts), never on a third glass layer.

### Fallbacks
| Condition | What happens | Where |
|---|---|---|
| `backdrop-filter` unsupported | Levels 1–3 use opaque `--surface-1/2/3` in the same hue | `@supports not (...)` in `tokens.md` |
| `prefers-reduced-transparency: reduce` | Every glass level becomes solid, with no blur, no sheen and no noise. The chart surface goes solid | `@media` in `tokens.md` |
| Low-power or low-end device | `.reduce-effects` on `<html>`: blur 6/10/16px, saturate 120%, no noise | Remy sets the class (`tokens.md` notes) |
| Forced colors (Windows high contrast) | Borders stay (1px), the outline focus ring stays, and fills are dropped by the browser. Nothing relies on background alone | Free with our border + outline approach |

## 3. Themes
- **Dark is the default** (`<html class="dark">`). Light is offered via a Sun/Moon toggle in the header.
- Both themes keep the same structure. Only the token values change. Cards and chips look the same in both themes (they're physical objects). Only their shadow changes.
- The light theme is "morning mist": a pale blue-grey base with sage felt and pastel blobs. Glass is white-tinted. Never glass on flat white: the blobs are required.

## 4. Color
- **Neutrals:** `text-fg` (primary), `text-fg-secondary` (labels, any text directly on felt), `text-fg-muted` (tertiary, **only on glass**, because it fails 4.5:1 directly on the dark felt).
- **One accent:** `accent` (cool aqua in dark, deep teal in light). It's for the primary action (Deal, Run simulation, Apply rules, Add to compare), the active tab text, the progress fill, the switch "on" track, and the active-hand marker. Nothing else.
- **Focus:** `focus` (ice periwinkle in dark, indigo in light) is reserved for the focus ring. It's deliberately a different hue from the accent, so a focused Deal button still shows a visible ring.
- **Outcomes, equal visual weight:** `win`, `loss`, `push`, `blackjack`, `surrender` share the **same OKLCH lightness and chroma**. Only the hue changes (push and surrender use lower chroma, because they're neutral states). Because they have the same lightness, they have the same luminance, so neither the win nor the loss pill "shouts". Outcome color is only ever used for the **icon, the 1px border and a 12% tint**. The **label and number are always `text-fg`.** Color is never the only cue: icon + word + signed number always.
- **Color blindness:** at equal lightness, win and loss look similar to deuteranopes. That's acceptable *because* the meaning is carried by the icon (plus/minus) and the word. In the outcome-rates bar, segments are always labelled with text and separated by 2px gaps.
- **Danger:** `danger` is only for form validation text and icons. It isn't used for outcomes, and it's never used for "Reset bankroll" (that's a neutral action).
- **Chart palette:** `chart-1..6` (Okabe-Ito based, adjusted per theme). Fixed mapping, used everywhere:

| Token | Strategy / series | Line pattern (second cue) |
|---|---|---|
| `chart-1` | Basic strategy (flat) | solid |
| `chart-2` | Hi-Lo + spread | dash `6 4` |
| `chart-3` | Martingale | dot `2 3` |
| `chart-4` | Never bust | dash-dot `8 3 2 3` |
| `chart-5` | Mimic the dealer | long dash `12 4` |
| `chart-6` | Basic + Illustrious 18 / 6th compare run | solid with round markers every 10% |

  Compare runs that share a strategy take the next free token. The mapping lives in one `seriesStyle(id)` helper.

## 5. Typography
- **Font stack:** `font-sans` = `system-ui, "Segoe UI", Roboto, Inter, "Helvetica Neue", Arial, sans-serif`. It uses the platform's own UI font, so we bundle nothing. **Decision:** no `@fontsource/inter` in the draft (it isn't installed, and the system stack is good everywhere). We never name or bundle SF fonts.
- **Weights:** 400 body · 500 labels and buttons · 600 headings and key figures. Never 700+ on glass.
- **Figures:** `tabular-nums` on every number that changes (totals, bankroll, counts, EV, CI, progress). Use a true minus sign (−).

| Role | Utility | Notes |
|---|---|---|
| Screen title | `text-2xl font-semibold tracking-tight` | Simulate, Results, Learn. Play has an `sr-only` h1 |
| Results headline sentence | `text-xl md:text-2xl font-semibold tracking-tight`, max `max-w-reading` | Key numbers wrapped in `font-semibold text-fg` |
| Big stat figure | `text-3xl font-semibold tracking-tighter tabular-nums` | StatTile |
| Section heading | `text-lg font-semibold` | |
| Body | `text-base` (Learn), `text-sm` (dense UI) | Learn line length 45–75 characters (`max-w-reading`) |
| Label | `text-sm font-medium text-fg-secondary` | Form labels |
| Eyebrow / hand label | `text-xs font-medium uppercase tracking-label text-fg-secondary` | "DEALER", "YOU", "HAND 2 OF 3" |
| Helper / axis | `text-xs text-fg-muted` (on glass only) | |
| Keycap | `text-xs font-medium tabular-nums` | |

**Table hierarchy:** hand totals > action buttons > bet > count and hint > rules chip.

## 6. Spacing, layout, radius
- **4px base** (Tailwind's default `--spacing: 0.25rem`): 4, 8, 12, 16, 24, 32, 48, 64.
- **Glass padding:** `p-4` (16px) for bars and small panels, `p-6` (24px) for panels and sheets. Chips: `px-3 h-8`.
- **Gaps:** 8px inside controls, 12–16px between controls, 24px between panels, 32–48px between page sections.
- **Container:** `max-w-app` (1200px), centered. Horizontal padding: `px-4` under 640px, `px-6` 640–1024px, `px-8` above 1024px. 12-column grid with a 24px gap on desktop.
- **Breakpoints:** Tailwind defaults. `sm` 640 · `md` 768 (the nav switches here, per Juno's IA) · `lg` 1024. Test at 360, 390, 768, 1024 and 1440. No horizontal page scroll.
- **Radius:** `rounded-xs` 6px keycaps · `rounded-sm` 8px inputs inside dense groups, tooltips · `rounded-md` 14px buttons, inputs, Select, tiles · `rounded-lg` 20px action dock, toast, cards in lists · `rounded-xl` 28px panels, sheets, dialogs · `rounded-full` chips, pills, switches · `rounded-card` playing cards.
- **Nesting rule:** inner radius = outer radius − padding. For example, a `rounded-md` button inside a `rounded-lg` dock with `p-2`.

## 7. Shadows and elevation
`shadow-glass-1` bars · `shadow-glass-2` panels and solid floating surfaces · `shadow-glass-3` overlays · `shadow-card` playing cards (with a 1px `--card-edge` border). Dark shadows are black-based and stronger. Light shadows are ink-based and softer. A shadow never carries color (no colored glows).

## 8. Focus ring
- **Recipe:** `outline: 2px solid var(--focus)` with `outline-offset: 2px`, global, on `:focus-visible` only. Fades in over `--duration-press`.
- The 2px offset gap shows the surface behind, which acts as a natural halo, so the ring reads against accent fills, glass and felt alike.
- **Contrast:** dark `#9FB4FF` is 6.2:1 on glass-2 and 5.1:1 on the brightest felt. Light `#3346D3` is 5.5:1 on light glass. All exceed the 3:1 target.
- **Inset variant** (`focus-ring-inset`, offset −2px) only where an outer ring would be clipped (tab items, table cells). It's never used on accent-filled buttons, where the ring would sit on cyan at about 1.1:1.
- **Hint ring ≠ focus ring:** the strategy hint uses an **inset** 2px `accent` border plus a "Hint" tag. Focus uses an **outer** periwinkle outline. They can coexist on the same button and stay distinguishable by color, position and label.
- Disabled controls keep their focusability (`aria-disabled`) and show the normal focus ring.

## 9. Iconography
`lucide-react` at a 1.75px stroke. Sizes: 16px in chips and keycaps, 18px in buttons, 20px in the tab bar, 24px in empty states. Color follows the text color, except outcome icons (the outcome token). Icons are never the only label.

## 10. Playing cards
Cards are the brightest, most solid objects on the table. They are **never glass**.

### Geometry (all card types)
- Aspect 5:7. Width `--card-w` = `clamp(4.25rem, 16vw, 7rem)` (68–112px), height `--card-h` = width × 1.4.
- `rounded-card` (about 9% of width, 6–10px), a 1px `--card-edge` border, `shadow-card`.
- **Hand fan:** cards overlap left to right, each next card offset by `--card-step` (0.36 × width), so the top-left index of every card stays visible. No resting rotation (calm, legible). Rotation happens only during the deal motion.
- **Doubled card:** lands rotated **90° clockwise**, as the last card in the hand, vertically centered on the hand's center line. Its left edge overlaps the previous card by 0.2 × width. The hand container **reserves** that slot width (`--card-h`) as soon as Double is pressed, so nothing reflows when the card lands. Because the rotated card's height (= card width) is shorter than the row height, it fits the row with no vertical change.
- **Online (Deck of Cards API):** `<img>` of the API `images.svg`, `object-fit: contain` inside our frame. The frame provides the radius, border and shadow, so API and offline cards look like one family. Alt text: `card.alt`.
- **Card back: always ours**, in both online and offline mode, so the table never mixes two back designs and a back never waits on the network.

### Offline card face (self-drawn SVG, `viewBox="0 0 250 350"`)
Simple and elegant: ivory stock, ink pips, no figure art.

| Element | Spec |
|---|---|
| Stock | `rect` 250×350, fill `--card-face` (warm ivory, not pure white). The frame supplies the radius and border |
| Ink | Hearts and diamonds: `--card-ink-red`. Spades and clubs: `--card-ink-black` |
| Corner index (top left) | Rank: `x=18 y=48`, `font-family: var(--font-sans)`, `font-size: 40`, `font-weight: 600`, `text-anchor: start`, `letter-spacing: -0.02em` ("10": `font-size: 36`, `letter-spacing: -0.08em`). Suit pip below it: 22 wide, top-left at `(18, 58)`. The index stays inside x 18–58, y 14–80 |
| Corner index (bottom right) | The same group rotated 180° about the card center (`transform="rotate(180 125 175)"`) |
| Pips 2–10 | Pip width 38, centered at the coordinates below (they never touch the index boxes). Pips with `y > 175` are rotated 180° about their own center |
| Ace | One centered pip, width 96, at (125, 175) |
| J, Q, K | An inset frame `rect x=62 y=56 w=126 h=238 rx=10`, stroke = suit ink, `stroke-opacity: 0.35`, `stroke-width: 1.5`, no fill. Centered rank letter `font-size: 88`, `font-weight: 500` at (125, 168), `dominant-baseline: middle`. A 36-wide pip centered at (125, 240). No portraits |
| Accessibility | `role="img"` + `aria-label` from `card.alt`. The text inside the SVG is `aria-hidden` |

**Pip coordinates** (columns L = 84, C = 125, R = 166):

| Rank | Pips (x, y) |
|---|---|
| 2 | C72, C278 |
| 3 | C72, C175, C278 |
| 4 | L72, R72, L278, R278 |
| 5 | 4 + C175 |
| 6 | L/R at 72, 175, 278 |
| 7 | 6 + C123 |
| 8 | 6 + C123, C227 |
| 9 | L/R at 72, 141, 209, 278 + C175 |
| 10 | L/R at 72, 141, 209, 278 + C106, C244 |

**Suit glyphs** are SVG paths (not Unicode, so no emoji rendering and identical results on every platform). Starting geometry in a 100×100 box (Remy may refine the curves, but keep the proportions):
- Diamond: `M50 2 L94 50 L50 98 L6 50 Z`
- Heart: `M50 92 C22 68 2 48 2 29 C2 13 14 2 28 2 C39 2 46 8 50 17 C54 8 61 2 72 2 C86 2 98 13 98 29 C98 48 78 68 50 92 Z`
- Spade: `M50 2 C78 26 98 44 98 62 C98 77 87 87 73 87 C64 87 57 83 53 77 C54 87 58 94 66 98 L34 98 C42 94 46 87 47 77 C43 83 36 87 27 87 C13 87 2 77 2 62 C2 44 22 26 50 2 Z`
- Club: three circles r=21 at (50, 27), (26, 57), (74, 57), plus a stem `M46 58 C46 78 41 90 33 98 L67 98 C59 90 54 78 54 58 Z`

### Card back (ours, used everywhere)
- An outer ivory frame: `--card-back-frame`, 7% of the width.
- Inner field: a linear gradient at 160° from `--card-back-1` (indigo) to `--card-back-2` (teal). It echoes the backdrop without copying any real deck.
- Pattern: a fine diamond lattice, 1px lines in `--card-back-line`, 12-unit spacing (SVG `<pattern>`).
- Center: a small rounded-rect outline (30% of the width), 1px `--card-back-frame` at 0.6 opacity. No logo, no wordmark.
- Hole-card flip: the face and back are two absolutely positioned layers with `backface-visibility: hidden` inside a `perspective: 800px` wrapper. The shadow sits on the non-rotating wrapper.

## 11. Chips (bet)
- Flat, modern discs. Tray: 48px. Stack: 40px. The stack offset is 2px per chip (Juno), and at most 8 discs are drawn, then the stack stops growing (the label carries the total).
- Body: the denomination color (`--chip-1` pearl, `--chip-5` coral, `--chip-25` jade, `--chip-100` ink). The edge has 6 short inlay dashes (`--chip-inlay`, via `conic-gradient`). The center is an inlay disc at 62% of the diameter in `--chip-inlay`, with the value in `--chip-ink`, `text-xs font-semibold tabular-nums` (16:1 contrast, whatever the body color).
- A soft `shadow-card`. No metallic gradients, no logos, no real-casino colorways.

## 12. Motion styling hooks
Motion *behavior* is Juno's. These are the visual constraints that go with it:
- Press: `scale(0.96)` plus a tint overlay (pseudo-element `bg-glass-pill-strong`, opacity 0 → 1). Don't transition `background-color` on glass.
- The count-chip pulse is a pseudo-element in `bg-accent-soft` (opacity 0 → 1 → 0).
- The tab pill and active-hand marker use `layoutId` elements in `bg-glass-pill-strong` (tab) and `bg-accent` (hand marker).
- Outcome pills: identical size, motion and surface for every outcome (see `components.md`).
