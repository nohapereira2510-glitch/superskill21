/** Rules summary strings (microcopy rules.chip). Display only. */
import type { RuleSet } from "@/engine/types";

export function rulesSummary(rules: RuleSet): string {
  const parts = [
    `${rules.decks}D`,
    rules.dealerHitsSoft17 ? "H17" : "S17",
    rules.blackjackPays === 1.5 ? "3:2" : rules.blackjackPays === 1.2 ? "6:5" : `${rules.blackjackPays}x`,
  ];
  if (rules.doubleAfterSplit) parts.push("DAS");
  if (rules.surrender === "late") parts.push("LS");
  return parts.join(" · ");
}

export function sameRules(a: RuleSet, b: RuleSet): boolean {
  return (Object.keys(a) as (keyof RuleSet)[]).every((k) => a[k] === b[k]);
}
