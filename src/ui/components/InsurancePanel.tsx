import { motion, useReducedMotion } from "motion/react";
import { formatUnitCount } from "@/ui/lib/format";
import { duration, ease } from "@/ui/theme/motion";
import { Button } from "./ui/button";
import { Kbd } from "./ui/kbd";

export interface InsurancePanelProps {
  stake: number;
  evenMoney: boolean;
  pressed: "take" | "decline" | null;
  onChoose: (take: boolean) => void;
}

/** Inline insurance row inside the dock (Juno row 17). Neither option is primary or pre-focused. */
export function InsurancePanel({ stake, evenMoney, pressed, onChoose }: InsurancePanelProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? duration.fast : duration.base, ease: ease.out }}
      className="mb-2 flex flex-col gap-2 border-b border-glass-border pb-2 sm:flex-row sm:items-center sm:justify-between"
      role="group"
      aria-label="Insurance"
    >
      <div className="px-1">
        <p className="text-sm font-medium text-fg">{evenMoney ? "Dealer shows an Ace. Take even money?" : "Dealer shows an Ace. Take insurance?"}</p>
        <p className="text-xs text-fg-muted">Costs {formatUnitCount(stake)}. Pays 2:1 if the dealer has blackjack.</p>
      </div>
      <div className="flex gap-2">
        <Button variant="action" size="md" className="flex-1" pressed={pressed === "take"} aria-keyshortcuts="I" onClick={() => onChoose(true)}>
          {evenMoney ? "Take even money" : "Take insurance"} <Kbd>I</Kbd>
        </Button>
        <Button variant="action" size="md" className="flex-1" pressed={pressed === "decline"} aria-keyshortcuts="X" onClick={() => onChoose(false)}>
          No insurance <Kbd>X</Kbd>
        </Button>
      </div>
    </motion.div>
  );
}
