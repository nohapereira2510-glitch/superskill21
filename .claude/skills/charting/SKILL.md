---
name: charting
description: "Build results charts with Recharts, covering bankroll curves, strategy comparison and confidence intervals. Use when implementing any chart."
user-invocable: false
---

# Charting (Recharts; verify the API at https://recharts.org)

- **Bankroll curve:** `LineChart` with x = hands, y = bankroll in units. Downsample to ≤ 1,000 points. Optionally add a percentile band (`Area` between the p5 and p95 series).
- **Strategy comparison:** horizontal `BarChart` of EV per 100 hands with error bars (`ErrorBar`, ±1.96·SE), a zero reference line (`ReferenceLine x={0}`), and one bar color per strategy from the `--chart-n` tokens.
- **EV by true count** (counting strategies): a bar or line chart, with each point's sample size shown in the tooltip.
- `ResponsiveContainer` for sizing. Lazy-load the chart module (`React.lazy`). Turn animation off when reduced motion is on (`isAnimationActive={!reduce}`).
- Tooltips use tabular numbers and units ("−0.42 units / 100 hands ± 0.07").
- Accessible: a visually hidden data table, or a summary sentence, next to each chart.
