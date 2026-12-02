/**
 * Results wording (docs/specs/math/presentation-guide.md §2–§4). Pure display helpers:
 * every number comes from SimResult; this only picks the honest sentence for it.
 */
import { DEFAULT_RULES, type Estimate, type SimResult } from "@/engine/types";
import { getBetStrategy, getPlayStrategy } from "@/strategies";
import { formatHands, formatNumber, formatSigned } from "./format";
import { sameRules } from "./rules";

export function strategyLabel(r: SimResult): string {
  return getPlayStrategy(r.config.strategyId)?.label ?? r.config.strategyId;
}
export function betLabel(r: SimResult): string {
  return getBetStrategy(r.config.betStrategyId)?.label ?? r.config.betStrategyId;
}
export function runLabel(r: SimResult): string {
  return `${strategyLabel(r)} · ${betLabel(r)}`;
}
export function isFlat(r: SimResult): boolean {
  return r.config.betStrategyId === "flat";
}
export function usesCount(r: SimResult): boolean {
  return Boolean(getPlayStrategy(r.config.strategyId)?.usesCount || getBetStrategy(r.config.betStrategyId)?.usesCount);
}

/** Decimals for EV per 100 (§2: 1 decimal when the SE is ≥ 1 unit per 100). */
export function ev100Decimals(e: Estimate): number {
  return e.se >= 1 ? 1 : 2;
}
export function half(e: Estimate): number {
  return 1.96 * e.se;
}

function friendlyCeil(n: number): string {
  if (!Number.isFinite(n)) return "millions of";
  const mag = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1);
  return formatHands(Math.ceil(n / mag) * mag);
}

export type Verdict = "loses" | "gains" | "unclear";

export function verdict(e: Estimate): Verdict {
  if (e.ci95[1] < 0) return "loses";
  if (e.ci95[0] > 0) return "gains";
  return "unclear";
}

/** results.summary: the lead sentence. Neutral verbs either way. */
export function headline(r: SimResult): string {
  const e = r.evPer100;
  const d = ev100Decimals(e);
  const verb = e.value < 0 ? "lost" : e.value > 0 ? "gained" : "broke even at";
  return `Over ${formatHands(r.rounds)} hands, ${strategyLabel(r)} with ${betLabel(r)} ${verb} ${formatNumber(Math.abs(e.value), d)} units per 100 hands (± ${formatNumber(half(e), d)}).`;
}

/** §3 significance-aware takeaway. */
export function significance(r: SimResult): string {
  const e = r.evPer100;
  const d = ev100Decimals(e);
  const v = verdict(e);
  switch (v) {
    case "loses":
      return `Loses about ${formatNumber(Math.abs(e.value), d)} units per 100 hands (±${formatNumber(half(e), d)}). Negative means you lose on average.`;
    case "gains":
      return `Gains about ${formatNumber(e.value, d)} units per 100 hands (±${formatNumber(half(e), d)}).`;
    case "unclear": {
      const perHand = Math.abs(r.evPerHand.value);
      const needed = Math.abs(e.value) < 0.05 || perHand === 0 ? "millions of" : friendlyCeil((1.96 * r.sdPerHand / perHand) ** 2);
      return `Not enough hands to tell whether this wins or loses: somewhere between ${formatSigned(e.ci95[0], d)} and ${formatSigned(e.ci95[1], d)} units per 100 hands. About ${needed} hands are needed to tell.`;
    }
    default: {
      const never: never = v;
      return never;
    }
  }
}

/** Too-good-to-be-true check (§3): no counting, yet the CI is entirely above 0. */
export function tooGood(r: SimResult): boolean {
  return !usesCount(r) && r.evPer100.ci95[0] > 0;
}

/** Luck note (microcopy results.note.luck). */
export function showLuck(r: SimResult): boolean {
  return r.netUnits > 0 && r.evPer100.ci95[0] <= 0;
}

export interface BettingTakeaway {
  title: string;
  body: string[];
}

/** §4 betting-system message. Always shown for non-flat systems, whatever the run's luck. */
export function bettingTakeaway(r: SimResult, flatPeer: SimResult | null): BettingTakeaway | null {
  if (isFlat(r)) return null;
  const e = r.evPerUnitBet;
  const pct = (x: number) => formatSigned(x * 100, 2);
  const body: string[] = [];
  let first = `Per unit bet you ${e.value < 0 ? "lost" : "gained"} ${formatNumber(Math.abs(e.value * 100), 2)}% (±${formatNumber(half(e) * 100, 2)})`;
  if (flatPeer) {
    const f = flatPeer.evPerUnitBet;
    const diffSe = Math.sqrt(e.se ** 2 + f.se ** 2);
    const diff = e.value - f.value;
    const detectable = Math.abs(diff) > 1.96 * diffSe;
    first += `, versus ${pct(f.value)}% (±${formatNumber(half(f) * 100, 2)}) with flat betting.${detectable ? "" : " No detectable difference."}`;
  } else {
    first += ". Run the same setup with flat betting to compare.";
  }
  body.push(first);
  body.push(`Because you bet more, you lost more in total, and your worst losing stretch was ${formatNumber(r.bankroll.maxDrawdown, 1)} units.`);
  if (r.netUnits > 0) body.push("Finishing ahead in one run is luck. Over many runs, the per-unit-bet loss is the same.");
  if (r.config.betStrategyId === "martingale") {
    body.push(`Martingale usually wins small amounts and occasionally loses a lot. The biggest bet this run reached ${formatNumber(r.bankroll.maxBet, 0)} units.`);
  }
  const usesEdge = getBetStrategy(r.config.betStrategyId)?.changesEdge ?? false;
  return {
    title: usesEdge ? `${betLabel(r)} changes your bet with the count.` : `${betLabel(r)} changed how much you bet, not your edge.`,
    body,
  };
}

/** Basic strategy template (§4); the published edge is quoted only for the default rules. */
export function strategyTemplate(r: SimResult): string | null {
  if (r.config.strategyId !== "basic" || !isFlat(r)) return null;
  const e = r.evPer100;
  const d = ev100Decimals(e);
  const ci = `(95% CI ${formatSigned(e.ci95[0], d)} to ${formatSigned(e.ci95[1], d)})`;
  // "loses"/"gains" only when the whole CI is on one side of 0 (bug 0002); otherwise describe the sample.
  const v = verdict(e);
  const base =
    v === "unclear"
      ? `This run of perfect basic strategy came out at ${formatSigned(e.value, d)} units per 100 hands ${ci}, which is within noise of break-even.`
      : `Perfect basic strategy ${v} about ${formatNumber(Math.abs(e.value), d)} units per 100 hands ${ci}.`;
  return sameRules(r.config.rules, DEFAULT_RULES) ? `${base} The published house edge for these rules is about 0.35%.` : base;
}

export function riskLine(r: SimResult): string {
  return r.evPer100.value <= 0 ? "With a negative edge, any bankroll eventually runs out." : "A positive edge still swings: short runs can lose a lot.";
}
