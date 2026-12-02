import { describe, expect, it } from "vitest";
import { DEFAULT_COUNT_OPTIONS, DEFAULT_RULES, ENGINE_VERSION, type SimConfig, type SimResult } from "@/engine/types";
import { runSimulation, validateSimConfig } from "./run-simulation";

const base: SimConfig = {
  seed: 1,
  rounds: 50_000,
  rules: DEFAULT_RULES,
  strategyId: "basic",
  betStrategyId: "flat",
  countSystem: "hi-lo",
  countOptions: DEFAULT_COUNT_OPTIONS,
  startingBankroll: 1000,
};

/** Everything except timing. */
const stable = (r: SimResult) => ({ ...r, durationMs: 0, handsPerSecond: 0 });

describe("runSimulation", () => {
  it("rejects invalid configs", async () => {
    expect(validateSimConfig(base)).toBeNull();
    expect(validateSimConfig({ ...base, rounds: 0 })).toMatch(/rounds/);
    expect(validateSimConfig({ ...base, strategyId: "x" })).toMatch(/Unknown strategy/);
    expect(validateSimConfig({ ...base, betStrategyId: "x" })).toMatch(/Unknown bet strategy/);
    expect(validateSimConfig({ ...base, rules: { ...DEFAULT_RULES, penetration: 1 } })).toMatch(/penetration/);
    await expect(runSimulation({ ...base, rounds: 1.5 })).rejects.toThrow(/Invalid SimConfig/);
  });

  it("is deterministic: same seed + config -> identical result; another seed differs", async () => {
    const cfg = { ...base, strategyId: "hilo", betStrategyId: "hilo-spread" };
    const a = await runSimulation(cfg);
    const b = await runSimulation(cfg, { chunkSize: 7_777 });
    expect(stable(b)).toEqual(stable(a));
    const c = await runSimulation({ ...cfg, seed: 2 });
    expect(c.netUnits).not.toBe(a.netUnits);
    expect(a.engineVersion).toBe(ENGINE_VERSION);
    expect(a.config).toEqual(cfg);
  });

  it("reports progress per chunk and can be cancelled at a chunk boundary", async () => {
    const seen: number[] = [];
    const full = await runSimulation({ ...base, rounds: 120_000 }, { onProgress: (p) => seen.push(p.roundsDone) });
    expect(seen).toEqual([50_000, 100_000, 120_000]);
    expect(full.stopReason).toBe("completed");

    const controller = new AbortController();
    const partial = await runSimulation(
      { ...base, rounds: 1_000_000 },
      {
        chunkSize: 10_000,
        signal: controller.signal,
        onProgress: (p) => {
          expect(p.roundsTotal).toBe(1_000_000);
          expect(Number.isFinite(p.seEvPer100SoFar)).toBe(true);
          if (p.roundsDone >= 30_000) controller.abort();
        },
      },
    );
    expect(partial.stopReason).toBe("cancelled");
    expect(partial.rounds).toBe(30_000);
    expect(partial.bankroll.curve.at(-1)!.round).toBe(30_000);
  });

  it("an already-aborted signal plays nothing", async () => {
    const c = new AbortController();
    c.abort();
    const r = await runSimulation(base, { signal: c.signal });
    expect(r.stopReason).toBe("cancelled");
    expect(r.rounds).toBe(0);
  });

  it("result invariants", async () => {
    const r = await runSimulation({ ...base, rounds: 100_000, seriesPoints: 200 });
    const h = r.handRates;
    expect(h.win + h.loss + h.push + h.surrender).toBeCloseTo(1, 9);
    expect(r.netUnits).toBeCloseTo(r.bankroll.final - r.bankroll.start, 6);
    expect(r.evPer100.value).toBeCloseTo(100 * r.evPerHand.value, 9);
    expect(r.evPerUnitBet.value).toBeCloseTo(r.evPerHand.value, 12);
    expect(r.totalInitialBet).toBe(100_000);
    expect(r.bankroll.curve.length).toBeLessThanOrEqual(200);
    expect(r.bankroll.maxBet).toBe(1);
    expect(r.bankroll.maxDrawdownEnd).toBeGreaterThanOrEqual(r.bankroll.maxDrawdownStart);
    expect(r.bankroll.min).toBeLessThanOrEqual(r.bankroll.final);
    expect(r.evByTrueCount).toEqual([]);
    expect(r.roundRates.insuranceTaken).toBe(0);
    expect(structuredClone(r)).toEqual(r);
  });

  it("ruinRound records where a real bankroll would end, without stopping the run", async () => {
    const r = await runSimulation({ ...base, rounds: 20_000, betStrategyId: "martingale", startingBankroll: 10 });
    expect(r.bankroll.ruinRound).not.toBeNull();
    expect(r.rounds).toBe(20_000);
  });

  it("carries Martingale cap hits into SimResult; flat betting has no capHits field", async () => {
    const m = await runSimulation({ ...base, rounds: 100_000, betStrategyId: "martingale" });
    expect(m.capHits).toBeGreaterThan(0);
    expect(Number.isInteger(m.capHits)).toBe(true);
    const f = await runSimulation({ ...base, rounds: 1_000, betStrategyId: "flat" });
    expect(f.capHits).toBeUndefined();
    expect("capHits" in f).toBe(false);
  });

  it("EV-by-TC buckets for counting runs: ascending, clamped to [-5, +6], freqs sum to 1", async () => {
    const r = await runSimulation({ ...base, rounds: 200_000, strategyId: "hilo", betStrategyId: "hilo-spread" });
    const tcs = r.evByTrueCount.map((b) => b.trueCount);
    expect(tcs).toEqual([...tcs].sort((a, b) => a - b));
    expect(tcs[0]).toBe(-5);
    expect(tcs.at(-1)).toBe(6);
    expect(r.evByTrueCount.reduce((s, b) => s + b.freq, 0)).toBeCloseTo(1, 9);
    expect(r.evByTrueCount.reduce((s, b) => s + b.rounds, 0)).toBe(r.rounds);
    expect(r.roundRates.insuranceTaken).toBeGreaterThan(0);
  });
});

