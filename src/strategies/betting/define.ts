/** Shared helpers for bet systems (betting-systems.md §1). */
import type { BetStrategy, RoundResult } from "@/engine/types";

export interface BetStrategyEntry extends BetStrategy {
  /** One line for the UI picker. */
  readonly description: string;
  /** True when the bet depends on the count (the simulator then reports EV by true count). */
  readonly usesCount: boolean;
}

/**
 * Apply `onResult` once per hand in hand order: +1 win (net > 0), -1 loss (net < 0, incl.
 * surrender and losing to a natural). Pushes are skipped. Insurance is ignored.
 */
export function forEachHandResult(result: RoundResult, onResult: (sign: 1 | -1) => void): void {
  for (const h of result.hands) {
    if (h.net > 0) onResult(1);
    else if (h.net < 0) onResult(-1);
  }
}
