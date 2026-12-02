/**
 * Card factory. Every Card object the engine hands out comes from here (LocalShoe)
 * or is validated against it (ApiShoe), so both shoes produce identical shapes.
 *
 * Internally a card has an integer id 0..51: id = suitIndex * 13 + rankIndex,
 * using the RANKS / SUITS order from types.ts. The simulator works on ids only.
 */
import { RANKS, SUITS, type Card, type CardCode, type CardPoints, type Rank, type Suit } from "./types";

const IMAGE_BASE = "https://deckofcardsapi.com/static/img/";

/** Card back image (for the face-down hole card). */
export const CARD_BACK_IMAGE = `${IMAGE_BASE}back.png`;

/** PNG URL for a card code. The Ace of Diamonds is aceDiamonds.png on the API (not AD.png). */
export function cardImageUrl(code: CardCode): string {
  return code === "AD" ? `${IMAGE_BASE}aceDiamonds.png` : `${IMAGE_BASE}${code}.png`;
}

/** Blackjack points of a rank. Ace = 1. */
export function rankPoints(rank: Rank): CardPoints {
  switch (rank) {
    case "A":
      return 1;
    case "0":
    case "J":
    case "Q":
    case "K":
      return 10;
    default:
      return Number(rank) as CardPoints;
  }
}

export const CARDS_PER_DECK = 52;

/** The 52 canonical Card objects, indexed by id. Frozen and shared. */
export const CARD_BY_ID: readonly Card[] = Object.freeze(
  SUITS.flatMap((suit) =>
    RANKS.map((rank) => {
      const code = `${rank}${suit}` as CardCode;
      return Object.freeze({ code, rank, suit, points: rankPoints(rank), image: cardImageUrl(code) });
    }),
  ),
);

/** Points per card id (Ace = 1). */
export const POINTS_BY_ID: Uint8Array = Uint8Array.from(CARD_BY_ID, (c) => c.points);

const ID_BY_CODE: ReadonlyMap<string, number> = new Map(CARD_BY_ID.map((c, i) => [c.code, i]));

export function isCardCode(value: unknown): value is CardCode {
  return typeof value === "string" && ID_BY_CODE.has(value);
}

/** Integer id of a card code. Throws on an unknown code (programming error). */
export function cardId(code: CardCode): number {
  const id = ID_BY_CODE.get(code);
  if (id === undefined) throw new Error(`Unknown card code: ${code}`);
  return id;
}

/** Canonical Card for a code. */
export function cardFromCode(code: CardCode): Card {
  return CARD_BY_ID[cardId(code)]!;
}

/** Card with a custom image URL (ApiShoe keeps the image the API returned). */
export function cardWithImage(code: CardCode, image: string): Card {
  const base = cardFromCode(code);
  return image === base.image ? base : Object.freeze({ ...base, image });
}

/**
 * Convenience for tests and scripted demos: "A", "K", "0", "T" or "10" (ten), "5"...
 * become a card of that rank (suit cycles S, D, C, H unless given, e.g. "KH").
 */
export function parseCards(spec: string): Card[] {
  const out: Card[] = [];
  let suitCursor = 0;
  for (const raw of spec.trim().split(/[\s,]+/).filter(Boolean)) {
    let token = raw.toUpperCase();
    let suit: Suit | undefined;
    const last = token.at(-1) as Suit | undefined;
    if (token.length >= 2 && last !== undefined && (SUITS as readonly string[]).includes(last) && token !== "10") {
      suit = last;
      token = token.slice(0, -1);
    }
    if (token === "T" || token === "10") token = "0";
    if (!(RANKS as readonly string[]).includes(token)) throw new Error(`Bad card token: ${raw}`);
    const s = suit ?? SUITS[suitCursor++ % SUITS.length]!;
    out.push(cardFromCode(`${token as Rank}${s}`));
  }
  return out;
}
