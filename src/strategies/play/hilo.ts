/**
 * Hi-Lo count player: basic strategy + Illustrious 18 + Fab 4 (deviations.json), with the
 * precedence from counting.md §5. Insurance / even money iff TC >= +3 (I18-01).
 * Uses the S17 indices for both S17 and H17 (OPEN QUESTION in counting.md).
 */
import type { RuleSet } from "@/engine/types";
import { A_DOUBLE, A_HIT, A_SPLIT, A_SURRENDER, M_DOUBLE, M_SPLIT, M_SURRENDER, upIndex } from "./actions";
import { C_P, C_RP, compileTables } from "./basic-tables";
import { basicDecide } from "./basic";
import { definePlayStrategy, guard, type FastDecider } from "./decider";
import { compileDeviations, DEVIATIONS, devHolds } from "./deviations";

const DEV = compileDeviations(DEVIATIONS);

export function createHiLoDecider(rules: RuleSet): FastDecider {
  const t = compileTables(rules);
  return {
    decide(total, soft, pair, up, mask, tc) {
      const u = upIndex(up);
      const k = total * 10 + u;
      // 2. Surrender (only when legal now): a matching entry decides both ways; else basic's R* code.
      if (mask & M_SURRENDER) {
        const idx = soft ? NaN : DEV.surrIndex[k]!;
        if (!Number.isNaN(idx)) {
          if (devHolds(tc, idx, DEV.surrDir[k]!)) return A_SURRENDER;
        } else if (basicDecide(t, total, soft, pair, up, mask) === A_SURRENDER) {
          return A_SURRENDER;
        }
        mask &= ~M_SURRENDER;
      }
      // 3. Split.
      if (pair !== 0 && mask & M_SPLIT) {
        const pk = pair * 10 + u;
        const idx = DEV.pairIndex[pk]!;
        if (!Number.isNaN(idx) && devHolds(tc, idx, DEV.pairDir[pk]!)) return A_SPLIT;
        const c = t.pairs[pk]!;
        if (c === C_P || c === C_RP) return A_SPLIT;
      }
      // 4. Hit / stand / double (hard totals only, any number of cards).
      if (!soft) {
        const idx = DEV.hardIndex[k]!;
        if (!Number.isNaN(idx) && devHolds(tc, idx, DEV.hardDir[k]!)) {
          const play = DEV.hardPlay[k]!;
          return guard(play === A_DOUBLE ? (mask & M_DOUBLE ? A_DOUBLE : A_HIT) : play, mask);
        }
      }
      return basicDecide(t, total, soft, 0, up, mask);
    },
    insurance: (tc) => devHolds(tc, DEV.insuranceIndex, DEV.insuranceDir),
  };
}

export const HILO_STRATEGY = definePlayStrategy({
  id: "hilo",
  label: "Basic + Illustrious 18",
  description: "Hi-Lo card counting: basic strategy plus the Illustrious 18 and Fab 4 index plays, insurance at true count +3 or more.",
  usesCount: true,
  compile: createHiLoDecider,
});
