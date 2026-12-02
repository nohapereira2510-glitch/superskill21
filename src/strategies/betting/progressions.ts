/** Paroli, 1-3-2-6 and D'Alembert (betting-systems.md §2). They always clamp and keep their state. */
import type { BetPolicy, RuleSet } from "@/engine/types";
import { forEachHandResult, type BetStrategyEntry } from "./define";

export function createParoliPolicy(rules: RuleSet): BetPolicy {
  let streak = 0;
  return {
    nextBet: () => 2 ** streak * rules.tableMin,
    record(result) {
      forEachHandResult(result, (s) => {
        streak = s > 0 ? (streak + 1) % 3 : 0;
      });
    },
  };
}

const STEPS_1326 = [1, 3, 2, 6] as const;

export function createOneThreeTwoSixPolicy(rules: RuleSet): BetPolicy {
  let step = 0;
  return {
    nextBet: () => STEPS_1326[step]! * rules.tableMin,
    record(result) {
      forEachHandResult(result, (s) => {
        step = s > 0 ? (step + 1) % 4 : 0;
      });
    },
  };
}

export function createDAlembertPolicy(rules: RuleSet): BetPolicy {
  let level = 1;
  return {
    nextBet: () => level * rules.tableMin,
    record(result) {
      forEachHandResult(result, (s) => {
        level = s > 0 ? Math.max(1, level - 1) : level + 1;
      });
    },
  };
}

export const PAROLI_BET: BetStrategyEntry = Object.freeze({
  id: "paroli",
  label: "Paroli",
  description: "Doubles after a win, up to three wins in a row, then starts again at 1 unit. Resets after a loss.",
  changesEdge: false,
  usesCount: false,
  create: createParoliPolicy,
});

export const ONE_THREE_TWO_SIX_BET: BetStrategyEntry = Object.freeze({
  id: "1-3-2-6",
  label: "1-3-2-6",
  description: "Bets 1, 3, 2, then 6 units over a winning streak, and returns to 1 unit after a loss or a completed cycle.",
  changesEdge: false,
  usesCount: false,
  create: createOneThreeTwoSixPolicy,
});

export const DALEMBERT_BET: BetStrategyEntry = Object.freeze({
  id: "dalembert",
  label: "D'Alembert",
  description: "Adds 1 unit after a loss and removes 1 unit after a win (never below 1). A gentler progression.",
  changesEdge: false,
  usesCount: false,
  create: createDAlembertPolicy,
});
