---
name: game-state-machine
description: "Model blackjack round phases and legal actions as an explicit state machine. Use when implementing or reviewing the game engine flow."
user-invocable: false
---

# Game state machine

Phases: `idle → betting → dealing → insurance? → peek → playerTurn(handIndex) → dealerTurn → settling → roundOver`.

- **Transitions** are triggered only by commands (`placeBet`, `deal`, `takeInsurance`, `act(action)`, `nextRound`), or happen automatically (deal, peek, dealer play, settle).
- **Legal actions** are computed in one place, `legalActions(state, rules)`: double only on 2 cards (and after a split only with DAS) · split only on a pair, under `maxSplitHands`, with the ace rules · surrender only on the first 2 cards of an unsplit hand after the peek · insurance only when the dealer shows an A, before the peek.
- Invalid commands are rejected with a typed error. The state doesn't change.
- **Split hands** are played in order. Split aces get one card each and auto-stand (unless `hitSplitAces`).
- **Automatic steps:** after the player's last hand, the dealer reveals, then draws by S17/H17 (skip drawing if every player hand busted or surrendered, but still reveal).
- Every transition emits `GameEvent`s (see interface-contracts) in the order they happen.
- The engine is a pure function: `step(state, command, shoe) → { state, events }`. Play mode and the simulator share it.
