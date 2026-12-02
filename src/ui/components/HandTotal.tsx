import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { duration, ease } from "@/ui/theme/motion";

/** Neutral total pill with a digit roll (Juno row 10). "Hard 15" shows as "15" with an aria-label. */
export function HandTotal({ label }: { label: string }) {
  const reduce = useReducedMotion();
  if (!label) return <div className="h-7" aria-hidden="true" />;
  const soft = label.startsWith("Soft ");
  const hard = label.startsWith("Hard ");
  const shown = hard ? label.slice(5) : label;
  return (
    <div className="glass-0 inline-flex h-7 items-center overflow-hidden rounded-full px-3 text-sm font-semibold tabular-nums text-fg" aria-label={label} role="img">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={label}
          aria-hidden="true"
          initial={reduce ? { opacity: 0 } : { y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { duration: reduce ? 0 : 0.16, ease: ease.out } }}
          exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { y: -8, opacity: 0, transition: { duration: duration.fast, ease: ease.in } }}
          className="inline-block"
        >
          {soft ? (
            <>
              <span className="font-medium text-fg-secondary">Soft </span>
              {label.slice(5)}
            </>
          ) : (
            shown
          )}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
