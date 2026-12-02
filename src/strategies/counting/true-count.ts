/** True-count arithmetic (counting.md §3). Shared by the Counter and the simulator's fast path. */
import type { DecksEstimate, TcRounding } from "@/engine/types";

/** Decks remaining from unseen cards (shoe remaining + an unrevealed hole card). Min 0.5. */
export function decksRemainingOf(unseenCards: number, estimate: DecksEstimate): number {
  const exact = unseenCards / 52;
  const d = estimate === "halfDeck" ? Math.round(exact * 2) / 2 : exact; // nearest half deck, ties up
  return d < 0.5 ? 0.5 : d;
}

/** trunc: toward zero (+2.9 -> 2, -1.7 -> -1). floor: down (-1.7 -> -2). Normalises -0 to 0. */
export function roundTrueCount(raw: number, rounding: TcRounding): number {
  const r = rounding === "floor" ? Math.floor(raw) : Math.trunc(raw);
  return r === 0 ? 0 : r;
}
