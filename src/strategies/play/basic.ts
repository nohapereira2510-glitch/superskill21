/**
 * Total-dependent basic strategy (rules.md §5): Lou's S17 or H17 table chosen by
 * rules.dealerHitsSoft17, with the no-surrender / no-DAS transforms applied in compileTables.
 */
import type { RuleSet } from "@/engine/types";
import { A_DOUBLE, A_HIT, A_SPLIT, A_STAND, A_SURRENDER, M_DOUBLE, M_SPLIT, M_SURRENDER, upIndex } from "./actions";
import { C_D, C_DS, C_H, C_P, C_RH, C_RP, C_RS, C_S, compileTables, type CompiledTables } from "./basic-tables";
import { definePlayStrategy, guard, type FastDecider } from "./decider";

/** Resolve one table code against the legal mask (rules.md §5 step 3, fallbacks). */
function resolve(t: CompiledTables, code: number, total: number, u: number, mask: number): number {
  switch (code) {
    case C_H:
      return A_HIT;
    case C_S:
      return A_STAND;
    case C_D:
      return mask & M_DOUBLE ? A_DOUBLE : A_HIT;
    case C_DS:
      return mask & M_DOUBLE ? A_DOUBLE : A_STAND;
    case C_P:
      return mask & M_SPLIT ? A_SPLIT : resolve(t, t.hard[hardKey(total) * 10 + u]!, total, u, mask);
    case C_RH:
      return mask & M_SURRENDER ? A_SURRENDER : A_HIT;
    case C_RS:
      return mask & M_SURRENDER ? A_SURRENDER : A_STAND;
    case C_RP:
      if (mask & M_SURRENDER) return A_SURRENDER;
      if (mask & M_SPLIT) return A_SPLIT;
      return resolve(t, t.hard[16 * 10 + u]!, 16, u, mask);
    default:
      throw new Error(`Bad strategy code ${code}`);
  }
}

function hardKey(total: number): number {
  return total < 4 ? 4 : total > 21 ? 21 : total;
}

/** Basic-strategy action code for a hand (rules.md §5 order: pairs, then soft/hard, then fallbacks). */
export function basicDecide(t: CompiledTables, total: number, soft: boolean, pair: number, up: number, mask: number): number {
  const u = upIndex(up);
  if (pair !== 0 && mask & M_SPLIT) {
    const c = t.pairs[pair * 10 + u]!;
    if (c === C_P) return A_SPLIT;
    if (c === C_RP) return mask & M_SURRENDER ? A_SURRENDER : A_SPLIT;
  }
  let a: number;
  if (soft) {
    // Soft 12 (A,A that can't be split) isn't in the table: always hit.
    a = total <= 12 ? A_HIT : resolve(t, t.soft[total * 10 + u]!, total, u, mask);
  } else {
    a = resolve(t, t.hard[hardKey(total) * 10 + u]!, total, u, mask);
  }
  return guard(a, mask);
}

export function createBasicDecider(rules: RuleSet): FastDecider {
  const t = compileTables(rules);
  return {
    decide: (total, soft, pair, up, mask) => basicDecide(t, total, soft, pair, up, mask),
    insurance: () => false,
  };
}

export const BASIC_STRATEGY = definePlayStrategy({
  id: "basic",
  label: "Basic strategy",
  description: "The mathematically best play for every hand, without counting cards. Never takes insurance.",
  usesCount: false,
  compile: createBasicDecider,
});
