/**
 * runSimulation: the plain async simulator core (architecture.md §6, metrics.md).
 * Runs in the worker and in Vitest alike. Seeded (mulberry32(config.seed) drives the
 * LocalShoe-identical IdShoe), streaming (no per-round storage), chunked with a yield
 * between chunks so an AbortSignal can cancel it.
 *
 * Bankroll is virtual credit (metrics.md §4): bets are clamped to table limits only, the
 * run never stops at ruin, and ruinRound records where a real bankroll would have ended.
 */
import { clampBet } from "@/engine/bet";
import { mulberry32 } from "@/engine/rng";
import {
  ENGINE_VERSION,
  type BankrollStats,
  type BetContext,
  type RoundResult,
  type RunSimulationFn,
  type SimConfig,
  type SimProgress,
  type SimResult,
  type TrueCountBucket,
} from "@/engine/types";
import { getBetStrategy, getCountSystem, getPlayStrategy } from "@/strategies/index";
import { FastTable, type MutableCountState } from "./fast-table";
import { Accumulator, CurveSampler, meanEstimate, ratioEstimate } from "./stats";

export const DEFAULT_CHUNK_SIZE = 50_000;
export const DEFAULT_SERIES_POINTS = 1000;
/** EV-by-TC buckets: floor(raw TC at bet time), clamped to [-5, +6]. */
export const TC_BUCKET_MIN = -5;
export const TC_BUCKET_MAX = 6;
const MAX_ROUNDS = 100_000_000;

/** Returns an error message for an invalid config, or null. */
export function validateSimConfig(config: SimConfig): string | null {
  const r = config.rules;
  if (!Number.isInteger(config.rounds) || config.rounds < 1 || config.rounds > MAX_ROUNDS) return `rounds must be an integer from 1 to ${MAX_ROUNDS}`;
  if (!Number.isFinite(config.seed)) return "seed must be a finite number";
  if (!Number.isFinite(config.startingBankroll)) return "startingBankroll must be a finite number";
  if (config.seriesPoints !== undefined && (!Number.isInteger(config.seriesPoints) || config.seriesPoints < 4)) return "seriesPoints must be an integer >= 4";
  if (!getPlayStrategy(config.strategyId)) return `Unknown strategy "${config.strategyId}"`;
  if (!getBetStrategy(config.betStrategyId)) return `Unknown bet strategy "${config.betStrategyId}"`;
  if (!getCountSystem(config.countSystem)) return `Unknown count system "${config.countSystem}"`;
  if (!r || !Number.isInteger(r.decks) || r.decks < 1 || r.decks > 20) return "rules.decks must be an integer from 1 to 20";
  if (!(r.penetration > 0 && r.penetration < 1)) return "rules.penetration must be between 0 and 1";
  if (!Number.isInteger(r.maxSplitHands) || r.maxSplitHands < 1 || r.maxSplitHands > 8) return "rules.maxSplitHands must be an integer from 1 to 8";
  if (!(r.blackjackPays > 0)) return "rules.blackjackPays must be positive";
  if (!(r.tableMin > 0) || !(r.tableMax >= r.tableMin) || !Number.isFinite(r.tableMax)) return "rules.tableMin/tableMax are invalid";
  if (!["any2", "9-11", "10-11"].includes(r.doubleOn)) return "rules.doubleOn is invalid";
  if (r.surrender !== "none" && r.surrender !== "late") return "rules.surrender is invalid";
  const o = config.countOptions;
  if (!o || (o.tcRounding !== "trunc" && o.tcRounding !== "floor") || (o.decksEstimate !== "exact" && o.decksEstimate !== "halfDeck")) {
    return "countOptions are invalid";
  }
  return null;
}

/** Policies like Martingale expose capHits(); read it without widening the BetPolicy contract. */
function hasCapHits(p: object): p is { capHits(): number } {
  return typeof (p as { capHits?: unknown }).capHits === "function";
}

