/**
 * Streaming statistics (metrics.md §1, §2.1, §4): Welford means and variances with
 * co-moments for the delta-method ratio SEs, Chan merging, and min/max curve downsampling.
 */
import type { BankrollPoint, Estimate } from "@/engine/types";

/** Welford accumulator over (x = net, w = total wagered, b = initial bet) per round. */
export class Accumulator {
  n = 0;
  meanX = 0;
  M2X = 0;
  meanW = 0;
  M2W = 0;
  meanB = 0;
  M2B = 0;
  CXW = 0;
  CXB = 0;
  sumX = 0;
  sumW = 0;
  sumB = 0;

  add(x: number, w: number, b: number): void {
    const n = ++this.n;
    const dX = x - this.meanX;
    this.meanX += dX / n;
    this.M2X += dX * (x - this.meanX);
    const dW = w - this.meanW;
    this.meanW += dW / n;
    this.M2W += dW * (w - this.meanW);
    this.CXW += dX * (w - this.meanW);
    const dB = b - this.meanB;
    this.meanB += dB / n;
    this.M2B += dB * (b - this.meanB);
    this.CXB += dX * (b - this.meanB);
    this.sumX += x;
    this.sumW += w;
    this.sumB += b;
  }

  /** Chan et al. parallel merge. Equals a single pass to ~1e-12 relative. */
  static merge(a: Accumulator, b: Accumulator): Accumulator {
    const out = new Accumulator();
    const n = a.n + b.n;
    out.n = n;
    if (n === 0) return out;
    const f = (a.n * b.n) / n;
    const dX = b.meanX - a.meanX;
    const dW = b.meanW - a.meanW;
    const dB = b.meanB - a.meanB;
    out.meanX = a.meanX + (dX * b.n) / n;
    out.meanW = a.meanW + (dW * b.n) / n;
    out.meanB = a.meanB + (dB * b.n) / n;
    out.M2X = a.M2X + b.M2X + dX * dX * f;
    out.M2W = a.M2W + b.M2W + dW * dW * f;
    out.M2B = a.M2B + b.M2B + dB * dB * f;
    out.CXW = a.CXW + b.CXW + dX * dW * f;
    out.CXB = a.CXB + b.CXB + dX * dB * f;
    out.sumX = a.sumX + b.sumX;
    out.sumW = a.sumW + b.sumW;
    out.sumB = a.sumB + b.sumB;
    return out;
  }

  /** Sample SD of x (NaN below 2 rounds). */
  sdX(): number {
    return this.n < 2 ? NaN : Math.sqrt(this.M2X / (this.n - 1));
  }
}

export function estimate(value: number, se: number): Estimate {
  return { value, se, ci95: [value - 1.96 * se, value + 1.96 * se] };
}

/** scale x mean x, SE = scale x sd / sqrt(n). */
export function meanEstimate(acc: Accumulator, scale = 1): Estimate {
  if (acc.n === 0) return estimate(NaN, NaN);
  return estimate(scale * acc.meanX, (scale * acc.sdX()) / Math.sqrt(acc.n));
}

/** R = sumX / sumB (or sumW), delta-method SE (metrics.md §2.1). */
export function ratioEstimate(acc: Accumulator, denom: "bet" | "wagered", scale = 1): Estimate {
  const sumD = denom === "bet" ? acc.sumB : acc.sumW;
  if (acc.n === 0 || sumD === 0) return estimate(NaN, NaN);
  const R = acc.sumX / sumD;
  if (acc.n < 2) return estimate(scale * R, NaN);
  const k = acc.n - 1;
  const varX = acc.M2X / k;
  const varD = (denom === "bet" ? acc.M2B : acc.M2W) / k;
  const cov = (denom === "bet" ? acc.CXB : acc.CXW) / k;
  const meanD = denom === "bet" ? acc.meanB : acc.meanW;
  const v = Math.max(0, varX - 2 * R * cov + R * R * varD);
  return estimate(scale * R, (scale * Math.sqrt(v / acc.n)) / meanD);
}

/**
 * Min/max downsampling of the bankroll curve to <= maxPoints points, always including
 * the start (round 0) and the last round, and the true min and max of every bucket.
 */
export class CurveSampler {
  private readonly bucketSize: number;
  private readonly points: BankrollPoint[] = [];
  private inBucket = 0;
  private minV = 0;
  private minR = 0;
  private maxV = 0;
  private maxR = 0;
  private lastRound = 0;
  private lastValue: number;

  constructor(totalRounds: number, maxPoints: number, start: number) {
    const buckets = Math.max(1, Math.floor((maxPoints - 2) / 2));
    this.bucketSize = Math.max(1, Math.ceil(totalRounds / buckets));
    this.points.push({ round: 0, bankroll: start });
    this.lastValue = start;
  }

  add(round: number, value: number): void {
    if (this.inBucket === 0 || value < this.minV) {
      this.minV = value;
      this.minR = round;
    }
    if (this.inBucket === 0 || value > this.maxV) {
      this.maxV = value;
      this.maxR = round;
    }
    this.lastRound = round;
    this.lastValue = value;
    if (++this.inBucket >= this.bucketSize) this.flush();
  }

  private flush(): void {
    if (this.inBucket === 0) return;
    if (this.minR === this.maxR) this.points.push({ round: this.minR, bankroll: this.minV });
    else if (this.minR < this.maxR) this.points.push({ round: this.minR, bankroll: this.minV }, { round: this.maxR, bankroll: this.maxV });
    else this.points.push({ round: this.maxR, bankroll: this.maxV }, { round: this.minR, bankroll: this.minV });
    this.inBucket = 0;
  }

  finish(): BankrollPoint[] {
    this.flush();
    const last = this.points[this.points.length - 1]!;
    if (last.round !== this.lastRound) this.points.push({ round: this.lastRound, bankroll: this.lastValue });
    return this.points;
  }
}
