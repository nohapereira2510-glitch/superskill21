# Screen: Play

Owner: Iris (UI). Structure and priority: Juno's `information-architecture.md` (Play). Behavior: `micro-interactions.md`. States: `states.md`.
Backdrop: `backdrop-felt`. **Blur count:** desktop 2 (header + action dock), mobile 2 (header + bottom dock). A toast or banner makes it 3. Nothing else on Play blurs.

## Desktop (≥ `lg`, 1024px; tablet uses the same layout with `px-6`)

```
 header (shell)
 ┌─ toolbar row: no container, glass-0 chips on felt ─────────────────────────────────────────────────────┐
 │ PRACTICE BANKROLL            [Hint ◯] [Count ◯] [Normal|Fast|Instant] [⚙ 6D · S17 · 3:2 · DAS]   [▮ Online deck ▬▬▭] │
 │ 100 units  +1                                    [Running +3 · True +1.0]  (when Count is on)          │
 └────────────────────────────────────────────────────────────────────────────────────────────────────────┘
   top gutter, min-h-14 (56px): toast + fallback banner live here, never over cards
                                   DEALER
                              ┌────┐┌────┐
                              │ K♠ ││▒▒▒▒│        ← cards fly in from the shoe chip (top right)
                              └────┘└────┘
                               ( 10 )             ← hand-total pill
                 "Your turn. Hard 15 against dealer 10."   ← status line
                      ┌────┐┌────┐      ┌────┐┌────┐
                      │ 9♥ ││ 6♣ │      │ 8♦ ││ 3♠ │  (split: inactive hand at 70%)
                      └────┘└────┘      └────┘└────┘
                       ( 15 )            ( 11 )
                        ▔▔▔ active marker
                     HAND 1 OF 2         HAND 2 OF 2
                              ◯  bet circle, 5-chip stack
                           ( Bet: 5 units )
          ┌───────── action dock: glass-1, rounded-lg, max-w-2xl, mx-auto, p-2 ─────────┐
          │ [Hit H] [Stand S] [Double D] [Split P] [Surrender R]                        │
          └──────────────────────────────────────────────────────────────────────────────┘
                 ( Basic strategy: Stand. 16 against a 10 … )   ← hint chip, below the dock
            For learning and strategy testing only. No real money, no prizes. · About
```

### Grid and spacing
- `main`: `max-w-app mx-auto px-8 pt-4`. The table column is centered, `max-w-4xl`.
- Vertical rhythm: toolbar → gutter `min-h-14` → dealer block → `gap-6` → status line → `gap-6` → player block → `gap-4` → bet circle → `gap-6` → dock → `gap-3` → hint chip → disclaimer.
- Dealer and player blocks: `flex flex-col items-center gap-2`. Each hand row reserves `min-h-(--card-h)`, so the layout doesn't jump when cards arrive.
- The dock is `position: sticky; bottom: 16px` when the viewport is short (under 820px tall), so actions never scroll away.

### Elements

