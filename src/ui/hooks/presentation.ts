/**
 * Presentation model for Play (Juno: micro-interactions.md, global rules 2 and 3).
 *
 * The engine state is the truth. The display only decides HOW MUCH of it is visible yet:
 * how many cards per hand have landed, whether the hole card has flipped, which outcome
 * pills are showing. Engine events are queued and applied one by one with Juno's timings;
 * any input fast-forwards the queue. No game logic lives here (totals come from scoreHand).
 */
import { scoreHand } from "@/engine";
import type { CountState, GameEvent, GameState, HandOutcome } from "@/engine/types";
import { cardAlt, upcardWord } from "@/ui/lib/cards";
import { formatSignedUnitCount, formatSignedUnits, formatUnitCount, unitWord } from "@/ui/lib/format";
import { queueMs } from "@/ui/theme/motion";

export interface ShownOutcome {
  readonly outcome: HandOutcome;
  readonly net: number;
}

export interface Display {
  readonly dealerVisible: number;
  readonly holeShown: boolean;
  readonly handVisible: readonly number[];
  readonly activeHand: number;
  readonly outcomes: Readonly<Record<number, ShownOutcome>>;
  readonly roundNet: number | null;
  readonly insuranceNet: number | null;
  readonly status: string;
  readonly count: CountState;
  /** True when the last update was a fast-forward: newly mounted cards skip their flight. */
  readonly instant: boolean;
}

export interface QueueItem {
  readonly event: GameEvent;
  /** Count right after this event (Counter observed at dispatch time with the exact shoe size). */
  readonly count: CountState;
}

export interface SideEffects {
  announce: string[];
  toast: string[];
  fallback: string | null;
}

export function handTotalLabel(cards: GameState["hands"][number]["cards"], fromSplit: boolean): string {
  if (cards.length === 0) return "";
  const v = scoreHand(cards, fromSplit);
  if (v.bust) return "Bust";
  if (v.blackjack) return "Blackjack";
  return v.soft ? `Soft ${v.total}` : `Hard ${v.total}`;
}

/** The end state of the presentation: everything in `state` is visible. */
export function displayFromState(state: GameState, count: CountState, status: string): Display {
  const outcomes: Record<number, ShownOutcome> = {};
  if (state.phase === "roundOver" && state.lastRound) {
    for (const h of state.lastRound.hands) outcomes[h.handIndex] = { outcome: h.outcome, net: h.net };
  }
  return {
    dealerVisible: state.dealer.cards.length,
    holeShown: state.dealer.holeRevealed,
    handVisible: state.hands.map((h) => h.cards.length),
    activeHand: state.activeHandIndex,
    outcomes,
    roundNet: state.phase === "roundOver" && state.lastRound ? state.lastRound.net : null,
    insuranceNet: state.phase === "roundOver" && state.lastRound?.insurance?.taken ? state.lastRound.insurance.net : null,
    status,
    count,
    instant: true,
  };
}

/** Fresh display at roundStarted (the previous round's cards and pills leave). */
export function emptyDisplay(count: CountState): Display {
  return {
    dealerVisible: 0,
    holeShown: false,
    handVisible: [],
    activeHand: -1,
    outcomes: {},
    roundNet: null,
    insuranceNet: null,
    status: "Dealing…",
    count,
    instant: false,
  };
}

function setAt(arr: readonly number[], i: number, v: number): number[] {
  const out = [...arr];
  while (out.length <= i) out.push(0);
  out[i] = v;
  return out;
}

const OUTCOME_WORD: Record<HandOutcome, string> = {
  win: "Win",
  loss: "Loss",
  push: "Push",
  blackjack: "Blackjack",
  surrender: "Surrendered",
};

export function outcomeLabel(o: ShownOutcome): string {
  return o.outcome === "push" ? "Push 0" : `${OUTCOME_WORD[o.outcome]} ${formatSignedUnits(o.net)}`;
}

