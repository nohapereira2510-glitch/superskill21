/** Martingale (betting-systems.md §2): double after a loss, back to 1 after a win. */
import type { BetPolicy, RuleSet } from "@/engine/types";
import { forEachHandResult, type BetStrategyEntry } from "./define";

export type MartingaleOnCap = "reset" | "clamp";

export interface MartingalePolicy extends BetPolicy {
  /** How often the desired bet exceeded the cap (the progression broke). */
  capHits(): number;
}

/**
 * cap = min(tableMax, bankroll). ASSUMPTION: when the bankroll is below tableMin (only possible
 * in the simulator's virtual-credit mode) the cap is tableMax, so the run keeps playing at table limits.
 */
export function createMartingalePolicy(rules: RuleSet, onCap: MartingaleOnCap = "reset"): MartingalePolicy {
  let level = 1;
  let hits = 0;
  return {
    nextBet(ctx) {
      const desired = level * rules.tableMin;
      const cap = ctx.bankroll >= rules.tableMin ? Math.min(rules.tableMax, ctx.bankroll) : rules.tableMax;
      if (desired <= cap) return desired;
      hits++;
      if (onCap === "clamp") return cap;
      level = 1;
      return rules.tableMin;
    },
    record(result) {
      forEachHandResult(result, (s) => {
        level = s > 0 ? 1 : level * 2;
      });
    },
    capHits: () => hits,
  };
}

export const MARTINGALE_BET: BetStrategyEntry = Object.freeze({
  id: "martingale",
  label: "Martingale",
  description: "Doubles the bet after every loss and goes back to 1 unit after a win. Many small wins, rare huge losses.",
  changesEdge: false,
  usesCount: false,
  create: (rules: RuleSet) => createMartingalePolicy(rules, "reset"),
});
