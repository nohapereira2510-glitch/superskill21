import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { CountState } from "@/engine/types";
import { formatSigned } from "@/ui/lib/format";
import { Tooltip } from "./ui/tooltip";

/** Hi-Lo count chip (Juno row 19). The sign is always text; one coalesced pulse per burst of cards. */
export function CountChip({ count }: { count: CountState }) {
  const reduce = useReducedMotion();
  const [pulse, setPulse] = useState(0);
  const last = useRef(0);
  const rc = count.runningCount;
  useEffect(() => {
    const now = performance.now();
    if (now - last.current > 300) setPulse((p) => p + 1);
    last.current = now;
  }, [rc]);
  return (
    <Tooltip content="The dealer's face-down card isn't counted until it's revealed.">
      <div tabIndex={0} className="glass-0 relative inline-flex h-8 items-center gap-1.5 overflow-hidden rounded-full px-3 text-sm whitespace-nowrap tabular-nums" data-testid="count-chip">
        {!reduce && (
          <motion.span
            key={pulse}
            aria-hidden="true"
            className="absolute inset-0 bg-accent-soft"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          />
        )}
        <span className="relative text-fg-secondary">Running</span>
        <span className="relative font-semibold text-fg">{formatSigned(rc, 0)}</span>
        <span className="relative text-fg-secondary">· True</span>
        <span className="relative font-semibold text-fg">{formatSigned(count.rawTrueCount, 1)}</span>
      </div>
    </Tooltip>
  );
}
