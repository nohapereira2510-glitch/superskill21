/** Integer action codes and legal-action bitmasks used by the fast decision path. */
import type { Action } from "@/engine/types";

export const A_HIT = 0;
export const A_STAND = 1;
export const A_DOUBLE = 2;
export const A_SPLIT = 3;
export const A_SURRENDER = 4;

export const ACTION_BY_CODE: readonly Action[] = Object.freeze(["hit", "stand", "double", "split", "surrender"]);

export const M_HIT = 1 << A_HIT;
export const M_STAND = 1 << A_STAND;
export const M_DOUBLE = 1 << A_DOUBLE;
export const M_SPLIT = 1 << A_SPLIT;
export const M_SURRENDER = 1 << A_SURRENDER;

export function actionCode(action: Action): number {
  switch (action) {
    case "hit":
      return A_HIT;
    case "stand":
      return A_STAND;
    case "double":
      return A_DOUBLE;
    case "split":
      return A_SPLIT;
    case "surrender":
      return A_SURRENDER;
    default: {
      const never: never = action;
      throw new Error(`Unknown action ${String(never)}`);
    }
  }
}

export function legalMask(legal: readonly Action[]): number {
  let m = 0;
  for (const a of legal) m |= 1 << actionCode(a);
  return m;
}

/** Dealer up card points (Ace = 1) to table column 0..9 ("2".."9","10","A"). */
export function upIndex(points: number): number {
  return points === 1 ? 9 : points - 2;
}