describe("betting systems don't change EV per unit bet (benchmarks.md §5)", () => {
  it("each progression is within 4 SE_d of flat on the same seed", async () => {
    const rounds = 300_000;
    const flat = await runSimulation({ ...base, rounds, seed: 99 });
    for (const id of ["martingale", "paroli", "1-3-2-6", "dalembert"]) {
      const sys = await runSimulation({ ...base, rounds, seed: 99, betStrategyId: id });
      const seD = Math.sqrt(sys.evPerUnitBet.se ** 2 + flat.evPerUnitBet.se ** 2);
      expect(Math.abs(sys.evPerUnitBet.value - flat.evPerUnitBet.value), id).toBeLessThanOrEqual(4 * seD);
      expect(sys.handsPlayed).toBe(flat.handsPlayed); // same cards, same plays
    }
  });
});

/** Priya's FAST benchmark (benchmarks.md §3, §4): 2M rounds, flat basic, default rules. */
describe("FAST benchmark: 2,000,000 rounds, basic strategy, flat bet", () => {
  it("is within the house-edge band and every sanity range", async () => {
    const r = await runSimulation({ ...base, seed: 20261201, rounds: 2_000_000 });
    const ev = r.evPerUnitBet.value;
    const pct = (x: number) => x * 100;
    // §3: |EV - (-0.35%)| <= 4 SE + 0.10%, the point estimate < 0, SD in [1.12, 1.16].
    expect(Math.abs(pct(ev) + 0.35)).toBeLessThanOrEqual(4 * pct(r.evPerUnitBet.se) + 0.1);
    expect(pct(ev)).toBeGreaterThanOrEqual(-0.773);
    expect(pct(ev)).toBeLessThanOrEqual(0.073);
    expect(ev).toBeLessThan(0);
    expect(r.evPerUnitBet.ci95[0]).toBeLessThan(0);
    expect(r.sdPerHand).toBeGreaterThanOrEqual(1.12);
    expect(r.sdPerHand).toBeLessThanOrEqual(1.16);
    // §4 sanity ranges (percent).
    const inRange = (name: string, v: number, lo: number, hi: number) => {
      expect(v, name).toBeGreaterThanOrEqual(lo);
      expect(v, name).toBeLessThanOrEqual(hi);
    };
    const h = r.handRates;
    const rr = r.roundRates;
    inRange("blackjackRate", pct(rr.blackjack), 4.6, 4.9);
    inRange("dealerBlackjackRate", pct(rr.dealerBlackjack), 4.6, 4.9);
    inRange("dealerBustRate (conditional)", pct(rr.dealerBust), 30.4, 31.8);
    inRange("dealerPlayedRate", pct(rr.dealerPlayed), 72.3, 73.9);
    inRange("winRate", pct(h.win), 42.0, 43.2);
    inRange("lossRate", pct(h.loss), 44.1, 45.3);
    inRange("pushRate", pct(h.push), 7.8, 8.8);
    inRange("surrenderRate", pct(h.surrender), 4.0, 4.7);
    inRange("lossInclSurrenderRate", pct(h.loss + h.surrender), 48.5, 49.7);
    inRange("round win", pct(rr.win), 41.8, 43.0);
    inRange("round loss", pct(rr.loss), 48.5, 49.7);
    inRange("round push", pct(rr.push), 7.9, 9.1);
    inRange("playerBustRate", pct(h.playerBust), 12.4, 13.6);
    inRange("hands per round", r.handsPlayed / r.rounds, 1.02, 1.036);
    inRange("wagered per round", r.totalWagered / r.rounds, 1.125, 1.14);
    expect(Math.abs(pct(r.evPerUnitWagered.value) + 0.31)).toBeLessThanOrEqual(0.423);
    expect(h.win + h.loss + h.push + h.surrender).toBeCloseTo(1, 9);
    // Throughput regression guard only (target is 1M rounds/s; measured ~2M in Node).
    expect(r.handsPerSecond).toBeGreaterThan(200_000);
  }, 60_000);
});

