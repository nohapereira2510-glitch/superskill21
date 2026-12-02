/** Hi-Lo bet spread (counting.md §4): bet = units(TC) x unit, read before the deal. */
import type { BetPolicy, RuleSet } from "@/engine/types";
import type { BetStrategyEntry } from "./define";

export interface SpreadStep {
  readonly minTC: number;
  readonly units: number;
}

/** Default 1-8 ramp: TC <= +1 -> 1, +2 -> 2, +3 -> 4, +4 -> 6, >= +5 -> 8. */
export const DEFAULT_SPREAD: readonly SpreadStep[] = Object.freeze([
  { minTC: -Infinity, units: 1 },
  { minTC: 2, units: 2 },
  { minTC: 3, units: 4 },
  { minTC: 4, units: 6 },
  { minTC: 5, units: 8 },
]);

/** Units for a (rounded) true count: the last step whose minTC <= tc. Steps must be ascending. */
export function spreadUnits(spread: readonly SpreadStep[], tc: number): number {
  let units = spread[0]?.units ?? 1;
  for (const s of spread) if (tc >= s.minTC) units = s.units;
  return units;
}

export function createSpreadBet(spread: readonly SpreadStep[] = DEFAULT_SPREAD): BetStrategyEntry {
  return Object.freeze({
    id: "hilo-spread",
    label: "Hi-Lo bet spread (1-8)",
    description: "Bets 1 to 8 units by the Hi-Lo true count before the deal. The only system here that can change the edge.",
    changesEdge: true,
    usesCount: true,
    create(rules: RuleSet): BetPolicy {
      return { nextBet: (ctx) => spreadUnits(spread, ctx.count.trueCount) * rules.tableMin, record: () => {} };
    },
  });
}

export const HILO_SPREAD_BET: BetStrategyEntry = createSpreadBet();