| Element | Tokens / classes | Notes |
|---|---|---|
| Bankroll | Eyebrow `text-xs font-medium uppercase tracking-label text-fg-secondary`. Value `text-lg font-semibold tabular-nums text-fg` "100 units". Round net `text-sm text-fg-secondary tabular-nums` (`+1` / `−1`, never colored) | Directly on felt. CountUp (Juno row 16) |
| Hint / Count toggles | `Switch` + label `text-sm font-medium text-fg`, each inside a `glass-0 rounded-full h-8 px-3` chip | |
| Deal speed | `SegmentedControl`, `glass-0 rounded-full p-0.5`. Segment `h-7 px-3 text-xs font-medium text-fg-secondary`. Selected: `text-fg` on a `bg-glass-pill-strong` sliding pill | Hand-built radiogroup |
| Rules chip | `RulesChip`: `glass-0 rounded-full h-8 px-3 text-sm font-medium tabular-nums`, lucide `SlidersHorizontal` 16px. Locked mid-round: `Lock` icon, text `text-fg-secondary`, still focusable with tooltip `rules.disabled.inRound` | Opens the Rules sheet |
| Count chip | `glass-0 rounded-full h-8 px-3 text-sm tabular-nums`: "Running **+3** · True **+1.0**" (numbers `font-semibold text-fg`, words `text-fg-secondary`). Pulse: a pseudo-element in `bg-accent-soft` | Only when Count is on. The sign is always shown |
| Shoe indicator | `ShoeIndicator`: `glass-0 rounded-full h-8 pl-2 pr-3`. A **mini card back** (12×17, the real back art) + `text-sm text-fg` "Online deck" / "Offline deck" + penetration bar (48×4 track `bg-glass-pill rounded-full`, fill `bg-fg-secondary`, `scaleX`) | **The card-flight origin is the mini card back's center.** Remy reads its rect with a ref |
| Top gutter | `min-h-14 flex justify-center items-start` | Toast and `error.api.fallback` banner slot (see components: Toast, Banner). If both show, the banner is on top and the toast is 8px below it, and the gutter grows (layout animation on the table below, not on the glass) |
| Hand label | Eyebrow style: "DEALER", "YOU", "HAND 2 OF 3" | `text-fg-secondary` (on felt) |
| Cards | `PlayingCard` at `--card-w`, overlapped by `--card-step` | Doubled card: rotated 90° in a reserved slot (style guide §10) |
| Empty slots | Two card-sized outlines per row: `rounded-card border border-dashed border-glass-border`, no fill | Empty table state. The status line shows `play.empty.table` |
| Hand-total pill | `HandTotal`: `glass-0 rounded-full h-7 px-3 text-sm font-semibold tabular-nums text-fg`. "Soft 17" puts "Soft" in `font-medium text-fg-secondary` | Neutral for every total, including Bust and Blackjack (the outcome pill carries the color) |
| Active hand (split) | The hand translates `−4px` (y). Marker: a `24×3 rounded-full bg-accent` bar under the total pill (`layoutId="active-hand"`). Inactive hands `opacity-70` | Juno row 11 |
| Surrendered hand | Cards `opacity-50` | Juno row 14 |
| Status line | `text-sm text-fg-secondary text-center`, `min-h-5` | Mirrors the polite live region |
| Round summary | Replaces the status line after settling: `glass-0 rounded-full h-8 px-4 text-sm font-semibold tabular-nums text-fg` "Round: +1 units". It's the focus target, with the normal focus ring | `outcome.roundNet` |
| Outcome pill | `OutcomePill`, anchored at the bottom center of each hand's card group, overlapping the card bottoms by 12px. **Opaque** `bg-surface-pill` (it sits over white cards, so glass would fail contrast) | Equal for every outcome (`components.md`) |
| Bet circle | 88px circle `rounded-full border-[1.5px] border-dashed border-glass-border`, the chip stack centered inside. Below it, `glass-0 rounded-full h-7 px-3 text-sm tabular-nums` "Bet: 5 units". Locked: the stack is `opacity-90` | Clicking the stack removes the top chip |
| Action dock: between rounds | `[1][5][25][100]` chip tray (48px chips, `gap-2`) · divider `w-px h-8 bg-glass-border` · `Clear bet` + `Same bet` (`Button variant="ghost" size="sm"`) · spacer · **`Deal N`** (`variant="primary" size="lg"`, keycap inside) | The dock content cross-fades between the betting state and the action state |
| Action dock: in a round | Five `Button variant="action"`, equal width (`flex-1`), `h-12`, label + keycap. No button is emphasized (no nudge) | Disabled: `aria-disabled` style + tooltip reason |
| Hint on an action | Recommended button: inset 2px `accent` ring (`shadow-[inset_0_0_0_2px_var(--accent)]`), plus a `Hint` tag (`text-xs font-medium text-fg-on-accent bg-accent rounded-full px-1.5`) at the top center, overlapping the button edge by 50% | Static, no pulse (Juno row 18) |
| Insurance panel | A row **inside** the dock, above the action row, separated by a `border-b border-glass-border`. `insurance.prompt` in `text-sm font-medium text-fg`, `insurance.cost` in `text-xs text-fg-muted`, then two equal `Button variant="action"` buttons, "Take insurance (I)" and "No insurance (X)". Neither is primary or pre-focused | The dock resizes **instantly** (no animated height on a blurred surface). Only the panel content fades and rises 8px |
| Hint chip | `glass-0 rounded-lg px-3 py-2 text-sm text-fg max-w-xl`, "Basic strategy:" in `font-semibold`, the reason in `text-fg-secondary` | Below the dock (desktop). Juno row 18 |
| Bankroll at 0 | Replaces the status line: `glass-0 rounded-lg p-4 text-sm`, `play.bankroll.empty` + `Button variant="glass" size="sm"` **Reset bankroll** → confirm popover (`surface-solid`) | Neutral styling, no warning colors |
| Bridge card (once) | `surface-solid rounded-lg p-4 max-w-xs`, right-aligned above the dock. Title `text-sm font-semibold`, buttons `Try a simulation` (`glass`) and `Not now` (`ghost`) | Doesn't compete with Deal (not primary) |
| Coach mark | `CoachMark` (solid, with a pointer) next to Deal, never covering the dock | Juno row 31 |

## Mobile (< `md`) and narrow tablet

```
 header 48px
 ┌ row 1: bankroll (left) ··········· shoe indicator (right) ┐
 ┌ row 2: horizontal scroll, no scrollbar: [Hint◯][Count◯][Normal|Fast|Instant][⚙ 6D·S17…] ┐
   gutter min-h-12 (toast/banner)
   DEALER   cards (--card-w ≈ 68px at 390)   (total)
   status line
   player hands: one hand centered; a split becomes a horizontal scroll-snap row
   (snap-center, active hand scrolled into view, gap-6, px-[calc(50%-var(--card-w))])
   bet circle (72px) + bet pill
   hint chip (above the dock, glass-0)
 ┌ bottom dock glass-1 rounded-t-lg ───────────────────────────────┐
 │ insurance row (when offered)                                    │
 │ between rounds: [1][5][25][100]  [Clear] [Same]                 │
 │                 [ Deal  N ] full width, h-12                     │
 │ in a round:     [Hit][Stand][Double][Split][Surr.]  h-12, ≥ 44px │
 │ ───────────── tab bar (shell) ─────────────                      │
 └─────────────────────────────────────────────────────────────────┘
```
- Action labels stay words on mobile. The keycap is hidden below 400px (shortcuts don't apply on touch). "Surrender" can shrink to `text-xs` but is never abbreviated in the accessible name.
- The disclaimer line sits under the bet area, above the hint chip, so it's visible without scrolling on a 390×844 screen.
- Card size floor: 68px wide (the corner index is 12px or more). Five cards with overlap = 2.44 × width = 166px.

## Light theme
The same layout on `backdrop-felt` in its light values (sage mist). Cards keep the ivory face with `--card-edge` and `shadow-card`, so their edges hold on the pale felt.

## States checklist (from `states.md`)
Loading shoe: Deal shows a 16px spinner (lucide `LoaderCircle`, `animate-spin`, static on reduced motion) + `play.loading.shoe` · empty table · API fallback banner · image 404 → offline face · disabled actions with reasons · bet over max → chip doesn't move + tooltip · bankroll 0 · count off / on · rules locked.
