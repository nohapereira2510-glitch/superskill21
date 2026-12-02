import type { ReactNode } from "react";
import type { RuleSet } from "@/engine/types";
import { SegmentedControl } from "./ui/segmented-control";
import { Switch } from "./ui/switch";

export interface RulesPanelProps {
  value: RuleSet;
  onChange: (rules: RuleSet) => void;
  readOnly?: boolean;
}

function Row({ label, helper, htmlFor, children }: { label: string; helper?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 py-2">
      <div>
        <label className="text-sm font-medium text-fg" {...(htmlFor ? { htmlFor } : {})}>
          {label}
        </label>
        {helper && <p className="text-xs text-fg-muted">{helper}</p>}
      </div>
      {children}
    </div>
  );
}

/** Shared rule controls for Play and Simulate (US-011): decks, S17/H17, 3:2 vs 6:5, surrender, DAS. */
export function RulesPanel({ value, onChange, readOnly = false }: RulesPanelProps) {
  const set = <K extends keyof RuleSet>(key: K, v: RuleSet[K]) => {
    if (!readOnly) onChange({ ...value, [key]: v });
  };
  return (
    <div>
      <p className="text-xs font-medium tracking-label text-fg-secondary uppercase">Shoe and dealer</p>
      <div className="divide-y divide-glass-border">
        <Row label="Decks">
          <SegmentedControl
            aria-label="Decks"
            disabled={readOnly}
            value={String(value.decks) as "1" | "2" | "6" | "8"}
            onValueChange={(v) => set("decks", Number(v))}
            options={[
              { value: "1", label: "1" },
              { value: "2", label: "2" },
              { value: "6", label: "6" },
              { value: "8", label: "8" },
            ]}
          />
        </Row>
        <Row label="Dealer on soft 17" helper="H17 is slightly worse for the player.">
          <SegmentedControl
            aria-label="Dealer on soft 17"
            disabled={readOnly}
            value={value.dealerHitsSoft17 ? "h17" : "s17"}
            onValueChange={(v) => set("dealerHitsSoft17", v === "h17")}
            options={[
              { value: "s17", label: "Stands (S17)" },
              { value: "h17", label: "Hits (H17)" },
            ]}
          />
        </Row>
        <Row label="Blackjack pays" helper="6:5 pays less on every blackjack, so the house edge grows.">
          <SegmentedControl
            aria-label="Blackjack pays"
            disabled={readOnly}
            value={value.blackjackPays === 1.2 ? "6:5" : "3:2"}
            onValueChange={(v) => set("blackjackPays", v === "6:5" ? 1.2 : 1.5)}
            options={[
              { value: "3:2", label: "3:2" },
              { value: "6:5", label: "6:5" },
            ]}
          />
        </Row>
      </div>
      <p className="mt-4 text-xs font-medium tracking-label text-fg-secondary uppercase">Player options</p>
      <div className="divide-y divide-glass-border">
        <Row label="Late surrender" helper="Give up half your bet after the dealer checks for blackjack." htmlFor="rule-surrender">
          <Switch id="rule-surrender" checked={value.surrender === "late"} disabled={readOnly} onCheckedChange={(c) => set("surrender", c ? "late" : "none")} />
        </Row>
        <Row label="Double after split" helper="DAS: double on a hand created by splitting." htmlFor="rule-das">
          <Switch id="rule-das" checked={value.doubleAfterSplit} disabled={readOnly} onCheckedChange={(c) => set("doubleAfterSplit", c)} />
        </Row>
      </div>
    </div>
  );
}
