import { describe, expect, it } from "vitest";
import { mulberry32 } from "@/engine/rng";
import { Accumulator, CurveSampler, meanEstimate, ratioEstimate } from "./stats";

function data(n: number, seed: number): [number, number, number][] {
  const r = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const b = 1 + Math.floor(r() * 8);
    const x = (r() < 0.48 ? 1 : -1) * b * (r() < 0.1 ? 2 : 1);
    return [x, b * (1 + r() * 0.3), b];
  });
}

describe("Accumulator", () => {
  it("matches a two-pass computation", () => {
    const d = data(20_000, 1);
    const acc = new Accumulator();
    for (const [x, w, b] of d) acc.add(x, w, b);
    const n = d.length;
    const mx = d.reduce((s, v) => s + v[0], 0) / n;
    const mb = d.reduce((s, v) => s + v[2], 0) / n;
    const varX = d.reduce((s, v) => s + (v[0] - mx) ** 2, 0) / (n - 1);
    const cov = d.reduce((s, v) => s + (v[0] - mx) * (v[2] - mb), 0) / (n - 1);
    expect(acc.meanX).toBeCloseTo(mx, 12);
    expect(acc.sdX() ** 2).toBeCloseTo(varX, 9);
    expect(acc.CXB / (n - 1)).toBeCloseTo(cov, 9);
  });

  it("merged accumulators equal a single pass to 1e-9 relative (Chan)", () => {
    const d = data(30_000, 2);
    const all = new Accumulator();
    const a = new Accumulator();
    const b = new Accumulator();
    d.forEach(([x, w, bb], i) => {
      all.add(x, w, bb);
      (i < 12_345 ? a : b).add(x, w, bb);
    });
    const m = Accumulator.merge(a, b);
    for (const k of ["n", "meanX", "M2X", "meanW", "M2W", "meanB", "M2B", "CXW", "CXB", "sumX", "sumW", "sumB"] as const) {
      const ref = all[k];
      expect(Math.abs(m[k] - ref)).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(ref)));
    }
  });

  it("ratio SE reduces to sd/sqrt(n) for flat bets", () => {
    const acc = new Accumulator();
    const r = mulberry32(3);
    for (let i = 0; i < 1000; i++) acc.add(r() < 0.5 ? 1 : -1, 1, 1);
    const ratio = ratioEstimate(acc, "bet");
    const mean = meanEstimate(acc);
    expect(ratio.value).toBeCloseTo(mean.value, 12);
    expect(ratio.se).toBeCloseTo(mean.se, 12);
    expect(ratio.ci95[1] - ratio.ci95[0]).toBeCloseTo(2 * 1.96 * ratio.se, 12);
  });

  it("empty accumulators give NaN estimates", () => {
    expect(Number.isNaN(meanEstimate(new Accumulator()).value)).toBe(true);
  });
});

describe("CurveSampler", () => {
  it("keeps <= maxPoints, the first and last points and each bucket's true min and max", () => {
    const r = mulberry32(4);
    const N = 100_000;
    const s = new CurveSampler(N, 1000, 1000);
    let c = 1000;
    let min = c;
    let max = c;
    for (let i = 1; i <= N; i++) {
      c += r() < 0.5 ? 1 : -1;
      min = Math.min(min, c);
      max = Math.max(max, c);
      s.add(i, c);
    }
    const pts = s.finish();
    expect(pts.length).toBeLessThanOrEqual(1000);
    expect(pts[0]).toEqual({ round: 0, bankroll: 1000 });
    expect(pts[pts.length - 1]).toEqual({ round: N, bankroll: c });
    expect(Math.min(...pts.map((p) => p.bankroll))).toBe(Math.min(min, 1000));
    expect(Math.max(...pts.map((p) => p.bankroll))).toBe(Math.max(max, 1000));
    for (let i = 1; i < pts.length; i++) expect(pts[i]!.round).toBeGreaterThan(pts[i - 1]!.round);
  });
  it("short runs keep every point", () => {
    const s = new CurveSampler(5, 1000, 0);
    for (let i = 1; i <= 5; i++) s.add(i, i);
    expect(s.finish().map((p) => p.round)).toEqual([0, 1, 2, 3, 4, 5]);
  });
});
