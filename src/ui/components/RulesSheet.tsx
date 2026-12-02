import { useState } from "react";
import { DEFAULT_RULES, type RuleSet } from "@/engine/types";
import { useLab } from "@/ui/hooks/useLab";
import { sameRules } from "@/ui/lib/rules";
import { RulesPanel } from "./RulesPanel";
import { Button } from "./ui/button";
import { Sheet } from "./ui/sheet";

/** The Rules sheet: edits a draft of the shared rules; Apply commits them for Play and Simulate. */
export function RulesSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { rules, setRules } = useLab();
  const [draft, setDraft] = useState<RuleSet>(rules);
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    // Reset the draft whenever the sheet opens (derived state, no effect needed).
    setLastOpen(open);
    if (open) setDraft(rules);
  }
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Table rules"
      description="Rules apply to the next hand you deal and to new simulations."
      footer={
        <>
          <Button variant="ghost" size="md" onClick={() => setDraft(DEFAULT_RULES)}>
            Reset to defaults
          </Button>
          <Button variant="ghost" size="md" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              if (!sameRules(draft, rules)) setRules(draft);
              onOpenChange(false);
            }}
          >
            Apply rules
          </Button>
        </>
      }
    >
      <RulesPanel value={draft} onChange={setDraft} />
    </Sheet>
  );
}
