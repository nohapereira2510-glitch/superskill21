import { Lock, SlidersHorizontal } from "lucide-react";
import type { RuleSet } from "@/engine/types";
import { rulesSummary } from "@/ui/lib/rules";
import { cn } from "@/ui/lib/utils";
import { Tooltip } from "./ui/tooltip";

export interface RulesChipProps {
  rules: RuleSet;
  locked?: boolean;
  onOpen: () => void;
}

/** Quiet rules summary chip that opens the Rules sheet. Locked mid-round, still focusable. */
export function RulesChip({ rules, locked = false, onOpen }: RulesChipProps) {
  const chip = (
    <button
      type="button"
      onClick={() => !locked && onOpen()}
      aria-disabled={locked || undefined}
      aria-label={`Table rules: ${rulesSummary(rules)}${locked ? ". Finish this hand to change rules." : ". Change rules"}`}
      className={cn(
        "glass-0 inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm font-medium whitespace-nowrap tabular-nums",
        locked ? "text-fg-secondary" : "text-fg hover:bg-glass-pill",
      )}
    >
      {locked ? <Lock className="size-4" aria-hidden="true" /> : <SlidersHorizontal className="size-4" aria-hidden="true" />}
      {rulesSummary(rules)}
    </button>
  );
  return locked ? <Tooltip content="Finish this hand to change rules.">{chip}</Tooltip> : chip;
}
