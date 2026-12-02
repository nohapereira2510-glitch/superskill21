import { memo } from "react";
import type { Card } from "@/engine/types";
import { cardAlt, isRed, rankLabel } from "@/ui/lib/cards";
import { cn } from "@/ui/lib/utils";
import { SuitGlyph } from "./SuitGlyph";

const L = 84;
const C = 125;
const R = 166;
type Pip = readonly [number, number];
const SIX: Pip[] = [[L, 72], [R, 72], [L, 175], [R, 175], [L, 278], [R, 278]];
const FOUR: Pip[] = [[L, 72], [R, 72], [L, 278], [R, 278]];
const PIPS: Record<string, readonly Pip[]> = {
  "2": [[C, 72], [C, 278]],
  "3": [[C, 72], [C, 175], [C, 278]],
  "4": FOUR,
  "5": [...FOUR, [C, 175]],
  "6": SIX,
  "7": [...SIX, [C, 123]],
  "8": [...SIX, [C, 123], [C, 227]],
  "9": [[L, 72], [R, 72], [L, 141], [R, 141], [L, 209], [R, 209], [L, 278], [R, 278], [C, 175]],
  "0": [[L, 72], [R, 72], [L, 141], [R, 141], [L, 209], [R, 209], [L, 278], [R, 278], [C, 106], [C, 244]],
};

/** Self-drawn offline card face (style-guide.md §10, viewBox 250x350). No figure art. */
export const CardFace = memo(function CardFace({ card, className }: { card: Card; className?: string }) {
  const label = rankLabel(card.rank);
  const ten = label === "10";
  const court = card.rank === "J" || card.rank === "Q" || card.rank === "K";
  const index = (
    <g aria-hidden="true">
      <text
        x="18"
        y="48"
        fontFamily="var(--font-sans)"
        fontSize={ten ? 36 : 40}
        fontWeight={600}
        letterSpacing={ten ? "-0.08em" : "-0.02em"}
        fill="currentColor"
      >
        {label}
      </text>
      <SuitGlyph suit={card.suit} x={29} y={69} size={22} />
    </g>
  );
  return (
    <svg
      viewBox="0 0 250 350"
      role="img"
      aria-label={cardAlt(card)}
      className={cn("block size-full", isRed(card.suit) ? "text-card-ink-red" : "text-card-ink-black", className)}
    >
      <rect width="250" height="350" fill="var(--card-face)" />
      {index}
      <g transform="rotate(180 125 175)">{index}</g>
      <g aria-hidden="true">
        {card.rank === "A" && <SuitGlyph suit={card.suit} x={125} y={175} size={96} />}
        {court && (
          <>
            <rect x="62" y="56" width="126" height="238" rx="10" fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} />
            <text x="125" y="168" textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-sans)" fontSize={88} fontWeight={500} fill="currentColor">
              {card.rank}
            </text>
            <SuitGlyph suit={card.suit} x={125} y={240} size={36} />
          </>
        )}
        {(PIPS[card.rank] ?? []).map(([x, y], i) => (
          <SuitGlyph key={i} suit={card.suit} x={x} y={y} size={38} flip={y > 175} />
        ))}
      </g>
    </svg>
  );
});
