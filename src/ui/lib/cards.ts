/** Card naming for alt text and announcements (microcopy card.alt). Display only, no game logic. */
import type { Card, Rank, Suit } from "@/engine/types";

const RANK_NAME: Record<Rank, string> = {
  A: "Ace", "2": "Two", "3": "Three", "4": "Four", "5": "Five", "6": "Six", "7": "Seven",
  "8": "Eight", "9": "Nine", "0": "Ten", J: "Jack", Q: "Queen", K: "King",
};
const SUIT_NAME: Record<Suit, string> = { S: "spades", D: "diamonds", C: "clubs", H: "hearts" };

export function cardAlt(card: Card): string {
  return `${RANK_NAME[card.rank]} of ${SUIT_NAME[card.suit]}`;
}

/** Short label for a rank on the card face ("10" for the API's "0"). */
export function rankLabel(rank: Rank): string {
  return rank === "0" ? "10" : rank;
}

/** Dealer up-card as said in status lines: "10", "Ace", "7". */
export function upcardWord(card: Card): string {
  if (card.rank === "A") return "Ace";
  return String(card.points);
}

export function isRed(suit: Suit): boolean {
  return suit === "H" || suit === "D";
}

/** Image URLs already decoded by the browser. A card face never swaps after it's visible. */
export const decodedImages = new Set<string>();
const failedImages = new Set<string>();

export function preloadCardImage(url: string): void {
  if (typeof Image === "undefined" || decodedImages.has(url) || failedImages.has(url)) return;
  const img = new Image();
  img.decoding = "async";
  img.onload = () => decodedImages.add(url);
  img.onerror = () => failedImages.add(url);
  img.src = url;
}
