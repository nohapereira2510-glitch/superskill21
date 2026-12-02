import { describe, expect, it } from "vitest";
import { DEFAULT_COUNT_OPTIONS, DEFAULT_RULES, type Estimate, type SimResult } from "@/engine/types";
import { runSimulation } from "@/sim/run-simulation";
import { strategyTemplate } from "./takeaway";

const est = (value: number, lo: number, hi: number): Estimate => ({ ...base.evPer100, value, se: (hi - lo) / 3.92, ci95: [lo, hi] });
let base: SimResult;

describe("strategyTemplate wording (bug 0002)", () => {
  it("never says gains/loses when the CI includes 0", async () => {
    base = await runSimulation({
      seed: 1,
      rounds: 1_000,
      rules: DEFAULT_RULES,
      strategyId: "basic",
      betStrategyId: "flat",
      countSystem: "hi-lo",
      countOptions: DEFAULT_COUNT_OPTIONS,
      startingBankroll: 1000,
    });
    for (const e of [est(0.09, -0.61, 0.8), est(-0.3, -1.0, 0.4)]) {
      const t = strategyTemplate({ ...base, evPer100: e })!;
      expect(t).not.toMatch(/\b(gains|loses)\b/);
      expect(t).toContain("within noise of break-even");
    }
    expect(strategyTemplate({ ...base, evPer100: est(-0.35, -0.42, -0.28) })).toMatch(/^Perfect basic strategy loses about 0\.35 units/);
    expect(strategyTemplate({ ...base, evPer100: est(0.5, 0.1, 0.9) })).toMatch(/^Perfect basic strategy gains about 0\.50 units/);
  });
});
