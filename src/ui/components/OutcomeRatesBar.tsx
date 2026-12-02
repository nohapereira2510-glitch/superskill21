import type { HandRates } from "@/engine/types";
import { formatRate } from "@/ui/lib/format";
import { cn } from "@/ui/lib/utils";

const SEGMENTS = [
  { key: "win", label: "Win", cls: "bg-win" },
  { key: "push", label: "Push", cls: "bg-push" },
  { key: "surrender", label: "Surrender", cls: "bg-surrender" },
  { key: "loss", label: "Loss", cls: "bg-loss" },
] as const;

/** 100% stacked bar per hand played (presentation-guide §5.4), fixed order, values printed. */
export function OutcomeRatesBar({ rates }: { rates: HandRates }) {
  return (
    <div>
      <div className="flex h-8 gap-0.5 overflow-hidden rounded-md" role="img" aria-label={SEGMENTS.map((s) => `${s.label} ${formatRate(rates[s.key])}`).join(", ")}>
        {SEGMENTS.map((s) => {
          const v = rates[s.key];
          if (v <= 0) return null;
          return (
            <div key={s.key} className={cn("flex items-center justify-center overflow-hidden", s.cls)} style={{ width: `${v * 100}%` }}>
              {v >= 0.08 && <span className="px-1 text-xs font-semibold whitespace-nowrap tabular-nums text-fg-on-outcome">{s.label} {formatRate(v)}</span>}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-sm tabular-nums text-fg-secondary">
        {SEGMENTS.map((s) => (
          <span key={s.key} className="mr-3 whitespace-nowrap">
            {s.label} <span className="font-semibold text-fg">{formatRate(rates[s.key])}</span>
          </span>
        ))}
      </p>
      <p className="mt-1 text-xs text-fg-muted">Per hand played. Split hands count separately.</p>
    </div>
  );
}
