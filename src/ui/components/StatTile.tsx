import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { CountUp } from "./CountUp";
import { Tooltip } from "./ui/tooltip";

export interface StatTileProps {
  label: string;
  value: number;
  format: (v: number) => string;
  sub?: ReactNode;
  info?: string;
  /** Count-up delay in seconds; null shows the final value immediately. */
  countDelay: number | null;
}

/** Key result figure (components.md: StatTile). No color on the figure: a negative EV isn't red. */
export function StatTile({ label, value, format, sub, info, countDelay }: StatTileProps) {
  return (
    <div className="glass-0 rounded-md p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-label text-fg-muted uppercase">{label}</p>
        {info && (
          <Tooltip content={info}>
            <button type="button" aria-label={`About ${label}`} className="rounded-full text-fg-secondary hover:text-fg">
              <Info className="size-4" aria-hidden="true" />
            </button>
          </Tooltip>
        )}
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tighter text-fg tabular-nums md:text-3xl">
        {countDelay === null ? format(value) : <CountUp value={value} from={0} format={format} delay={countDelay} />}
      </p>
      {sub && <p className="mt-1 text-sm tabular-nums text-fg-secondary">{sub}</p>}
    </div>
  );
}
