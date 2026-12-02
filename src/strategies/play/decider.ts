/**
 * The decision core shared by play mode and the simulator.
 *
 * A FastDecider works on primitives (hand total, softness, pair points, dealer up-card
 * points, a legal-action bitmask and the rounded true count) and returns an action code
 * from ./actions. `definePlayStrategy` wraps one into the contract's `Strategy`, so the
 * UI's auto-play and the simulator's hot loop run exactly the same logic.
 */
import { scoreHand } from "@/engine/score";
import type { Action, Decision, InsuranceDecision, RuleSet, Strategy, StrategyId } from "@/engine/types";
import { A_HIT, A_STAND, ACTION_BY_CODE, legalMask, M_HIT } from "./actions";

export interface FastDecider {
  /**
   * @param total best hand total (soft totals count the ace as 11)
   * @param soft  an ace currently counts 11
   * @param pair  card points of a two-card pair (1 = aces, 10 = any two 10-values), else 0
   * @param up    dealer up-card points (ace = 1)
   * @param mask  legal actions as a bitmask (see actions.ts). Never empty; always includes stand.
   * @param tc    true count rounded per CountOptions (ignored by non-counting strategies)
   * @returns an action code whose bit is set in `mask`
   */
  decide(total: number, soft: boolean, pair: number, up: number, mask: number, tc: number): number;
  /** Take insurance / even money at this true count? */
  insurance(tc: number): boolean;
}

export interface PlayStrategyEntry extends Strategy {
  /** One line for the UI picker. */
  readonly description: string;
  /** True when decisions depend on the count (the simulator then reports EV by true count). */
  readonly usesCount: boolean;
  /** Build the fast decider for a rule set. Cached per RuleSet object by `decide`. */
  compile(rules: RuleSet): FastDecider;
}

/** If the chosen action is illegal, hit when allowed, else stand (stand is always legal on a live hand). */
export function guard(action: number, mask: number): number {
  if (mask & (1 << action)) return action;
  return mask & M_HIT && action !== A_STAND ? A_HIT : A_STAND;
}

/** Hand features from contract types (the slow path used by `Strategy.decide`). */
export function pairPoints(cards: Decision["hand"]["cards"]): number {
  if (cards.length !== 2) return 0;
  const a = cards[0]!;
  const b = cards[1]!;
  return a.points === b.points ? a.points : 0;
}

export function definePlayStrategy(meta: {
  readonly id: StrategyId;
  readonly label: string;
  readonly description: string;
  readonly usesCount: boolean;
  readonly compile: (rules: RuleSet) => FastDecider;
}): PlayStrategyEntry {
  const cache = new WeakMap<RuleSet, FastDecider>();
  const get = (rules: RuleSet): FastDecider => {
    let d = cache.get(rules);
    if (!d) {
      d = meta.compile(rules);
      cache.set(rules, d);
    }
    return d;
  };
  return Object.freeze({
    id: meta.id,
    label: meta.label,
    description: meta.description,
    usesCount: meta.usesCount,
    compile: meta.compile,
    decide(decision: Decision): Action {
      const { hand, legal } = decision;
      const v = scoreHand(hand.cards, hand.fromSplit);
      const code = get(decision.rules).decide(
        v.total,
        v.soft,
        pairPoints(hand.cards),
        decision.dealerUp.points,
        legalMask(legal),
        decision.count.trueCount,
      );
      const action = ACTION_BY_CODE[code]!;
      if (legal.includes(action)) return action;
      return legal.includes("stand") ? "stand" : legal[0]!;
    },
    takeInsurance(decision: InsuranceDecision): boolean {
      return get(decision.rules).insurance(decision.count.trueCount);
    },
  });
}
