import { CARD_BY_ID, cardId } from "../cards";
import type { Card, CardCode, CreateLocalShoeFn, Rand, Shoe, ShuffleInfo } from "../types";
import { IdShoe, standardComposition } from "./id-shoe";

const LOCAL_INFO: ShuffleInfo = Object.freeze({ source: "local" });

/** Shoe adapter over an IdShoe. */
class LocalShoe implements Shoe {
  readonly source = "local" as const;
  constructor(readonly inner: IdShoe) {}
  draw(): Card {
    return CARD_BY_ID[this.inner.draw()]!;
  }
  remaining(): number {
    return this.inner.remaining();
  }
  total(): number {
    return this.inner.total();
  }
  needsShuffle(): boolean {
    return this.inner.needsShuffle();
  }
  shuffle(keepOut?: readonly Card[]): ShuffleInfo {
    this.inner.shuffle(keepOut?.map((c) => cardId(c.code)));
    return LOCAL_INFO;
  }
}

/**
 * Seeded in-memory shoe of `rules.decks` decks, shuffled at creation (Fisher–Yates with `rand`).
 * The simulator builds the identical IdShoe, so a seed deals the same cards in both.
 */
export const createLocalShoe: CreateLocalShoeFn = (rules, rand) =>
  new LocalShoe(new IdShoe(standardComposition(rules.decks), rules.penetration, rand, true));

export interface StackedShoeOptions {
  /** Cut-card position as a fraction of the stack. Default 1 (only reshuffle when empty). */
  readonly penetration?: number;
  /** If given, reshuffles are random; otherwise a reshuffle restores the stack order (minus keepOut). */
  readonly rand?: Rand;
}

/**
 * A shoe that deals `cards` in exactly the given order. For tests and scripted demos.
 * A reshuffle rebuilds the same list (minus any keepOut cards), in the same order unless `rand` is given.
 */
export function createStackedShoe(cards: readonly (Card | CardCode)[], options: StackedShoeOptions = {}): Shoe {
  const base = Uint8Array.from(cards, (c) => cardId(typeof c === "string" ? c : c.code));
  return new LocalShoe(new IdShoe(base, options.penetration ?? 1, options.rand ?? null, false));
}
