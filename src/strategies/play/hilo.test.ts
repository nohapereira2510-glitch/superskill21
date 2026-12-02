import { describe, expect, it } from "vitest";
import { DEFAULT_RULES, type RuleSet } from "@/engine/types";
import { ACTION_BY_CODE, M_DOUBLE, M_HIT, M_SPLIT, M_STAND, M_SURRENDER } from "./actions";
import { createHiLoDecider, HILO_STRATEGY } from "./hilo";
import { DEVIATIONS } from "./deviations";
import { parseCards } from "@/engine/cards";

const S17 = DEFAULT_RULES;
const H17: RuleSet = { ...DEFAULT_RULES, dealerHitsSoft17: true };
const TWO = M_HIT | M_STAND | M_DOUBLE | M_SURRENDER;
const MANY = M_HIT | M_STAND;
const up = (u: string) => (u === "A" ? 1 : u === "T" ? 10 : Number(u));
const hard = (rules: RuleSet, total: number, dealer: string, tc: number, mask = TWO) =>
  ACTION_BY_CODE[createHiLoDecider(rules).decide(total, false, 0, up(dealer), mask, tc)];
const pair = (pts: number, dealer: string, tc: number) =>
  ACTION_BY_CODE[createHiLoDecider(S17).decide(pts === 1 ? 12 : pts * 2, pts === 1, pts, up(dealer), TWO | M_SPLIT, tc)];

describe("Hi-Lo deviations (counting.md §5)", () => {
  it("loads 18 + 4 deviations", () => {
    expect(DEVIATIONS).toHaveLength(22);
  });
  it("16 vs 10: surrender at any count when legal; otherwise I18-02 stands at TC >= 0", () => {
    for (const tc of [-5, 0, 5]) expect(hard(S17, 16, "T", tc)).toBe("surrender");
    expect(hard(S17, 16, "T", 0, MANY)).toBe("stand");
    expect(hard(S17, 16, "T", -1, MANY)).toBe("hit");
  });
  it("15 vs 10: F4-02 surrenders at TC >= 0, else hits; with 3+ cards I18-03 stands at TC >= 4", () => {
    expect(hard(S17, 15, "T", 0)).toBe("surrender");
    expect(hard(S17, 15, "T", -1)).toBe("hit");
    expect(hard(S17, 15, "T", 4, MANY)).toBe("stand");
    expect(hard(S17, 15, "T", 3, MANY)).toBe("hit");
  });
  it("16 vs 9: basic surrender; without surrender I18-13 stands at TC >= 5", () => {
    expect(hard(S17, 16, "9", -3)).toBe("surrender");
    expect(hard(S17, 16, "9", 5, MANY)).toBe("stand");
    expect(hard(S17, 16, "9", 4, MANY)).toBe("hit");
  });
  it("Fab 4: 14 vs 10 at +3, 15 vs 9 at +2, 15 vs A at +1", () => {
    expect(hard(S17, 14, "T", 3)).toBe("surrender");
    expect(hard(S17, 14, "T", 2)).toBe("hit");
    expect(hard(S17, 15, "9", 2)).toBe("surrender");
    expect(hard(S17, 15, "9", 1)).toBe("hit");
    expect(hard(S17, 15, "A", 1)).toBe("surrender");
    expect(hard(S17, 15, "A", 0)).toBe("hit");
  });
  it("11 vs A: S17 doubles at TC >= 1; H17 basic already doubles", () => {
    expect(hard(S17, 11, "A", 1)).toBe("double");
    expect(hard(S17, 11, "A", 0)).toBe("hit");
    expect(hard(H17, 11, "A", -3)).toBe("double");
  });
  it("positive-count stands and doubles", () => {
    expect(hard(S17, 12, "3", 2)).toBe("stand");
    expect(hard(S17, 12, "3", 1)).toBe("hit");
    expect(hard(S17, 12, "2", 3)).toBe("stand");
    expect(hard(S17, 10, "T", 4)).toBe("double");
    expect(hard(S17, 10, "T", 4, MANY)).toBe("hit");
    expect(hard(S17, 10, "A", 4)).toBe("double");
    expect(hard(S17, 9, "2", 1)).toBe("double");
    expect(hard(S17, 9, "7", 3)).toBe("double");
    expect(hard(S17, 9, "7", 2)).toBe("hit");
  });
  it("negative-count hits (stored as TC < index)", () => {
    expect(hard(S17, 13, "2", -1)).toBe("stand");
    expect(hard(S17, 13, "2", -2)).toBe("hit");
    expect(hard(S17, 12, "4", 0)).toBe("stand");
    expect(hard(S17, 12, "4", -1)).toBe("hit");
    expect(hard(S17, 12, "5", -2)).toBe("stand");
    expect(hard(S17, 12, "5", -3)).toBe("hit");
    expect(hard(S17, 12, "6", -2)).toBe("hit");
    expect(hard(S17, 13, "3", -3)).toBe("hit");
  });
  it("EC-33: 10,10 splits vs 6 at +4 and vs 5 at +5", () => {
    expect(pair(10, "6", 4)).toBe("split");
    expect(pair(10, "6", 3)).toBe("stand");
    expect(pair(10, "5", 5)).toBe("split");
    expect(pair(10, "5", 4)).toBe("stand");
  });
  it("an unsplit 5,5 is hard 10 for the deviations", () => {
    expect(pair(5, "T", 4)).toBe("double");
    expect(pair(5, "T", 3)).toBe("hit");
  });
  it("soft hands ignore hard deviations", () => {
    expect(ACTION_BY_CODE[createHiLoDecider(S17).decide(16, true, 0, 10, TWO, 5)]).toBe("hit");
  });
  it("EC-46: insurance iff TC >= +3", () => {
    const hand = { cards: parseCards("T 9"), bet: 1, doubled: false, fromSplit: false, splitAces: false, surrendered: false, done: false };
    const count = (tc: number) => ({ system: "hi-lo" as const, runningCount: 0, rawTrueCount: tc, trueCount: tc, decksRemaining: 3 });
    expect(HILO_STRATEGY.takeInsurance({ hand, rules: S17, count: count(3) })).toBe(true);
    expect(HILO_STRATEGY.takeInsurance({ hand, rules: S17, count: count(2) })).toBe(false);
  });
  it("EC-39: 3-card 16 vs 10 stands at TC >= 0 via the Strategy API", () => {
    const hand = { cards: parseCards("T 2 4"), bet: 1, doubled: false, fromSplit: false, splitAces: false, surrendered: false, done: false };
    const count = { system: "hi-lo" as const, runningCount: 0, rawTrueCount: 0, trueCount: 0, decksRemaining: 3 };
    const d = { hand, handIndex: 0, handCount: 1, dealerUp: parseCards("K")[0]!, legal: ["hit", "stand"] as const, rules: S17, count };
    expect(HILO_STRATEGY.decide(d)).toBe("stand");
    expect(HILO_STRATEGY.decide({ ...d, count: { ...count, trueCount: -1 } })).toBe("hit");
  });
});
