import { useReducedMotion } from "motion/react";
import { CartesianGrid, ErrorBar, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { formatSigned } from "@/ui/lib/format";
import { axisTick, ChartTooltipBox, seriesColor } from "./ChartTooltip";

export interface CompareRow {
  id: string;
  name: string;
  value: number;
  err: number;
  colorIndex: number;
}

const SHAPES = ["circle", "diamond", "square", "triangle", "cross", "star"] as const;

/**
 * Dot-and-whisker EV comparison (presentation-guide §5.1): a dot at EV, a 95% CI whisker,
 * a zero line labelled "break even", and an axis that always includes 0 (symmetric).
 */
export function EvCompareChart({ rows, unit }: { rows: readonly CompareRow[]; unit: string }) {
  const reduce = useReducedMotion();
  const extent = Math.max(0.01, ...rows.map((r) => Math.abs(r.value) + r.err)) * 1.15;
  const height = 56 + rows.length * 44;
  return (
    <div className="w-full" data-testid="compare-chart">
      <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 24, bottom: 8, left: 8 }}>
          <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
          <XAxis
            type="number"
            dataKey="value"
            domain={[-extent, extent]}
            tickFormatter={(v: number) => formatSigned(v, 2)}
            tick={axisTick}
            stroke="var(--chart-grid)"
            allowDataOverflow
          />
          <YAxis
            type="number"
            dataKey="y"
            domain={[-0.5, rows.length - 0.5]}
            ticks={rows.map((_, i) => i)}
            tickFormatter={(i: number) => rows[i]?.name ?? ""}
            tick={{ ...axisTick, fill: "var(--fg)" }}
            width={200}
            reversed
            stroke="var(--chart-grid)"
          />
          <ReferenceLine x={0} stroke="var(--chart-zero)" strokeWidth={1.5} label={{ value: "break even", position: "top", fill: "var(--fg-muted)", fontSize: 12 }} />
          <Tooltip
            cursor={false}
            content={({ active, payload }) => {
              const p = active ? (payload?.[0]?.payload as (CompareRow & { y: number }) | undefined) : undefined;
              if (!p) return null;
              return (
                <ChartTooltipBox>
                  <p className="font-medium">{p.name}</p>
                  <p>
                    {formatSigned(p.value, 2)} ± {p.err.toFixed(2)} {unit}
                  </p>
                </ChartTooltipBox>
              );
            }}
          />
          {rows.map((r, i) => (
            <Scatter
              key={r.id}
              data={[{ ...r, y: i }]}
              fill={seriesColor(r.colorIndex)}
              shape={SHAPES[r.colorIndex % SHAPES.length]}
              isAnimationActive={!reduce}
              animationDuration={200}
            >
              <ErrorBar dataKey="err" direction="x" width={8} strokeWidth={2} stroke={seriesColor(r.colorIndex)} />
            </Scatter>
          ))}
        </ScatterChart>
      </ResponsiveContainer>
      </div>
      <div className="flex justify-between pr-6 pl-2 md:pl-[216px] text-xs text-fg-muted " aria-hidden="true">
        <span>house wins</span>
        <span>player wins</span>
      </div>
    </div>
  );
}
