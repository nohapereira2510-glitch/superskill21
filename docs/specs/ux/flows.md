# User flows

Owner: Juno (UX). Status: first draft for Remy.
**Rules dependency:** Lou's `docs/specs/rules/` didn't exist when this was written. The flows assume **US hole-card** rules: the dealer takes a face-down hole card, insurance is offered on an Ace up-card, the dealer peeks with an Ace or a ten-value up-card, and late surrender comes after the peek. **Lou, please check:** peek timing, even money, split-ace rules, and the double/split availability conditions below. If anything conflicts, Lou's spec wins and I'll update this file.

Conventions: rectangles are system steps, rounded boxes are user actions, diamonds are decisions. Engine events are shown as `«event»`.

---

## 1. Play a hand

Entry: the Play tab (the default screen on first visit). Exit: the outcome is shown and focus returns to **Deal**. No hand starts on its own. Autoplay is never the default.

```mermaid
flowchart TD
  A([Adjust bet with chips or keep last bet]) --> B([Press Deal or N])
  B --> C["«roundStarted»  bet locked, rules chip locked"]
  C --> D["«cardDealt» x4  P up, D up, P up, D hole faceDown"]
  D --> E{"Dealer up-card is Ace<br/>and insurance offered?"}
  E -- yes --> F["Insurance panel<br/>Take insurance / No insurance<br/>if player has BJ: label is Even money"]
  F --> G([Choose])
  G --> H
  E -- no --> H{"Up-card Ace or ten-value?"}
  H -- yes --> I["Dealer peeks<br/>status: Dealer checks for blackjack"]
  I --> J{"Dealer blackjack?"}
  J -- yes --> K["«holeCardRevealed»<br/>insurance paid if taken<br/>player BJ pushes, else loses"]
  K --> Z
  J -- no --> L["Insurance bet lost if taken<br/>status: No dealer blackjack"]
  L --> M
  H -- no --> M{"Player blackjack?"}
  M -- yes --> N["«holeCardRevealed»<br/>pays per rule 3:2 or 6:5"] --> Z
  M -- no --> P["Player turn: active hand highlighted<br/>actions enabled per availability"]
  P --> Q{"Choose action"}
  Q -- "Surrender R<br/>first decision only, late surrender rule" --> SR["«actionTaken»  half bet returned"] --> NX
  Q -- "Split P<br/>pair, under max hands" --> SP["«actionTaken»  hand splits<br/>«cardDealt» to each new hand"]
  SP --> SA{"Split aces?"}
  SA -- "yes, and no hit-split-aces rule" --> SA1["One card each, hands auto-stand"] --> NX
  SA -- no --> P
  Q -- "Double D<br/>two cards, rule allows total, DAS if split" --> DB["«actionTaken»  bet doubled<br/>«cardDealt» one card, sideways"] --> NX
  Q -- "Hit H" --> HT["«actionTaken» «cardDealt»"]
  HT --> HB{"Total over 21?"}
  HB -- yes --> BU["Hand shows Bust"] --> NX
  HB -- "21" --> NX
  HB -- no --> P
  Q -- "Stand S" --> ST["«actionTaken»"] --> NX
  NX{"More player hands?"}
  NX -- yes --> NH["Active-hand ring moves to next hand"] --> P
  NX -- no --> AL{"All hands bust or surrendered?"}
  AL -- yes --> RV["«holeCardRevealed»  dealer does not draw"] --> Z
  AL -- no --> DP["«holeCardRevealed»<br/>dealer draws to rule H17 or S17<br/>«cardDealt» each"] --> Z
  Z["«handSettled» per hand  outcome pill + net units<br/>bankroll updates, live region announces"]
  Z --> FX["Focus moves to outcome, then Deal"]
  FX --> FH{"First hand ever?"}
  FH -- yes --> BR["One-time bridge card<br/>Want to see how this plays over 100,000 hands?"]
  FH -- no --> A
  BR --> A
```

