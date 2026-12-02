import { AnimatePresence, motion } from "motion/react";
import { memo } from "react";
import type { Card } from "@/engine/types";
import type { ShownOutcome } from "@/ui/hooks/presentation";
import { cn } from "@/ui/lib/utils";
import { spring } from "@/ui/theme/motion";
import { HandTotal } from "./HandTotal";
import { OutcomePill } from "./OutcomePill";
import { PlayingCard } from "./PlayingCard";

export interface HandViewProps {
  label: string;
  /** Visible cards. A null entry is a face-down card. */
  cards: readonly (Card | null)[];
  total: string;
  useImages: boolean;
  instant: boolean;
  doubled?: boolean;
  surrendered?: boolean;
  active?: boolean;
  inactive?: boolean;
  outcome?: ShownOutcome | undefined;
  /** Shared layoutId group for the active-hand marker. */
  markerId?: string;
  /** Empty table: two dashed outlines. */
  placeholder?: boolean;
}

/** One hand: label, overlapped card fan, total pill, outcome pill, active marker (Juno rows 11, 14, 15). */
export const HandView = memo(function HandView({
  label,
  cards,
  total,
  useImages,
  instant,
  doubled = false,
  surrendered = false,
  active = false,
  inactive = false,
  outcome,
  markerId,
  placeholder = false,
}: HandViewProps) {
  const count = Math.max(cards.length, 2);
  // A doubled card lies at 90°, overlapping the previous card by 0.2 × width (style-guide.md §10).
  const width = `calc(var(--card-w) + ${count - 1} * var(--card-step) + ${doubled ? "var(--card-w) * 0.44 + var(--card-h) - var(--card-w)" : "0px"})`;
  return (
    <motion.section
      layout
      transition={spring.ui}
      aria-label={label}
      className={cn("flex shrink-0 snap-center flex-col items-center gap-2", inactive && "opacity-70")}
      animate={{ y: active ? -4 : 0 }}
    >
      <h3 className="text-xs font-medium tracking-label text-fg-secondary uppercase">{label}</h3>
      <div className="relative h-(--card-h)" style={{ width }}>
        {placeholder && cards.length === 0 && (
          <>
            <div className="absolute top-0 left-0 h-(--card-h) w-(--card-w) rounded-card border border-dashed border-glass-border" />
            <div className="absolute top-0 h-(--card-h) w-(--card-w) rounded-card border border-dashed border-glass-border" style={{ left: "var(--card-step)" }} />
          </>
        )}
        {cards.map((card, i) => {
            const isDoubled = doubled && i === cards.length - 1 && i >= 2;
            return (
              <div
                key={i}
                className={cn("absolute top-0 motion-safe:transition-opacity motion-safe:duration-200", surrendered && "opacity-50")}
                style={{ left: `calc(${i} * var(--card-step) + ${isDoubled ? "var(--card-w) * 0.44 + (var(--card-h) - var(--card-w)) / 2" : "0px"})`, zIndex: i }}
              >
                <PlayingCard card={card} useImage={useImages} instant={instant} doubled={isDoubled} />
              </div>
            );
          })}
        <div className="absolute inset-x-0 -bottom-3 z-20 flex justify-center">
          <AnimatePresence>{outcome && <OutcomePill key="o" outcome={outcome} />}</AnimatePresence>
        </div>
      </div>
      <div className={cn("flex flex-col items-center gap-1", outcome && "pt-3")}>
        <HandTotal label={total} />
        <div className="h-[3px] w-6">
          {active && markerId && <motion.div layoutId={markerId} transition={spring.ui} className="h-[3px] w-6 rounded-full bg-accent" />}
        </div>
      </div>
    </motion.section>
  );
});
