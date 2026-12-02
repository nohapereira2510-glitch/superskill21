import { describe, expect, it } from "vitest";
import { parseCards } from "./cards";
import { scoreHand } from "./score";

const s = (spec: string, fromSplit = false) => scoreHand(parseCards(spec), fromSplit);

describe("scoreHand", () => {
  it("EC-01: aces count 11 unless that busts", () => {
    expect(s("A A")).toMatchObject({ total: 12, soft: true, bust: false });
    expect(s("A A 9")).toMatchObject({ total: 21, soft: true });
    expect(s("A A A A 7")).toMatchObject({ total: 21, soft: true });
    expect(s("A 6 T")).toMatchObject({ total: 17, soft: false });
  });
  it("EC-02: a soft hand turns hard instead of busting", () => {
    expect(s("A 5")).toMatchObject({ total: 16, soft: true });
    expect(s("A 5 T")).toMatchObject({ total: 16, soft: false, bust: false });
  });
  it("EC-03: soft 17 has many forms", () => {
    for (const h of ["A 6", "A 2 4", "A A 5", "A 3 3"]) expect(s(h)).toMatchObject({ total: 17, soft: true });
  });
  it("face cards are 10 and the ten code is 0", () => {
    expect(s("K Q")).toMatchObject({ total: 20, soft: false });
    expect(s("0 J")).toMatchObject({ total: 20 });
  });
  it("busts report the hard total", () => {
    expect(s("T 6 K")).toMatchObject({ total: 26, bust: true, soft: false });
  });
  it("EC-04/05/06: a natural is A + 10-value on two cards of an unsplit hand only", () => {
    expect(s("A K").blackjack).toBe(true);
    expect(s("0 A").blackjack).toBe(true);
    expect(s("A 5 5").blackjack).toBe(false);
    expect(s("A K", true).blackjack).toBe(false);
    expect(s("A K", true).total).toBe(21);
  });
  it("empty hand is 0", () => {
    expect(s("")).toMatchObject({ total: 0, soft: false, bust: false, blackjack: false });
  });
});