const nextTick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

export const runSimulation: RunSimulationFn = async (config, options = {}) => {
  const invalid = validateSimConfig(config);
  if (invalid) throw new Error(`Invalid SimConfig: ${invalid}`);
  const rules = config.rules;
  const play = getPlayStrategy(config.strategyId)!;
  const betStrategy = getBetStrategy(config.betStrategyId)!;
  const system = getCountSystem(config.countSystem)!;
  const chunkSize = Math.max(1, Math.floor(options.chunkSize ?? DEFAULT_CHUNK_SIZE));
  const signal = options.signal;
  const started = performance.now();

  const table = new FastTable(rules, mulberry32(config.seed), play.compile(rules), play.usesCount, system, config.countOptions);
  const policy = betStrategy.create(rules);
  const counting = play.usesCount || betStrategy.usesCount;
  const count: MutableCountState = { system: system.id, runningCount: 0, rawTrueCount: 0, trueCount: 0, decksRemaining: rules.decks };
  const ctx = { bankroll: config.startingBankroll, rules, count } as { bankroll: number; readonly rules: typeof rules; readonly count: MutableCountState };
  const betCtx = ctx as BetContext;
  const roundResult = table.result as unknown as RoundResult;

  const acc = new Accumulator();
  const buckets = Array.from({ length: TC_BUCKET_MAX - TC_BUCKET_MIN + 1 }, () => new Accumulator());
  const curve = new CurveSampler(config.rounds, config.seriesPoints ?? DEFAULT_SERIES_POINTS, config.startingBankroll);

  let handsPlayed = 0;
  let hWin = 0;
  let hLoss = 0;
  let hPush = 0;
  let hSurr = 0;
  let hBust = 0;
  let hDouble = 0;
  let rBj = 0;
  let rDealerBj = 0;
  let rDealerPlayed = 0;
  let rDealerBust = 0;
  let rWin = 0;
  let rLoss = 0;
  let rPush = 0;
  let rSplit = 0;
  let rIns = 0;
  let rInsWon = 0;

  let bankroll = config.startingBankroll;
  let peak = bankroll;
  let peakRound = 0;
  let minBankroll = bankroll;
  let maxDd = 0;
  let ddStart = 0;
  let ddEnd = 0;
  let maxBet = 0;
  let ruinRound: number | null = null;

  let done = 0;
  let cancelled = signal?.aborted ?? false;

  const progress = (): SimProgress => {
    const ev = meanEstimate(acc, 100);
    return { roundsDone: done, roundsTotal: config.rounds, evPer100SoFar: ev.value, seEvPer100SoFar: ev.se };
  };

  while (!cancelled && done < config.rounds) {
    const end = Math.min(config.rounds, done + chunkSize);
    for (; done < end; ) {
      if (table.shoe.needsShuffle()) table.shuffleBetweenRounds();
      ctx.bankroll = bankroll;
      if (counting) table.fillCountState(count);
      const bet = clampBet(policy.nextBet(betCtx), rules, Infinity);
      if (ruinRound === null && bankroll < bet) ruinRound = done;
      const bucket = counting ? Math.min(TC_BUCKET_MAX, Math.max(TC_BUCKET_MIN, Math.floor(table.exactRawTrueCount()))) : 0;
      if (bet > maxBet) maxBet = bet;

      table.playRound(bet, done + 1);
      done++;
      const res = table.result;
      const x = res.net;
      const w = res.totalWagered;
      acc.add(x, w, bet);
      if (counting) buckets[bucket - TC_BUCKET_MIN]!.add(x, w, bet);

      const nh = table.nh;
      handsPlayed += nh;
      for (let i = 0; i < nh; i++) {
        const s = res.hands[i]!;
        switch (s.outcome) {
          case "win":
          case "blackjack":
            hWin++;
            break;
          case "loss":
            hLoss++;
            break;
          case "push":
            hPush++;
            break;
          case "surrender":
            hSurr++;
            break;
        }
        if (s.bust) hBust++;
        if (table.hDoubled[i] === 1) hDouble++;
      }
      if (table.playerBlackjack) rBj++;
      if (table.dealerBlackjack) rDealerBj++;
      if (table.dealerPlayed) {
        rDealerPlayed++;
        if (res.dealerBust) rDealerBust++;
      }
      if (x > 0) rWin++;
      else if (x < 0) rLoss++;
      else rPush++;
      if (table.didSplit) rSplit++;
      if (table.insuranceTaken) {
        rIns++;
        if (res.dealerBlackjack) rInsWon++;
      }

      bankroll += x;
      if (bankroll > peak) {
        peak = bankroll;
        peakRound = done;
      } else if (peak - bankroll > maxDd) {
        maxDd = peak - bankroll;
        ddStart = peakRound;
        ddEnd = done;
      }
      if (bankroll < minBankroll) minBankroll = bankroll;
      curve.add(done, bankroll);

      policy.record(roundResult);
    }
    options.onProgress?.(progress());
    if (done < config.rounds) {
      await nextTick();
      if (signal?.aborted) cancelled = true;
    }
  }

  const durationMs = performance.now() - started;
  const n = acc.n;
  const H = handsPlayed;
  const frac = (k: number, d: number): number => (d > 0 ? k / d : 0);
  const sd = acc.sdX();

  const evByTrueCount: TrueCountBucket[] = [];
  if (counting) {
    buckets.forEach((b, i) => {
      if (b.n === 0) return;
      evByTrueCount.push({
        trueCount: i + TC_BUCKET_MIN,
        rounds: b.n,
        freq: b.n / n,
        evPerUnitBet: ratioEstimate(b, "bet"),
        evPer100: meanEstimate(b, 100),
      });
    });
  }

  const bankrollStats: BankrollStats = {
    start: config.startingBankroll,
    final: bankroll,
    min: minBankroll,
    maxDrawdown: maxDd,
    maxDrawdownStart: ddStart,
    maxDrawdownEnd: ddEnd,
    maxBet,
    ruinRound,
    curve: curve.finish(),
  };

  const capHits = hasCapHits(policy) ? policy.capHits() : undefined;
  const result: SimResult = {
    config,
    engineVersion: ENGINE_VERSION,
    stopReason: cancelled ? "cancelled" : "completed",
    rounds: n,
    handsPlayed: H,
    durationMs,
    handsPerSecond: durationMs > 0 ? n / (durationMs / 1000) : 0,
    netUnits: acc.sumX,
    totalInitialBet: acc.sumB,
    totalWagered: acc.sumW,
    evPerHand: meanEstimate(acc),
    evPer100: meanEstimate(acc, 100),
    evPerUnitBet: ratioEstimate(acc, "bet"),
    evPerUnitWagered: ratioEstimate(acc, "wagered"),
    sdPerHand: sd,
    handRates: {
      handsPlayed: H,
      win: frac(hWin, H),
      loss: frac(hLoss, H),
      push: frac(hPush, H),
      surrender: frac(hSurr, H),
      playerBust: frac(hBust, H),
      double: frac(hDouble, H),
    },
    roundRates: {
      rounds: n,
      blackjack: frac(rBj, n),
      dealerBlackjack: frac(rDealerBj, n),
      dealerPlayed: frac(rDealerPlayed, n),
      dealerBust: frac(rDealerBust, rDealerPlayed),
      win: frac(rWin, n),
      loss: frac(rLoss, n),
      push: frac(rPush, n),
      split: frac(rSplit, n),
      insuranceTaken: frac(rIns, n),
      insuranceWon: frac(rInsWon, n),
    },
    bankroll: bankrollStats,
    evByTrueCount,
    ...(capHits !== undefined ? { capHits } : {}),
  };
  return result;
};