### Availability rules for the action bar (UX side, Lou to confirm)
| Action | Enabled when | Disabled reason key (see `microcopy.md`) |
|---|---|---|
| Hit | It's the player's turn on an active hand under 21, not a split ace (unless hit-split-aces is on) | `action.disabled.notYourTurn`, `action.disabled.splitAces` |
| Stand | It's the player's turn on an active hand | `action.disabled.notYourTurn` |
| Double | First two cards of the hand, the total is allowed by the double rule, DAS is on if the hand came from a split | `action.disabled.double.twoCards`, `.double.totalRule`, `.double.noDas` |
| Split | The two cards have the same rank (or ten-value if the rule allows), under max hands, re-split-aces rule | `action.disabled.split.notPair`, `.split.maxHands`, `.split.resplitAces` |
| Surrender | Late surrender is on, it's the first decision of the original hand, no split happened | `action.disabled.surrender.off`, `.surrender.firstDecision` |
| Deal | No round in progress and the bet is between the table min and max | `action.disabled.deal.inRound`, `.deal.betRange` |

Bankroll: Play uses a practice bankroll in **units** (default 100). At 0 the table offers **Reset bankroll**, a neutral action with no "top-up" language (see `states.md`). **OPEN QUESTION (Morgan):** should the practice bankroll be capped, or allowed to go negative?

### Insurance panel behavior
- It's an inline panel above the action bar, not a modal. Other actions are disabled with the reason `action.disabled.insurancePending`.
- Shortcuts: **I** take insurance, **X** decline (**ASSUMPTION**, these are new shortcuts, so Morgan should confirm). Neither button is pre-focused, so the UI doesn't nudge either way. The hint (when on) states the basic-strategy advice neutrally.

---

## 2. Configure rules (shared by Play and Simulate)

```mermaid
flowchart TD
  A([Click rules chip on Play or Simulate]) --> B["Rules sheet opens<br/>desktop: right side sheet, mobile: bottom sheet"]
  B --> C{"Opened from Play mid-round?"}
  C -- yes --> C1["Controls read-only<br/>Finish this hand to change rules"] --> X
  C -- no --> D([Change a setting])
  D --> E["Chip summary and house-edge estimate update live"]
  E --> F{"Done?"}
  F -- "Apply" --> G{"From Play?"}
  G -- yes --> G1["New shoe created, «shuffle»<br/>toast: New rules. Fresh shoe shuffled."] --> X
  G -- no --> G2["Rules saved to this sim setup"] --> X
  F -- "Reset to defaults" --> D
  F -- "Cancel or Esc" --> X([Sheet closes, focus returns to chip])
```

Defaults: 6 decks, S17, 3:2, DAS on, late surrender off, insurance offered, 75% penetration (**ASSUMPTION**, pending Lou and Morgan). The last applied rules persist in localStorage. Play and Simulate share **one** active rule set by default. Simulate can override for a single run (shown as "Custom for this run" on its chip).

---

## 3. Simulation: setup, run, results

```mermaid
flowchart TD
  A([Open Simulate tab]) --> B["Form prefilled: Basic strategy, Flat betting,<br/>100,000 hands, current rules, bankroll 1,000 units"]
  B --> C([Adjust strategy, betting system, hands, rules chip, optional seed])
  C --> V{"Valid?"}
  V -- no --> V1["Inline field error, Run disabled with reason"] --> C
  V -- yes --> R([Press Run simulation])
  R --> W["Web Worker starts<br/>Run button becomes progress panel"]
  W --> P["Progress: bar, hands done / total, hands per second,<br/>running EV with CI, ETA after 1s"]
  P --> Q{"User action?"}
  Q -- "Stop" --> S["Worker stops<br/>results marked Partial: 42,300 of 100,000 hands"] --> RES
  Q -- "Switch tab" --> BG["Run continues in background<br/>tab badge shows percent"] --> P
  Q -- none --> E{"Worker result"}
  E -- error --> ER["Error panel: what failed, partial results kept if any<br/>Retry run / Edit setup"]
  ER --> C
  E -- complete --> RES["Results view<br/>summary sentence, EV ± CI count-up, rates, bankroll chart draw-in"]
  RES --> N{"Next?"}
  N -- "Add to compare" --> CMP["Compare view: runs side by side, shared chart"]
  N -- "Run another" --> C
  N -- "Duplicate and edit" --> C
  CMP --> N2{"Next?"}
  N2 -- "Remove run" --> CMP
  N2 -- "Run another" --> C
```

