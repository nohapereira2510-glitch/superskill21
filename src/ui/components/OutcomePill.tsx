import { Equal, Minus, Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { HandOutcome } from "@/engine/types";
import { outcomeLabel, type ShownOutcome } from "@/ui/hooks/presentation";
import { cn } from "@/ui/lib/utils";
import { duration, ease } from "@/ui/theme/motion";

const TONE: Record<HandOutcome, string> = {
  win: "border-win [--tone:var(--win)]",
  blackjack: "border-blackjack [--tone:var(--blackjack)]",
  loss: "border-loss [--tone:var(--loss)]",
  surrender: "border-surrender [--tone:var(--surrender)]",
  push: "border-push [--tone:var(--push)]",
};

/**
 * Outcome pill (Juno row 15, Iris row 15): identical motion, size and type for every outcome.
 * Color touches only the icon, the border and a 12% tint. The icon encodes the sign of the net.
 */
export function OutcomePill({ outcome }: { outcome: ShownOutcome }) {
  const reduce = useReducedMotion();
  const Icon = outcome.net > 0 ? Plus : outcome.net < 0 ? Minus : Equal;
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: duration.quick, ease: ease.in } }}
      transition={{ duration: reduce ? duration.fast : 0.24, ease: ease.out }}
      className={cn(
        "relative inline-flex h-8 items-center gap-1.5 overflow-hidden rounded-full border bg-surface-pill px-3 text-sm font-semibold whitespace-nowrap tabular-nums text-fg",
        "before:absolute before:inset-0 before:bg-(--tone) before:opacity-12",
        TONE[outcome.outcome],
      )}
      data-outcome={outcome.outcome}
    >
      <Icon className="relative size-4 text-(--tone)" aria-hidden="true" />
      <span className="relative">{outcomeLabel(outcome)}</span>
    </motion.div>
  );
}