/** FULL benchmarks (benchmarks.md §3 and §5). Slow: run with BENCH=full npm test. */
describe.skipIf(import.meta.env.BENCH !== "full")("FULL benchmarks (BENCH=full)", () => {
  it("10M rounds basic flat: band, CI upper bound < 0, SD in [1.13, 1.15]", async () => {
    const r = await runSimulation({ ...base, seed: 20261202, rounds: 10_000_000 });
    expect(r.evPerUnitBet.value * 100).toBeGreaterThanOrEqual(-0.594);
    expect(r.evPerUnitBet.value * 100).toBeLessThanOrEqual(-0.106);
    expect(r.evPerUnitBet.ci95[1]).toBeLessThan(0);
    expect(r.sdPerHand).toBeGreaterThanOrEqual(1.13);
    expect(r.sdPerHand).toBeLessThanOrEqual(1.15);
  }, 300_000);
  it("10M rounds Hi-Lo + I18 + Fab 4 with the 1-8 spread", async () => {
    const r = await runSimulation({ ...base, seed: 20261203, rounds: 10_000_000, strategyId: "hilo", betStrategyId: "hilo-spread" });
    expect(r.evPer100.value).toBeGreaterThanOrEqual(0.3);
    expect(r.evPer100.value).toBeLessThanOrEqual(1.6);
    expect(r.evPer100.ci95[0]).toBeGreaterThan(0);
    expect(r.sdPerHand).toBeGreaterThanOrEqual(2.0);
    expect(r.sdPerHand).toBeLessThanOrEqual(2.7);
    const at = (tc: number) => r.evByTrueCount.find((b) => b.trueCount === tc)!.evPerUnitBet.value;
    for (const tc of [-5, -4, -3, -2, -1]) expect(at(tc)).toBeLessThan(0);
    for (const tc of [2, 3, 4, 5, 6]) expect(at(tc)).toBeGreaterThan(0);
  }, 300_000);
});
