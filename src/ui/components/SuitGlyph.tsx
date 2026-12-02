import type { Suit } from "@/engine/types";

/** Suit paths in a 100x100 box (style-guide.md §10). Rendered with currentColor. */
export function SuitGlyph({ suit, x, y, size, flip = false }: { suit: Suit; x: number; y: number; size: number; flip?: boolean }) {
  const s = size / 100;
  const t = `translate(${x - size / 2} ${y - size / 2}) scale(${s})${flip ? " rotate(180 50 50)" : ""}`;
  switch (suit) {
    case "D":
      return <path transform={t} d="M50 2 L94 50 L50 98 L6 50 Z" fill="currentColor" />;
    case "H":
      return (
        <path
          transform={t}
          d="M50 92 C22 68 2 48 2 29 C2 13 14 2 28 2 C39 2 46 8 50 17 C54 8 61 2 72 2 C86 2 98 13 98 29 C98 48 78 68 50 92 Z"
          fill="currentColor"
        />
      );
    case "S":
      return (
        <path
          transform={t}
          d="M50 2 C78 26 98 44 98 62 C98 77 87 87 73 87 C64 87 57 83 53 77 C54 87 58 94 66 98 L34 98 C42 94 46 87 47 77 C43 83 36 87 27 87 C13 87 2 77 2 62 C2 44 22 26 50 2 Z"
          fill="currentColor"
        />
      );
    case "C":
      return (
        <g transform={t} fill="currentColor">
          <circle cx="50" cy="27" r="21" />
          <circle cx="26" cy="57" r="21" />
          <circle cx="74" cy="57" r="21" />
          <path d="M46 58 C46 78 41 90 33 98 L67 98 C59 90 54 78 54 58 Z" />
        </g>
      );
    default: {
      const never: never = suit;
      return never;
    }
  }
}
