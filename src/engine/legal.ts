import { scoreHand } from "./score";
import type { Action, Hand, LegalActionsFn, RuleSet } from "./types";

/** Canonical action order (also the order of `legalActions`). */
export const ACTION_ORDER: readonly Action[] = Object.freeze(["hit", "stand", "double", "split", "surrender"]);

/** True when `rules.doubleOn` allows doubling this two-card total. "9-11"/"10-11" are hard totals only. */
export function doubleOnAllows(rules: RuleSet, total: number, soft: boolean): boolean {
  switch (rules.doubleOn) {
    case "any2":
      return true;
    case "9-11":
      return !soft && total >= 9 && total <= 11;
    case "10-11":
      return !soft && total >= 10 && total <= 11;
    default: {
      const never: never = rules.doubleOn;
      throw new Error(`Unknown doubleOn rule: ${String(never)}`);
    }
  }
}

/**
 * Legal actions for one live hand (rules.md §3). With `bankroll = Infinity` the result
 * ignores affordability, which `step` uses to tell ILLEGAL_ACTION from INSUFFICIENT_BANKROLL.
 */
export function handLegalActions(hand: Hand, handCount: number, rules: RuleSet, bankroll: number): Action[] {
  if (hand.done) return [];
  const v = scoreHand(hand.cards, hand.fromSplit);
  const out: Action[] = [];
  const two = hand.cards.length === 2;
  const lockedSplitAces = hand.splitAces && !rules.hitSplitAces;
  if (v.total < 21 && !lockedSplitAces) out.push("hit");
  out.push("stand");
  if (
    two &&
    !hand.splitAces &&
    (!hand.fromSplit || rules.doubleAfterSplit) &&
    doubleOnAllows(rules, v.total, v.soft) &&
    bankroll >= hand.bet
  ) {
    out.push("double");
  }
  if (two) {
    const [a, b] = hand.cards;
    const isPair = a !== undefined && b !== undefined && a.points === b.points;
    const acesOk = a?.points !== 1 || !hand.splitAces || rules.resplitAces;
    if (isPair && acesOk && handCount < rules.maxSplitHands && bankroll >= hand.bet) out.push("split");
  }
  if (rules.surrender === "late" && two && handCount === 1 && !hand.fromSplit) out.push("surrender");
  return out;
}

/** Single source of truth for the UI and strategies. Empty outside `playerTurn`. */
export const legalActions: LegalActionsFn = (state) => {
  if (state.phase !== "playerTurn") return [];
  const hand = state.hands[state.activeHandIndex];
  if (!hand) return [];
  return handLegalActions(hand, state.hands.length, state.rules, state.bankroll);
};
