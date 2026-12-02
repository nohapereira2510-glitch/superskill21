import type { ReactNode } from "react";

/** surface-solid chart tooltip (no blur), tabular figures. */
export function ChartTooltipBox({ children }: { children: ReactNode }) {
  return <div className="surface-solid rounded-sm px-2.5 py-1.5 text-xs tabular-nums text-fg">{children}</div>;
}

export function seriesColor(index: number): string {
  return `var(--chart-${(index % 6) + 1})`;
}

export const axisTick = { fill: "var(--fg-muted)", fontSize: 12 } as const;
