import { describe, expect, it } from "vitest";
import { act, deal, scripted } from "@/engine/test-helpers";
import { DEFAULT_RULES, type RuleSet } from "@/engine/types";
import { ACTION_BY_CODE, M_DOUBLE, M_HIT, M_SPLIT, M_STAND, M_SURRENDER } from "./actions";
import { BASIC_STRATEGY, createBasicDecider } from "./basic";
import { compileTables, parseStrategyTable, TEXT_BY_CODE } from "./basic-tables";
import s17Json from "../data/6d-s17-das-ls.json";
import { NEVER_BUST_STRATEGY } from "./never-bust";
import { MIMIC_DEALER_STRATEGY } from "./mimic-dealer";
import { createCounter } from "../counting/counter";
import { HI_LO } from "../counting/hi-lo";

const S17 = DEFAULT_RULES;
const H17: RuleSet = { ...DEFAULT_RULES, dealerHitsSoft17: true };
const ALL = M_HIT | M_STAND | M_DOUBLE | M_SPLIT | M_SURRENDER;
const NOPAIR = M_HIT | M_STAND | M_DOUBLE | M_SURRENDER;
const up = (u: string) => (u === "A" ? 1 : u === "T" ? 10 : Number(u));

/** hand: "h16" hard, "s18" soft, "p8" pair of 8s ("pA", "pT"). */
function play(rules: RuleSet, hand: string, dealer: string, mask?: number): string {
  const d = createBasicDecider(rules);
  const kind = hand[0];
  const v = hand.slice(1);
  if (kind === "p") {
    const pts = v === "A" ? 1 : v === "T" ? 10 : Number(v);
    const total = pts === 1 ? 12 : pts * 2;
    return ACTION_BY_CODE[d.decide(total, pts === 1, pts, up(dealer), mask ?? ALL, 0)]!;
  }
  return ACTION_BY_CODE[d.decide(Number(v), kind === "s", 0, up(dealer), mask ?? NOPAIR, 0)]!;
}

describe("basic strategy spot checks (6D S17 DAS LS)", () => {
  const cases: [string, string, string][] = [
    ["h8", "6", "hit"],
    ["h9", "2", "hit"],
    ["h9", "3", "double"],
    ["h9", "7", "hit"],
    ["h10", "9", "double"],
    ["h10", "T", "hit"],
    ["h11", "T", "double"],
    ["h11", "A", "hit"],
    ["h12", "2", "hit"],
    ["h12", "4", "stand"],
    ["h12", "7", "hit"],
    ["h13", "2", "stand"],
    ["h13", "7", "hit"],
    ["h15", "T", "surrender"],
    ["h15", "A", "hit"],
    ["h16", "7", "hit"],
    ["h16", "9", "surrender"],
    ["h16", "T", "surrender"],
    ["h16", "A", "surrender"],
    ["h17", "A", "stand"],
    ["s13", "4", "hit"],
    ["s13", "5", "double"],
    ["s15", "4", "double"],
    ["s17", "2", "hit"],
    ["s17", "3", "double"],
    ["s18", "2", "stand"],
    ["s18", "3", "double"],
    ["s18", "7", "stand"],
    ["s18", "9", "hit"],
    ["s19", "6", "stand"],
    ["s21", "6", "stand"],
    ["p2", "7", "split"],
    ["p2", "8", "hit"],
    ["p4", "4", "hit"],
    ["p4", "5", "split"],
    ["p5", "9", "double"],
    ["p6", "2", "split"],
    ["p6", "7", "hit"],
    ["p7", "7", "split"],
    ["p7", "8", "hit"],
    ["p8", "A", "split"],
    ["p8", "T", "split"],
    ["p9", "7", "stand"],
    ["p9", "8", "split"],
    ["p9", "A", "stand"],
    ["pT", "6", "stand"],
    ["pA", "A", "split"],
  ];
  it.each(cases)("%s vs %s -> %s", (hand, dealer, expected) => {
    expect(play(S17, hand, dealer)).toBe(expected);
  });
});

describe("basic strategy H17 differences", () => {
  it.each([
    ["h11", "A", "double"],
    ["h15", "A", "surrender"],
    ["h17", "A", "surrender"],
    ["s18", "2", "double"],
    ["s19", "6", "double"],
    ["p8", "A", "surrender"],
  ] as [string, string, string][])("%s vs %s -> %s", (hand, dealer, expected) => {
    expect(play(H17, hand, dealer)).toBe(expected);
  });
});

