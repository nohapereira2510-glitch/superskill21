---
name: interface-contracts
description: "TypeScript type and event contracts between engine, strategies, simulator and UI. Use when defining or changing module interfaces."
user-invocable: false
---

# Interface contracts (starting point, which Atlas refines in docs/specs/architecture/interfaces.ts.md)

```ts
type Rank = "A"|"2"|"3"|"4"|"5"|"6"|"7"|"8"|"9"|"0"|"J"|"Q"|"K";   // "0" = ten (API code)
type Suit = "S"|"D"|"C"|"H";
interface Card { code: `${Rank}${Suit}`; rank: Rank; suit: Suit; points: number; image?: string }

interface Shoe {
  draw(): Promise<Card> | Card;          // ApiShoe async, LocalShoe sync (sim uses LocalShoe only)
  remaining(): number; total(): number;
  needsShuffle(): boolean;               // remaining < (1 - penetration) * total
  shuffle(): Promise<void> | void;
}
interface Hand { cards: Card[]; bet: number; doubled: boolean; fromSplit: boolean; splitAces: boolean; done: boolean }
type Action = "hit"|"stand"|"double"|"split"|"surrender"|"insurance";
interface Decision { hand: Hand; dealerUp: Card; legal: Action[]; rules: RuleSet; count?: CountState }
interface Strategy { id: string; decide(d: Decision): Action }
interface BetStrategy { id: string; nextBet(ctx: { history: RoundResult[]; bankroll: number; count?: CountState; rules: RuleSet }): number }
interface CountState { runningCount: number; trueCount: number; decksRemaining: number }

type GameEvent =
  | { type: "roundStarted"; bet: number } | { type: "cardDealt"; to: "player"|"dealer"; handIndex: number; card: Card; faceDown?: boolean }
  | { type: "holeCardRevealed"; card: Card } | { type: "actionTaken"; handIndex: number; action: Action }
  | { type: "handSettled"; handIndex: number; outcome: "win"|"loss"|"push"|"blackjack"|"surrender"; net: number }
  | { type: "shuffle" } | { type: "shoeFallback"; reason: string };

interface SimConfig { seed: number; hands: number; rules: RuleSet; strategy: string; betStrategy: string; bankroll?: number }
interface SimResult { config: SimConfig; hands: number; evPerHand: number; se: number; sd: number; totalWagered: number;
  rates: { win: number; loss: number; push: number; blackjack: number; bust: number }; bankrollSeries: number[]; evByTrueCount?: Record<number,{n:number;ev:number}> }
```
Change rules: any change to these types needs an ADR and a note to Kai, Remy and Quinn.
`RuleSet` is defined in the blackjack-rules skill.
