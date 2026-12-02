import { describe, expect, it } from "vitest";
import { CARD_BY_ID } from "./cards";
import { mulberry32, shuffleInPlace } from "./rng";
import { createLocalShoe, createStackedShoe } from "./shoe/local-shoe";
import { DEFAULT_RULES, type Card } from "./types";

describe("mulberry32", () => {
  it("is deterministic per seed and in [0, 1)", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const c = mulberry32(43);
    const xs = Array.from({ length: 1000 }, () => a());
    expect(Array.from({ length: 1000 }, () => b())).toEqual(xs);
    expect(Array.from({ length: 1000 }, () => c())).not.toEqual(xs);
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
  });
});

describe("Fisher-Yates shuffle", () => {
  it("is uniform: 100k shuffles of 4 items, every position-card frequency within 25% +/- 1%", () => {
    const rand = mulberry32(7);
    const counts = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    const N = 100_000;
    for (let n = 0; n < N; n++) {
      const arr = [0, 1, 2, 3];
      shuffleInPlace<number, number[]>(arr, rand);
      arr.forEach((card, pos) => counts[pos]![card]!++);
    }
    for (const row of counts) for (const c of row) expect(Math.abs(c / N - 0.25)).toBeLessThan(0.01);
  });
});

describe("LocalShoe", () => {
  it("has 312 cards with the right composition, and dealt + remaining = 312", () => {
    const shoe = createLocalShoe(DEFAULT_RULES, mulberry32(1));
    expect(shoe.total()).toBe(312);
    const byCode = new Map<string, number>();
    const byPoints = new Map<number, number>();
    for (let i = 0; i < 312; i++) {
      expect(shoe.remaining() + i).toBe(312);
      const c = shoe.draw();
      byCode.set(c.code, (byCode.get(c.code) ?? 0) + 1);
      byPoints.set(c.points, (byPoints.get(c.points) ?? 0) + 1);
    }
    expect(byCode.size).toBe(52);
    expect([...byCode.values()].every((n) => n === 6)).toBe(true);
    expect(byPoints.get(10)).toBe(96);
    expect(byPoints.get(1)).toBe(24);
    expect(() => shoe.draw()).toThrow();
  });

  it("needs a shuffle exactly at the cut card: 234 dealt of 312 at 75%", () => {
    const shoe = createLocalShoe(DEFAULT_RULES, mulberry32(1));
    for (let i = 0; i < 233; i++) shoe.draw();
    expect(shoe.needsShuffle()).toBe(false);
    shoe.draw();
    expect(shoe.needsShuffle()).toBe(true);
    expect(shoe.shuffle()).toEqual({ source: "local" });
    expect(shoe.remaining()).toBe(312);
    expect(shoe.needsShuffle()).toBe(false);
  });

  it("same seed deals the same order; images follow the API (aceDiamonds special case)", () => {
    const a = createLocalShoe(DEFAULT_RULES, mulberry32(9));
    const b = createLocalShoe(DEFAULT_RULES, mulberry32(9));
    const da: Card[] = [];
    for (let i = 0; i < 100; i++) {
      const c = a.draw();
      da.push(c);
      expect(b.draw()).toBe(c);
    }
    const ad = CARD_BY_ID.find((c) => c.code === "AD")!;
    expect(ad.image).toBe("https://deckofcardsapi.com/static/img/aceDiamonds.png");
    expect(CARD_BY_ID.find((c) => c.code === "0H")!.image).toBe("https://deckofcardsapi.com/static/img/0H.png");
  });

  it("a keepOut reshuffle leaves the table cards out", () => {
    const shoe = createLocalShoe({ ...DEFAULT_RULES, decks: 1 }, mulberry32(3));
    const table = [shoe.draw(), shoe.draw(), shoe.draw()];
    for (let i = 0; i < 49; i++) shoe.draw();
    shoe.shuffle(table);
    expect(shoe.remaining()).toBe(49);
    const rest = Array.from({ length: 49 }, () => shoe.draw().code);
    for (const t of table) expect(rest).not.toContain(t.code);
  });

  it("stacked shoe deals in order and restores the order on reshuffle", () => {
    const shoe = createStackedShoe(["AS", "KH", "2C"]);
    expect([shoe.draw().code, shoe.draw().code, shoe.draw().code]).toEqual(["AS", "KH", "2C"]);
    shoe.shuffle();
    expect(shoe.draw().code).toBe("AS");
  });
});
