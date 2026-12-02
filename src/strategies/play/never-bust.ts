/** "Never bust": never hit a hand that a single card could bust. No doubles, splits, surrender or insurance. */
import { A_HIT, A_STAND } from "./actions";
import { definePlayStrategy, guard, type FastDecider } from "./decider";

/** ASSUMPTION (plan says only "stand on 12+"): hard 12+ stands, hard 11 or less hits; soft 17 or less hits (it can't bust), soft 18+ stands. */
const NEVER_BUST: FastDecider = {
  decide: (total, soft, _pair, _up, mask) => guard(soft ? (total <= 17 ? A_HIT : A_STAND) : total >= 12 ? A_STAND : A_HIT, mask),
  insurance: () => false,
};

export const NEVER_BUST_STRATEGY = definePlayStrategy({
  id: "never-bust",
  label: "Never bust",
  description: "Stands on hard 12 or more so it can never bust. Hits soft hands up to soft 17. Never doubles or splits.",
  usesCount: false,
  compile: () => NEVER_BUST,
});
