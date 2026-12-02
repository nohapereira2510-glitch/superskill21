import { describe, expect, it } from "vitest";
import { parseCards } from "@/engine/cards";
import { mulberry32 } from "@/engine/rng";
import { createLocalShoe } from "@/engine/shoe/local-shoe";
import { DEFAULT_RULES, type Card, type GameEvent } from "@/engine/types";
import { createCounter } from "./counter";
import { HI_LO, hiLoTag } from "./hi-lo";
import { decksRemainingOf, roundTrueCount } from "./true-count";

const dealt = (card: Card): GameEvent => ({ type: "cardDealt", to: "dealer", card });

describe("Hi-Lo", () => {
  it("tags 2-6 +1, 7-9 0, 10-value and A -1", () => {
    expect(parseCards("2 3 4 5 6 7 8 9 T J Q K A").map((c) => HI_LO.tag(c))).toEqual([1, 1, 1, 1, 1, 0, 0, 0, -1, -1, -1, -1, -1]);
    expect(hiLoTag(1)).toBe(-1);
    expect(HI_LO.initialRunningCount(DEFAULT_RULES)).toBe(0);
  });
  it("a full 6-deck shoe counts to 0", () => {
    const shoe = createLocalShoe(DEFAULT_RULES, mulberry32(11));
    const c = createCounter(HI_LO, DEFAULT_RULES);
    while (shoe.remaining() > 0) c.observe(dealt(shoe.draw()), shoe.remaining());
    expect(c.state().runningCount).toBe(0);
  });
});

describe("true count", () => {
  it("counting.md worked examples (trunc)", () => {
    expect(roundTrueCount(9 / decksRemainingOf(208, "exact"), "trunc")).toBe(2);
    expect(roundTrueCount(-5 / decksRemainingOf(182, "exact"), "trunc")).toBe(-1);
    expect(roundTrueCount(-5 / decksRemainingOf(182, "exact"), "floor")).toBe(-2);
    expect(roundTrueCount(5 / decksRemainingOf(52, "exact"), "trunc")).toBe(5);
    expect(Object.is(roundTrueCount(-0.4, "trunc"), 0)).toBe(true);
  });
  it("half-deck estimate rounds to the nearest 0.5, ties up, min 0.5", () => {
    expect(decksRemainingOf(190, "halfDeck")).toBe(3.5);
    expect(decksRemainingOf(195, "halfDeck")).toBe(4);
    expect(decksRemainingOf(10, "halfDeck")).toBe(0.5);
    expect(decksRemainingOf(10, "exact")).toBe(0.5);
  });
  it("counter applies tcRounding and decksEstimate", () => {
    const c = createCounter(HI_LO, DEFAULT_RULES, { tcRounding: "floor", decksEstimate: "exact" });
    for (const card of parseCards("T T T T T")) c.observe(dealt(card), 182);
    expect(c.state()).toMatchObject({ runningCount: -5, trueCount: -2, decksRemaining: 3.5 });
  });
});

describe("Counter as an event observer", () => {
  it("EC-45: the hole card is unseen (but counts as in the shoe) until revealed", () => {
    const c = createCounter(HI_LO, DEFAULT_RULES);
    for (const card of parseCards("2 3 4")) c.observe(dealt(card), 309);
    c.observe({ type: "roundStarted", roundId: 1, bet: 1 }, 309);
    const [p1, up, p2, hole] = parseCards("5 T 6 4");
    c.observe({ type: "cardDealt", to: "player", handIndex: 0, card: p1! }, 308);
    c.observe(dealt(up!), 307);
    c.observe({ type: "cardDealt", to: "player", handIndex: 0, card: p2! }, 306);
    c.observe({ type: "holeCardDealt" }, 305);
    expect(c.state().runningCount).toBe(4);
    expect(c.state().decksRemaining).toBeCloseTo(306 / 52, 12);
    c.observe({ type: "holeCardRevealed", card: hole! }, 305);
    expect(c.state().runningCount).toBe(5);
    expect(c.state().decksRemaining).toBeCloseTo(305 / 52, 12);
  });
  it("EC-46: RC +10 with 3.0 decks unseen at the offer -> TC +3", () => {
    const c = createCounter(HI_LO, DEFAULT_RULES);
    for (const card of parseCards("2 2 2 2 2 2 2 2 2 2")) c.observe(dealt(card), 156);
    c.observe({ type: "holeCardDealt" }, 155);
    expect(c.state()).toMatchObject({ runningCount: 10, trueCount: 3, decksRemaining: 3 });
  });
  it("resets on a between-rounds shuffle; mid-round adds seenOnTable (EC-37)", () => {
    const c = createCounter(HI_LO, DEFAULT_RULES);
    for (const card of parseCards("2 2 2")) c.observe(dealt(card), 300);
    c.observe({ type: "shuffle", source: "local", cards: 312, midRound: false, seenOnTable: [] }, 312);
    expect(c.state()).toMatchObject({ runningCount: 0, trueCount: 0, decksRemaining: 6 });
    c.observe({ type: "shuffle", source: "local", cards: 309, midRound: true, seenOnTable: parseCards("T 5 6") }, 309);
    expect(c.state().runningCount).toBe(1);
  });
});
