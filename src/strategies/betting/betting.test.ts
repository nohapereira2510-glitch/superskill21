import { describe, expect, it } from "vitest";
import { DEFAULT_RULES, type BetContext, type BetPolicy, type RoundResult, type RuleSet } from "@/engine/types";
import { BET_STRATEGIES, PLAY_STRATEGIES, getBetStrategy, getCountSystem, getPlayStrategy } from "../index";
import { createSpreadBet, spreadUnits, DEFAULT_SPREAD } from "./count-spread";
import { createMartingalePolicy } from "./martingale";

const RULES: RuleSet = { ...DEFAULT_RULES, tableMax: 100 };
const count = (tc = 0) => ({ system: "hi-lo" as const, runningCount: 0, rawTrueCount: tc, trueCount: tc, decksRemaining: 6 });
const ctx = (tc = 0, bankroll = 1e6): BetContext => ({ bankroll, rules: RULES, count: count(tc) });

function round(...nets: number[]): RoundResult {
  return {
    roundId: 1,
    initialBet: 1,
    totalWagered: 1,
    net: nets.reduce((a, b) => a + b, 0),
    hands: nets.map((net, handIndex) => ({ handIndex, outcome: net > 0 ? "win" : net < 0 ? "loss" : "push", wagered: 1, net, playerTotal: 20, bust: false })),
    insurance: null,
    dealerTotal: 20,
    dealerBust: false,
    dealerBlackjack: false,
  };
}

/** Play results "W"/"L"/"P" (each scaled by the bet), returning bets placed and the total net. */
function sequence(policy: BetPolicy, results: string): { bets: number[]; net: number } {
  const bets: number[] = [];
  let net = 0;
  for (const r of results) {
    const bet = policy.nextBet(ctx());
    bets.push(bet);
    const n = r === "W" ? bet : r === "L" ? -bet : 0;
    net += n;
    policy.record(round(n));
  }
  return { bets, net };
}

const create = (id: string) => getBetStrategy(id)!.create(RULES);

describe("betting-systems.md §3 worked sequences", () => {
  it("Martingale L,L,P,L,W", () => {
    expect(sequence(create("martingale"), "LLPLW")).toEqual({ bets: [1, 2, 4, 4, 8], net: 1 });
  });
  it("Martingale cap: 7 losses then the desired 128 > 100 resets to 1", () => {
    const p = createMartingalePolicy(RULES);
    expect(sequence(p, "LLLLLLLL")).toEqual({ bets: [1, 2, 4, 8, 16, 32, 64, 1], net: -128 });
    expect(p.capHits()).toBe(1);
  });
  it("Martingale clamp keeps doubling at the cap", () => {
    const p = createMartingalePolicy(RULES, "clamp");
    expect(sequence(p, "LLLLLLLLW").bets).toEqual([1, 2, 4, 8, 16, 32, 64, 100, 100]);
  });
  it("Martingale cap respects the bankroll (cap = min(tableMax, bankroll))", () => {
    const p = createMartingalePolicy(RULES);
    for (let i = 0; i < 3; i++) p.record(round(-1));
    expect(p.nextBet(ctx(0, 5))).toBe(1);
  });
  it("Paroli W,W,W,W,L and W,P,W,L", () => {
    expect(sequence(create("paroli"), "WWWWL")).toEqual({ bets: [1, 2, 4, 1, 2], net: 6 });
    expect(sequence(create("paroli"), "WPWL")).toEqual({ bets: [1, 2, 2, 4], net: -1 });
  });
  it("1-3-2-6 W x5 and W,L,W", () => {
    expect(sequence(create("1-3-2-6"), "WWWWW")).toEqual({ bets: [1, 3, 2, 6, 1], net: 13 });
    expect(sequence(create("1-3-2-6"), "WLW")).toEqual({ bets: [1, 3, 1], net: -1 });
  });
  it("D'Alembert L,L,W,P,W,W", () => {
    expect(sequence(create("dalembert"), "LLWPWW")).toEqual({ bets: [1, 2, 3, 2, 2, 1], net: 3 });
  });
  it("Flat always bets the unit", () => {
    expect(sequence(create("flat"), "LLWW").bets).toEqual([1, 1, 1, 1]);
  });
});

describe("splits, doubles and naturals", () => {
  it("Martingale split: loss then win -> 1; win then loss -> 2 (from L = 4)", () => {
    const a = createMartingalePolicy(RULES);
    a.record(round(-1));
    a.record(round(-2));
    expect(a.nextBet(ctx())).toBe(4);
    a.record(round(-4, 4));
    expect(a.nextBet(ctx())).toBe(1);
    const b = createMartingalePolicy(RULES);
    b.record(round(-1));
    b.record(round(-2));
    b.record(round(4, -4));
    expect(b.nextBet(ctx())).toBe(2);
  });
  it("Paroli: a doubled win is one win", () => {
    const p = create("paroli");
    p.record(round(2));
    expect(p.nextBet(ctx())).toBe(2);
  });
  it("1-3-2-6: a natural at step 1 is one win", () => {
    const p = create("1-3-2-6");
    p.record(round(1));
    p.record(round(4.5));
    expect(p.nextBet(ctx())).toBe(2);
  });
  it("surrender counts as a loss, insurance is ignored", () => {
    const p = create("dalembert");
    p.record({ ...round(-0.5), insurance: { stake: 0.5, taken: true, net: 1 } });
    expect(p.nextBet(ctx())).toBe(2);
  });
});

describe("Hi-Lo spread", () => {
  it("ramps 1/2/4/6/8 by TC", () => {
    const p = create("hilo-spread");
    expect([-3, 0, 1, 2, 3, 4, 5, 9].map((tc) => p.nextBet(ctx(tc)))).toEqual([1, 1, 1, 2, 4, 6, 8, 8]);
    expect(spreadUnits(DEFAULT_SPREAD, 2)).toBe(2);
    expect(createSpreadBet([{ minTC: -Infinity, units: 1 }, { minTC: 1, units: 12 }]).create(RULES).nextBet(ctx(1))).toBe(12);
  });
  it("scales by tableMin", () => {
    expect(getBetStrategy("hilo-spread")!.create({ ...RULES, tableMin: 5 }).nextBet(ctx(5))).toBe(40);
  });
});

describe("registries", () => {
  it("expose unique ids with labels and descriptions", () => {
    expect(PLAY_STRATEGIES.map((s) => s.id)).toEqual(["basic", "never-bust", "mimic-dealer", "hilo"]);
    expect(BET_STRATEGIES.map((s) => s.id)).toEqual(["flat", "hilo-spread", "martingale", "paroli", "1-3-2-6", "dalembert"]);
    for (const s of [...PLAY_STRATEGIES, ...BET_STRATEGIES]) {
      expect(s.label.length).toBeGreaterThan(0);
      expect(s.description.length).toBeGreaterThan(10);
    }
    expect(BET_STRATEGIES.filter((b) => b.changesEdge).map((b) => b.id)).toEqual(["hilo-spread"]);
    expect(getPlayStrategy("hilo")?.usesCount).toBe(true);
    expect(getPlayStrategy("nope")).toBeUndefined();
    expect(getCountSystem("hi-lo")?.id).toBe("hi-lo");
  });
});
