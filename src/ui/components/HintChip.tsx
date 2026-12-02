import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { duration, ease } from "@/ui/theme/motion";

/** Strategy hint chip under the dock (Juno row 18). */
export function HintChip({ action, reason }: { action: string | null; reason: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex min-h-10 justify-center" aria-live="off">
      <AnimatePresence mode="wait" initial={false}>
        {action && (
          <motion.p
            key={action + reason}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: reduce ? duration.quick : duration.enter, ease: ease.out } }}
            exit={{ opacity: 0, transition: { duration: duration.quick } }}
            className="glass-0 max-w-xl rounded-lg px-3 py-2 text-sm text-fg"
            data-testid="hint-chip"
          >
            <span className="font-semibold">Basic strategy: {action}.</span> <span className="text-fg-secondary">{reason}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