describe("rule transforms and fallbacks (rules.md §5)", () => {
  it("compiled S17 table equals Lou's JSON cell by cell", () => {
    const t = parseStrategyTable(s17Json);
    const j = s17Json as unknown as { hard: Record<string, string[]>; soft: Record<string, string[]> };
    for (let total = 4; total <= 21; total++) for (let u = 0; u < 10; u++) expect(TEXT_BY_CODE[t.hard[total * 10 + u]!]).toBe(j.hard[String(total)]![u]);
    for (let total = 13; total <= 21; total++) for (let u = 0; u < 10; u++) expect(TEXT_BY_CODE[t.soft[total * 10 + u]!]).toBe(j.soft[`A${total - 11}`]![u]);
    expect(compileTables(S17)).toBe(compileTables({ ...S17 }));
  });
  it("surrender none: Rh -> H, Rs -> S, Rp -> P (EC-41b, EC-42)", () => {
    const nr: RuleSet = { ...S17, surrender: "none" };
    expect(play(nr, "h16", "T", M_HIT | M_STAND | M_DOUBLE)).toBe("hit");
    expect(play({ ...H17, surrender: "none" }, "h17", "A", M_HIT | M_STAND | M_DOUBLE)).toBe("stand");
    expect(play({ ...H17, surrender: "none" }, "p8", "A", M_HIT | M_STAND | M_DOUBLE | M_SPLIT)).toBe("split");
  });
  it("no DAS: 22/33 split vs 4-7 only, 44 never, 66 vs 3-6", () => {
    const nd: RuleSet = { ...S17, doubleAfterSplit: false };
    expect(play(nd, "p2", "3")).toBe("hit");
    expect(play(nd, "p2", "4")).toBe("split");
    expect(play(nd, "p3", "7")).toBe("split");
    expect(play(nd, "p4", "5")).toBe("hit");
    expect(play(nd, "p6", "2")).toBe("hit");
    expect(play(nd, "p6", "3")).toBe("split");
    expect(play(nd, "p8", "T")).toBe("split");
  });
  it("EC-27/28/29: D -> H, Ds -> S when doubling is not allowed", () => {
    expect(play(S17, "h11", "6", M_HIT | M_STAND)).toBe("hit");
    expect(play(S17, "s18", "3", M_HIT | M_STAND)).toBe("stand");
    expect(play(S17, "h9", "4", M_HIT | M_STAND | M_SURRENDER)).toBe("hit");
  });
  it("EC-35/39/40b: R* falls back when surrender is not legal", () => {
    expect(play(S17, "h15", "T", M_HIT | M_STAND | M_DOUBLE)).toBe("hit");
    expect(play(S17, "h16", "T", M_HIT | M_STAND)).toBe("hit");
    expect(play(H17, "h17", "A", M_HIT | M_STAND)).toBe("stand");
  });
  it("EC-41a: H17 8,8 vs A: Rp -> surrender if legal, else split", () => {
    expect(play(H17, "p8", "A")).toBe("surrender");
    expect(play(H17, "p8", "A", M_HIT | M_STAND | M_DOUBLE | M_SPLIT)).toBe("split");
  });
  it("pair that can't split uses the hard/soft table; soft 12 hits", () => {
    expect(play(S17, "h16", "6", M_HIT | M_STAND)).toBe("stand"); // EC-32: 4th 8,8 vs 6
    const d = createBasicDecider(S17);
    expect(ACTION_BY_CODE[d.decide(12, true, 1, 7, M_HIT | M_STAND, 0)]).toBe("hit");
  });
  it("never takes insurance", () => {
    expect(createBasicDecider(S17).insurance(10)).toBe(false);
  });
});

describe("Strategy wrapper on real game states", () => {
  const decideOn = (spec: string, rules: Partial<RuleSet>, actions: ("hit" | "split")[] = []) => {
    const g = scripted(spec, rules);
    g.run(deal(), ...actions.map((a) => act(a)));
    const s = g.game.getState();
    const counter = createCounter(HI_LO, s.rules);
    return BASIC_STRATEGY.decide({
      hand: s.hands[s.activeHandIndex]!,
      handIndex: s.activeHandIndex,
      handCount: s.hands.length,
      dealerUp: s.dealer.cards[0]!,
      legal: s.legalActions,
      rules: s.rules,
      count: counter.state(),
    });
  };
  it("EC-34: [8,3] vs 6 after a split doubles with DAS, hits without", () => {
    expect(decideOn("8 6 8 T 3 9 9 9", {}, ["split"])).toBe("double");
    expect(decideOn("8 6 8 T 3 9 9 9", { doubleAfterSplit: false }, ["split"])).toBe("hit");
  });
  it("EC-35: [8,7] vs T after a split hits", () => {
    expect(decideOn("8 T 8 7 7 9 9", {}, ["split"])).toBe("hit");
  });
  it("EC-30: no bankroll to double -> hit", () => {
    const g = scripted("6 6 5 T 2 8", {}, 1.5);
    g.run(deal());
    const s = g.game.getState();
    expect(
      BASIC_STRATEGY.decide({
        hand: s.hands[0]!,
        handIndex: 0,
        handCount: 1,
        dealerUp: s.dealer.cards[0]!,
        legal: s.legalActions,
        rules: s.rules,
        count: createCounter(HI_LO, s.rules).state(),
      }),
    ).toBe("hit");
  });
  it("EC-32: the 4th 8,8 vs 6 stands", () => {
    expect(decideOn("8 6 8 T 8 8 8 9 9 9 9 9 9 9", {}, ["split", "split", "split"])).toBe("stand");
  });
});

describe("never bust and mimic the dealer", () => {
  const d = (s: typeof NEVER_BUST_STRATEGY, rules: RuleSet, total: number, soft: boolean) =>
    ACTION_BY_CODE[s.compile(rules).decide(total, soft, 0, 10, NOPAIR, 0)];
  it("never bust stands on hard 12+, hits hard 11 and soft 17", () => {
    expect(d(NEVER_BUST_STRATEGY, S17, 12, false)).toBe("stand");
    expect(d(NEVER_BUST_STRATEGY, S17, 11, false)).toBe("hit");
    expect(d(NEVER_BUST_STRATEGY, S17, 17, true)).toBe("hit");
    expect(d(NEVER_BUST_STRATEGY, S17, 18, true)).toBe("stand");
  });
  it("mimic the dealer hits to 17 and follows the soft-17 rule", () => {
    expect(d(MIMIC_DEALER_STRATEGY, S17, 16, false)).toBe("hit");
    expect(d(MIMIC_DEALER_STRATEGY, S17, 17, false)).toBe("stand");
    expect(d(MIMIC_DEALER_STRATEGY, S17, 17, true)).toBe("stand");
    expect(d(MIMIC_DEALER_STRATEGY, H17, 17, true)).toBe("hit");
    expect(d(MIMIC_DEALER_STRATEGY, H17, 18, true)).toBe("stand");
  });
});
