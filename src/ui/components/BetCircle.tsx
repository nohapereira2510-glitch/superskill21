import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatUnitCount } from "@/ui/lib/format";
import { cn } from "@/ui/lib/utils";
import { duration, spring } from "@/ui/theme/motion";
import { Chip, chipBreakdown } from "./Chip";

export interface BetCircleProps {
  bet: number;
  locked: boolean;
  onRemoveTop: () => void;
}

/** Bet target on the felt. ≤ 8 discs at a 2px offset; the label carries the total (Juno rows 1–2). */
export function BetCircle({ bet, locked, onRemoveTop }: BetCircleProps) {
  const reduce = useReducedMotion();
  const chips = chipBreakdown(bet).reverse().slice(-8);
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onRemoveTop}
        aria-label={bet > 0 ? `Bet ${formatUnitCount(bet)}. Remove the top chip.` : "No bet placed"}
        aria-disabled={locked || bet === 0 || undefined}
        className="relative flex size-18 items-center justify-center rounded-full border-[1.5px] border-dashed border-glass-border md:size-22"
      >
        <span className={cn("relative block size-10", locked && "opacity-90")}>
          <AnimatePresence initial={false}>
            {chips.map((v, i) => (
              <motion.span
                key={`${i}-${v}`}
                className="absolute left-0"
                style={{ top: -i * 2 }}
                initial={reduce ? { opacity: 0 } : { y: 36, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { y: 24, opacity: 0, transition: { duration: 0.18 } }}
                transition={reduce ? { duration: duration.fast } : spring.chip}
              >
                <Chip value={v} size={40} />
              </motion.span>
            ))}
          </AnimatePresence>
        </span>
      </button>
      <span className="glass-0 inline-flex h-7 items-center rounded-full px-3 text-sm tabular-nums text-fg">Bet: {formatUnitCount(bet)}</span>
    </div>
  );
}
