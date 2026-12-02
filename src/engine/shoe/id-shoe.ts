/**
 * Internal shoe of integer card ids (see cards.ts). Shared by LocalShoe, the stacked
 * test shoe and the simulator's fast path, so all of them deal the exact same
 * sequence for the same seed. Mutable by design: drawing advances a pointer.
 */
import { CARDS_PER_DECK } from "../cards";
import { shuffleInPlace } from "../rng";
import type { Rand } from "../types";

/** Ordered composition of `decks` standard decks (ids 0..51 repeated). */
export function standardComposition(decks: number): Uint8Array {
  const base = new Uint8Array(decks * CARDS_PER_DECK);
  for (let i = 0; i < base.length; i++) base[i] = i % CARDS_PER_DECK;
  return base;
}

export class IdShoe {
  /** Full composition in canonical order. A shuffle starts from this. */
  readonly base: Uint8Array;
  /** Current dealing order; only [0, len) is valid. */
  readonly ids: Uint8Array;
  len: number;
  pos = 0;
  /** Cards dealt at which the cut card is reached: round(penetration * total). */
  readonly cutIndex: number;
  private readonly rand: Rand | null;
  private readonly keepCounts = new Int32Array(CARDS_PER_DECK);

  /**
   * @param rand null = never randomise (stacked shoe: shuffles restore `base` order).
   * @param shuffleNow shuffle once at construction (a fresh LocalShoe).
   */
  constructor(base: Uint8Array, penetration: number, rand: Rand | null, shuffleNow: boolean) {
    if (base.length === 0) throw new Error("A shoe needs at least one card");
    this.base = base;
    this.ids = new Uint8Array(base);
    this.len = base.length;
    this.cutIndex = Math.round(penetration * base.length);
    this.rand = rand;
    if (shuffleNow && rand) shuffleInPlace<number, Uint8Array>(this.ids, rand, this.len);
  }

  total(): number {
    return this.base.length;
  }

  remaining(): number {
    return this.len - this.pos;
  }

  needsShuffle(): boolean {
    return this.base.length - (this.len - this.pos) >= this.cutIndex;
  }

  draw(): number {
    if (this.pos >= this.len) throw new Error("draw() on an empty shoe (the engine must reshuffle first)");
    return this.ids[this.pos++]!;
  }

  /**
   * Rebuild from the full composition minus `keepOut` (cards still on the table,
   * EC-37), then shuffle. Without keepOut every card goes back.
   */
  shuffle(keepOut?: ArrayLike<number>, keepOutCount: number = keepOut ? keepOut.length : 0): void {
    const ids = this.ids;
    const base = this.base;
    if (keepOut && keepOutCount > 0) {
      const counts = this.keepCounts;
      counts.fill(0);
      for (let i = 0; i < keepOutCount; i++) counts[keepOut[i]!]!++;
      let n = 0;
      for (let i = 0; i < base.length; i++) {
        const id = base[i]!;
        if (counts[id]! > 0) counts[id]!--;
        else ids[n++] = id;
      }
      this.len = n;
    } else {
      ids.set(base);
      this.len = base.length;
    }
    this.pos = 0;
    if (this.rand) shuffleInPlace<number, Uint8Array>(ids, this.rand, this.len);
    if (this.len === 0) throw new Error("Reshuffle produced an empty shoe");
  }
}
