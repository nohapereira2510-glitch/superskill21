/** Hi-Lo tags (counting.md §1): 2-6 = +1, 7-9 = 0, 10-value and ace = -1. Balanced, so the initial RC is 0. */
import type { Card, CardPoints, CountSystem } from "@/engine/types";

export function hiLoTag(points: CardPoints | number): number {
  if (points >= 2 && points <= 6) return 1;
  if (points === 1 || points === 10) return -1;
  return 0;
}

export const HI_LO: CountSystem = Object.freeze({
  id: "hi-lo",
  initialRunningCount: () => 0,
  tag: (card: Card) => hiLoTag(card.points),
});