- Only **one** simulation runs at a time in this draft. Run is disabled during a run with the reason `sim.disabled.running`.
- Session history: every finished or partial run is listed in Results (in memory for this session, **ASSUMPTION**: no persistence across reloads in the draft).
- Changing a strategy or system after a run doesn't change past results. Each run stores a snapshot of its setup.
- A betting-system run always shows the note `results.note.bettingSystems` (responsible-gaming-ux).

---

## 4. Card service (Deck of Cards API) failure and fallback

```mermaid
flowchart TD
  A["Play opens"] --> B["Create shoe via API<br/>timeout 4s"]
  B --> C{"Success?"}
  C -- yes --> D["ApiShoe active, shoe indicator: Online deck"]
  C -- "no or timeout" --> F["«shoeFallback»  LocalShoe active<br/>banner: Card service unavailable. Switched to the offline deck."]
  D --> E([Play hands])
  E --> G{"Draw call fails?"}
  G -- "404 deck not found" --> H["Create new API shoe silently, «shuffle» toast"] --> E
  G -- "network or 5xx" --> I["Retry once after 800ms"]
  I --> J{"Success?"}
  J -- yes --> E
  J -- no --> F
  F --> K([Keep playing, hand in progress continues uninterrupted])
  K --> L{"User presses Retry card service in banner?"}
  L -- yes --> M["Try API between hands only"] --> C
  L -- no --> K
  E --> IMG{"Card image fails to load?"}
  IMG -- yes --> IMG1["Render built-in card face for that card<br/>no notice needed"] --> E
```

- The fallback never interrupts a hand and never loses the bet or bankroll. **OPEN QUESTION (Atlas/Kai):** when the shoe is swapped mid-hand, does the hand finish on the local shoe? UX assumes yes, with the count reset and a shuffle toast after settlement.
- The banner is persistent, can be dismissed, and is shown once per fallback (not on every hand).
- Simulate never uses the API, so it's unaffected.

---

## 5. Onboarding (first run)

```mermaid
flowchart TD
  A([First visit]) --> B["Play tab, default rules, default bet 1 unit<br/>disclaimer line under table"]
  B --> C["Coach mark 1 on Deal: Press Deal or N to start. Dismissible"]
  C --> D([First hand played])
  D --> E{"First 16 vs 10 or first disabled-action tap?"}
  E -- yes --> F["Contextual tip once: Hint shows the basic-strategy move"]
  D --> G["After first settle: bridge card to Simulate, once"]
  G --> H([Learn tab offers optional 3-step tour any time])
```

Each coach mark is shown once. The flags are stored in localStorage under `onboarding.*`. **Skip tips** in any coach mark dismisses them all.

## Dead-end check
| Screen | Next action | Way back |
|---|---|---|
| Play (after settle) | Deal | Tabs |
| Play (bankroll 0) | Reset bankroll | Tabs |
| Rules sheet | Apply | Cancel / Esc |
| Simulate (running) | Stop | Tabs (run continues) |
| Results (empty) | Run your first simulation | Tabs |
| Results (error) | Retry run / Edit setup | Tabs |
| Compare | Run another | Back to run / tabs |
| Learn | Play a hand | Tabs |