/** Apply one event to the display. `state` is the engine state after the whole dispatch. */
export function applyEvent(d: Display, item: QueueItem, state: GameState, fx: SideEffects, instant: boolean): Display {
  const e = item.event;
  const next = { ...d, count: item.count, instant };
  switch (e.type) {
    case "shuffle":
      fx.toast.push(e.midRound ? "The shoe ran out. Discards reshuffled." : "Shuffling a new shoe. Count reset to 0.");
      return next;
    case "shoeFallback":
      fx.fallback = e.reason;
      return next;
    case "roundStarted":
      return { ...emptyDisplay(item.count), instant };
    case "cardDealt": {
      if (e.to === "dealer") {
        const card = state.dealer.cards[d.dealerVisible];
        if (card) fx.announce.push(`Dealer: ${cardAlt(card)}.`);
        return { ...next, dealerVisible: d.dealerVisible + 1 };
      }
      const n = (d.handVisible[e.handIndex] ?? 0) + 1;
      const hand = state.hands[e.handIndex];
      const cards = hand?.cards.slice(0, n) ?? [];
      if (hand) fx.announce.push(`You: ${cardAlt(e.card)}. ${handTotalLabel(cards, hand.fromSplit)}.`);
      return { ...next, handVisible: setAt(d.handVisible, e.handIndex, n) };
    }
    case "holeCardDealt":
      fx.announce.push("Dealer: face-down card.");
      return { ...next, dealerVisible: d.dealerVisible + 1 };
    case "insuranceOffered": {
      const status = "Dealer shows an Ace. Take insurance?";
      fx.announce.push(status);
      return { ...next, status };
    }
    case "insuranceResolved":
      return next;
    case "dealerPeeked": {
      const status = e.blackjack ? "Dealer has blackjack." : "No dealer blackjack. Your turn.";
      fx.announce.push(status);
      return { ...next, status };
    }
    case "turnStarted": {
      const hand = state.hands[e.handIndex];
      const up = state.dealer.cards[0];
      const n = d.handVisible[e.handIndex] ?? 0;
      const label = hand ? handTotalLabel(hand.cards.slice(0, n), hand.fromSplit) : "";
      const prefix = state.hands.length > 1 ? `Hand ${e.handIndex + 1} of ${state.hands.length}. ` : "";
      const status = `${prefix}Your turn. ${label} against dealer ${up ? upcardWord(up) : ""}.`;
      fx.announce.push(status);
      return { ...next, activeHand: e.handIndex, status };
    }
    case "actionTaken":
      return next;
    case "handSplit": {
      const vis = [...d.handVisible];
      vis.splice(e.newHandIndex, 0, 1);
      vis[e.handIndex] = 1;
      return { ...next, handVisible: vis };
    }
    case "handDone":
      return next;
    case "holeCardRevealed":
      fx.announce.push(`Dealer turns over ${cardAlt(e.card)}.`);
      return { ...next, holeShown: true, status: "Dealer plays." };
    case "dealerDone": {
      const status = e.blackjack ? "Dealer has blackjack." : e.bust ? `Dealer busts with ${e.total}.` : `Dealer has ${e.total}.`;
      fx.announce.push(status);
      return { ...next, activeHand: -1, status };
    }
    case "handSettled": {
      const o = { outcome: e.outcome, net: e.net };
      const prefix = state.hands.length > 1 ? `Hand ${e.handIndex + 1}: ` : "";
      fx.announce.push(`${prefix}${outcomeLabel(o)} ${unitWord(o.net)}.`);
      return { ...next, activeHand: -1, outcomes: { ...d.outcomes, [e.handIndex]: o } };
    }
    case "roundSettled": {
      fx.announce.push(`Round: ${formatSignedUnitCount(e.result.net)}. Bankroll ${formatUnitCount(state.bankroll)}.`);
      return {
        ...next,
        roundNet: e.result.net,
        insuranceNet: e.result.insurance?.taken ? e.result.insurance.net : null,
      };
    }
    default: {
      const never: never = e;
      return never;
    }
  }
}

function isDraw(e: GameEvent): boolean {
  return e.type === "cardDealt" || e.type === "holeCardDealt";
}

/**
 * Delay (ms, before deal-speed scaling) between the previously shown event and `next`.
 * Cards stagger 100ms; dealer draws after the reveal are paced 400ms apart; the flip
 * takes 360ms + 150ms; outcomes appear 300ms after the last card, 120ms apart.
 */
export function delayBefore(prev: GameEvent | null, next: GameEvent, dealerPlaying: boolean, reduced: boolean): number {
  if (!prev) return 0;
  const k = reduced ? 0.4 : 1;
  if (prev.type === "holeCardRevealed") return reduced ? 150 : queueMs.flip + queueMs.afterFlip;
  if (isDraw(next)) {
    if (prev.type === "handSplit") return reduced ? 120 : 280;
    if (!isDraw(prev)) return 0;
    if (reduced) return queueMs.reducedStagger;
    return dealerPlaying ? queueMs.stagger + queueMs.dealerGap + 50 : queueMs.stagger;
  }
  if (next.type === "handSettled") return (prev.type === "handSettled" ? queueMs.settleStagger : queueMs.beforeSettle) * k;
  if (next.type === "holeCardRevealed" && isDraw(prev)) return queueMs.stagger * 2 * k;
  if (next.type === "turnStarted" && isDraw(prev)) return queueMs.card * k;
  return 0;
}
