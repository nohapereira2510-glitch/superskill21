import type { BetPolicy, RuleSet } from "@/engine/types";
import type { BetStrategyEntry } from "./define";

export const FLAT_BET: BetStrategyEntry = Object.freeze({
  id: "flat",
  label: "Flat betting",
  description: "Bets one unit every hand. The baseline every other system is compared with.",
  changesEdge: false,
  usesCount: false,
  create(rules: RuleSet): BetPolicy {
    return { nextBet: () => rules.tableMin, record: () => {} };
  },
});
