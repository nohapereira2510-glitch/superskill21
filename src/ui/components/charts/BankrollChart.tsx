import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SimResult } from "@/engine/types";
import { formatCompact, formatHands, formatNumber } from "@/ui/lib/format";
import { axisTick, ChartTooltipBox, seriesColor } from "./ChartTooltip";

interface Point {
  round: number;
  bankroll: number;
  expected: number;
  band: [number, number];
}

/**
 * Bankroll over hands (presentation-guide §5.2): the run's path, the expected line B0 + n·μ and the
 * analytic 95% band B0 + n·μ ± 1.96·σ·√n, with a B0 reference line. Draw-in uses Recharts' own
 * animation (Iris row 26), off under reduced motion.
 */
export function BankrollChart({ result, colorIndex }: { result: SimResult; colorIndex: number }) {
  const reduce = useReducedMotion();
  const b0 = result.bankroll.start;
  const mu = result.evPerHand.value;
  const sd = result.sdPerHand;
  const data = useMemo<Point[]>(
    () =>
      result.bankroll.curve.map((p) => {
        const exp = b0 + p.round * mu;
        const w = 1.96 * sd * Math.sqrt(p.round);
        return { round: p.round, bankroll: p.bankroll, expected: exp, band: [exp - w, exp + w] };
      }),
    [result, b0, mu, sd],
  );
  const color = seriesColor(colorIndex);
  return (
    <motion.div
      className="h-64 w-full md:h-96"
      data-testid="bankroll-chart"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0.15 : 0.4, delay: reduce ? 0 : 0.2 }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis dataKey="round" type="number" domain={["dataMin", "dataMax"]} tickFormatter={(v: number) => formatCompact(v)} tick={axisTick} stroke="var(--chart-grid)" />
          <YAxis tickFormatter={(v: number) => formatNumber(v, 0)} tick={axisTick} stroke="var(--chart-grid)" width={64} domain={["auto", "auto"]} />
          <Tooltip
            content={({ active, payload }) => {
              const p = active ? (payload?.[0]?.payload as Point | undefined) : undefined;
              if (!p) return null;
              return (
                <ChartTooltipBox>
                  <p className="font-medium">{formatHands(p.round)} hands</p>
                  <p>Bankroll {formatNumber(p.bankroll, 1)} units</p>
                  <p className="text-fg-secondary">Expected {formatNumber(p.expected, 1)} units</p>
                </ChartTooltipBox>
              );
            }}
          />
          <Area dataKey="band" stroke="none" fill={color} fillOpacity={0.18} isAnimationActive={false} name="95% range of typical outcomes" />
          <ReferenceLine y={b0} stroke="var(--chart-zero)" strokeWidth={1.5} label={{ value: "start", position: "insideTopLeft", fill: "var(--fg-muted)", fontSize: 12 }} />
          <Line dataKey="expected" stroke="var(--chart-zero)" strokeDasharray="4 4" strokeWidth={1} dot={false} isAnimationActive={false} name="Expected" />
          <Line
            dataKey="bankroll"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={false}
            isAnimationActive={false}
            name="Bankroll"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
