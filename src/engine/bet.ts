import type { ClampBetFn } from "./types";

/**
 * bet = min(max(bet, tableMin), min(tableMax, bankroll)) (betting-systems.md §1).
 * A non-finite bet becomes tableMin. If the bankroll is below tableMin the result is
 * below tableMin too, and a deal with it is rejected (the player is ruined).
 */
export const clampBet: ClampBetFn = (bet, rules, bankroll) => {
  const wanted = Number.isFinite(bet) ? bet : rules.tableMin;
  const cap = Math.min(rules.tableMax, bankroll);
  return Math.min(Math.max(wanted, rules.tableMin), cap);
};
