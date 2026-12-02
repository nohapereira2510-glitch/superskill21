/**
 * The fast path must agree with the reference engine (`step`) round by round: same seed,
 * same strategy, same bets -> identical net and wagered every round.
 */
import { describe, expect, it } from "vitest";
import { clampBet } from "@/engine/bet";
import { createGame } from "@/engine/game";
import { mulberry32 } from "@/engine/rng";
import { createLocalShoe } from "@/engine/shoe/local-shoe";
import { DEFAULT_COUNT_OPTIONS, DEFAULT_RULES, type CountOptions, type RuleSet } from "@/engine/types";
import { createCounter } from "@/strategies/counting/counter";
import { HI_LO } from "@/strategies/counting/hi-lo";
import { getBetStrategy, getPlayStrategy } from "@/strategies/index";
import { FastTable, type MutableCountState } from "./fast-table";
import { runSimulation } from "./run-simulation";

interface Trace {
  nets: number[];
  wagered: number[];
  hands: number;
  midRoundShuffles: number;
}

function viaStep(rules: RuleSet, seed: number, rounds: number, playId: string, betId: string, opts: CountOptions): Trace {
  const play = getPlayStrategy(playId)!;
  const policy = getBetStrategy(betId)!.create(rules);
  const shoe = createLocalShoe(rules, mulberry32(seed));
  const game = createGame({ rules, shoe, bankroll: Infinity });
  const counter = createCounter(HI_LO, rules, opts);
  const fresh = createCounter(HI_LO, rules, opts).state();
  const t: Trace = { nets: [], wagered: [], hands: 0, midRoundShuffles: 0 };
  game.subscribe((s, ev) =>
    ev.forEach((e) => {
      counter.observe(e, s.shoe.remaining);
      if (e.type === "shuffle" && e.midRound) t.midRoundShuffles++;
    }),
  );
  let bankroll = 1000;
  for (let i = 0; i < rounds; i++) {
    const count = shoe.needsShuffle() ? fresh : counter.state();
    const bet = clampBet(policy.nextBet({ bankroll, rules, count }), rules, Infinity);
    let r = game.dispatch({ type: "deal", bet });
    for (;;) {
      if (!r.ok) throw new Error(r.error.message);
      const s = r.state;
      if (s.phase === "roundOver") break;
      if (s.phase === "insurance") {
        r = game.dispatch({ type: "insurance", take: play.takeInsurance({ hand: s.hands[0]!, rules, count: counter.state() }) });
      } else {
        const action = play.decide({
          hand: s.hands[s.activeHandIndex]!,
          handIndex: s.activeHandIndex,
          handCount: s.hands.length,
          dealerUp: s.dealer.cards[0]!,
          legal: s.legalActions,
          rules,
          count: counter.state(),
        });
        r = game.dispatch({ type: "act", action });
      }
    }
    const res = game.getState().lastRound!;
    t.nets.push(res.net);
    t.wagered.push(res.totalWagered);
    t.hands += res.hands.length;
    bankroll += res.net;
    policy.record(res);
  }
  return t;
}

function viaFast(rules: RuleSet, seed: number, rounds: number, playId: string, betId: string, opts: CountOptions): Trace {
  const play = getPlayStrategy(playId)!;
  const policy = getBetStrategy(betId)!.create(rules);
  const table = new FastTable(rules, mulberry32(seed), play.compile(rules), play.usesCount, HI_LO, opts);
  const count: MutableCountState = { system: "hi-lo", runningCount: 0, rawTrueCount: 0, trueCount: 0, decksRemaining: 6 };
  const t: Trace = { nets: [], wagered: [], hands: 0, midRoundShuffles: 0 };
  let bankroll = 1000;
  for (let i = 0; i < rounds; i++) {
    if (table.shoe.needsShuffle()) table.shuffleBetweenRounds();
    table.fillCountState(count);
    const bet = clampBet(policy.nextBet({ bankroll, rules, count }), rules, Infinity);
    table.playRound(bet, i + 1);
    t.nets.push(table.result.net);
    t.wagered.push(table.result.totalWagered);
    t.hands += table.nh;
    bankroll += table.result.net;
    policy.record(table.result);
  }
  return t;
}

const CASES: [string, Partial<RuleSet>, string, string, CountOptions][] = [
  ["default, basic, flat", {}, "basic", "flat", DEFAULT_COUNT_OPTIONS],
  ["default, hilo, spread", {}, "hilo", "hilo-spread", DEFAULT_COUNT_OPTIONS],
  ["H17, hilo, martingale, floor + half deck", { dealerHitsSoft17: true }, "hilo", "martingale", { tcRounding: "floor", decksEstimate: "halfDeck" }],
  ["no surrender, no DAS, 6:5, paroli", { surrender: "none", doubleAfterSplit: false, blackjackPays: 1.2 }, "basic", "paroli", DEFAULT_COUNT_OPTIONS],
  [
    "1 deck, 90% pen, RSA, hit split aces (mid-round shuffles)",
    { decks: 1, penetration: 0.9, resplitAces: true, hitSplitAces: true },
    "hilo",
    "hilo-spread",
    DEFAULT_COUNT_OPTIONS,
  ],
  ["2 decks, 10-11 only, split to 2, no insurance, 1-3-2-6", { decks: 2, doubleOn: "10-11", maxSplitHands: 2, insurance: false }, "basic", "1-3-2-6", DEFAULT_COUNT_OPTIONS],
  ["no peek, 9-11, dalembert", { dealerPeeks: false, doubleOn: "9-11" }, "hilo", "dalembert", DEFAULT_COUNT_OPTIONS],
  ["never bust", {}, "never-bust", "flat", DEFAULT_COUNT_OPTIONS],
  ["mimic the dealer, H17", { dealerHitsSoft17: true }, "mimic-dealer", "flat", DEFAULT_COUNT_OPTIONS],
];

describe("fast path == step engine, round by round", () => {
  it.each(CASES)("%s", (_name, partial, playId, betId, opts) => {
    const rules = { ...DEFAULT_RULES, ...partial };
    const N = 15_000;
    const a = viaStep(rules, 123, N, playId, betId, opts);
    const b = viaFast(rules, 123, N, playId, betId, opts);
    expect(b.hands).toBe(a.hands);
    for (let i = 0; i < N; i++) {
      if (a.nets[i] !== b.nets[i] || a.wagered[i] !== b.wagered[i]) {
        throw new Error(`Round ${i + 1}: step net ${a.nets[i]} wagered ${a.wagered[i]}, fast net ${b.nets[i]} wagered ${b.wagered[i]}`);
      }
    }
    if (partial.decks === 1) expect(a.midRoundShuffles).toBeGreaterThan(0);
  });

  it("runSimulation reproduces the step engine's totals", async () => {
    const rules = DEFAULT_RULES;
    const a = viaStep(rules, 77, 20_000, "hilo", "hilo-spread", DEFAULT_COUNT_OPTIONS);
    const r = await runSimulation({
      seed: 77,
      rounds: 20_000,
      rules,
      strategyId: "hilo",
      betStrategyId: "hilo-spread",
      countSystem: "hi-lo",
      countOptions: DEFAULT_COUNT_OPTIONS,
      startingBankroll: 1000,
    });
    expect(r.netUnits).toBe(a.nets.reduce((s, x) => s + x, 0));
    expect(r.totalWagered).toBe(a.wagered.reduce((s, x) => s + x, 0));
    expect(r.handsPlayed).toBe(a.hands);
  });
});
