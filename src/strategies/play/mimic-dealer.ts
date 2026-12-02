/** "Mimic the dealer": play exactly like the dealer. No doubles, splits, surrender or insurance. */
import type { RuleSet } from "@/engine/types";
import { A_HIT, A_STAND } from "./actions";
import { definePlayStrategy, guard, type FastDecider } from "./decider";

export function createMimicDealerDecider(rules: RuleSet): FastDecider {
  const h17 = rules.dealerHitsSoft17;
  return {
    decide: (total, soft, _pair, _up, mask) => guard(total < 17 || (h17 && soft && total === 17) ? A_HIT : A_STAND, mask),
    insurance: () => false,
  };
}

export const MIMIC_DEALER_STRATEGY = definePlayStrategy({
  id: "mimic-dealer",
  label: "Mimic the dealer",
  description: "Hits until 17, like the dealer (and hits soft 17 when the dealer does). Never doubles or splits.",
  usesCount: false,
  compile: createMimicDealerDecider,
});
