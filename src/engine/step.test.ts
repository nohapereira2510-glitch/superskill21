import { describe, expect, it } from "vitest";
import { createCounter } from "@/strategies/counting/counter";
import { HI_LO } from "@/strategies/counting/hi-lo";
import { parseCards } from "./cards";
import { createGame } from "./game";
import { legalActions } from "./legal";
import { mulberry32 } from "./rng";
import { createLocalShoe } from "./shoe/local-shoe";
import { initialState, shuffleDue } from "./state";
import { step } from "./step";
import { act, deal, insurance, scripted } from "./test-helpers";
import { DEFAULT_RULES, type GameEvent, type Shoe } from "./types";

const net = (g: ReturnType<typeof scripted>) => g.game.getState().lastRound!.net;
const types = (ev: readonly GameEvent[]) => ev.map((e) => e.type);

describe("naturals (EC-04..EC-09)", () => {
  it("EC-04: natural pays 3:2", () => {
    const g = scripted("A 9 K T");
    g.run(deal());
    expect(g.game.getState().phase).toBe("roundOver");
    expect(net(g)).toBe(1.5);
    expect(g.game.getState().lastRound!.hands[0]!.outcome).toBe("blackjack");
  });
  it("EC-05: three-card 21 pays 1:1", () => {
    const g = scripted("A T 5 9 5");
    g.run(deal(), act("hit"));
    expect(net(g)).toBe(1);
  });
  it("EC-06: split ace + 10 is 21, not a natural", () => {
    const g = scripted("A 6 A T K 7 T T");
    g.run(deal(), act("split"));
    const r = g.game.getState().lastRound!;
    expect(r.hands.map((h) => h.outcome)).toEqual(["win", "win"]);
    expect(r.net).toBe(2);
    expect(r.dealerBust).toBe(true);
  });
  it("EC-07: natural vs dealer natural pushes", () => {
    const g = scripted("A A Q K");
    g.run(deal(), insurance(false));
    expect(net(g)).toBe(0);
    expect(g.game.getState().lastRound!.hands[0]!.outcome).toBe("push");
  });
  it("EC-08/EC-20: a natural is paid at once and the dealer does not draw", () => {
    const g = scripted("A 6 J 5 T");
    g.run(deal());
    expect(net(g)).toBe(1.5);
    expect(g.game.getState().dealer.cards).toHaveLength(2);
    expect(g.events.filter((e) => e.type === "holeCardRevealed")).toHaveLength(1);
  });
  it("EC-09/EC-43: 6:5 on 5 units pays exactly 6", () => {
    const g = scripted("A 9 K 8", { blackjackPays: 1.2 });
    g.run(deal(5));
    expect(net(g)).toBe(6);
  });
});

describe("peek and insurance (EC-10..EC-17)", () => {
  it("EC-10: dealer natural under a 10 takes only the original stake, before any action", () => {
    const g = scripted("6 T 5 A");
    g.run(deal());
    const s = g.game.getState();
    expect(s.phase).toBe("roundOver");
    expect(net(g)).toBe(-1);
    expect(types(g.events)).toContain("dealerPeeked");
    expect(g.events).not.toContainEqual(expect.objectContaining({ type: "turnStarted" }));
  });
  it("EC-11: insurance pays 2:1 at the peek", () => {
    const g = scripted("T A 9 K");
    g.run(deal());
    expect(g.game.getState().phase).toBe("insurance");
    expect(g.events).toContainEqual({ type: "insuranceOffered", stake: 0.5 });
    g.run(insurance(true));
    const r = g.game.getState().lastRound!;
    expect(r.insurance).toEqual({ stake: 0.5, taken: true, net: 1 });
    expect(r.net).toBe(0);
    expect(r.totalWagered).toBe(1.5);
    expect(g.game.getState().bankroll).toBe(1000);
  });
  it("EC-12: insurance loses without a dealer natural and play continues", () => {
    const g = scripted("T A T 8");
    g.run(deal(), insurance(true));
    expect(g.game.getState().phase).toBe("playerTurn");
    g.run(act("stand"));
    expect(net(g)).toBe(0.5);
    expect(g.game.getState().bankroll).toBe(1000.5);
  });
  it("EC-13: even money pays +1 whatever the hole card", () => {
    for (const hole of ["T", "7"]) {
      const g = scripted(`A A K ${hole}`);
      g.run(deal(), insurance(true));
      expect(net(g)).toBe(1);
    }
  });
  it("EC-14: declining even money", () => {
    const a = scripted("A A K Q");
    a.run(deal(), insurance(false));
    expect(net(a)).toBe(0);
    const b = scripted("A A K 7");
    b.run(deal(), insurance(false));
    expect(net(b)).toBe(1.5);
  });
  it("EC-15: no insurance on a 10 up card, but the peek happens", () => {
    const g = scripted("9 K 9 7");
    g.run(deal());
    expect(types(g.events)).not.toContain("insuranceOffered");
    expect(g.events).toContainEqual({ type: "dealerPeeked", blackjack: false });
    expect(g.game.getState().phase).toBe("playerTurn");
  });
  it("EC-16: no peek with a 2-9 up card", () => {
    const g = scripted("T 9 8 A");
    g.run(deal());
    expect(types(g.events)).not.toContain("dealerPeeked");
    g.run(act("stand"));
    expect(g.game.getState().lastRound!.dealerTotal).toBe(20);
    expect(net(g)).toBe(-1);
  });
  it("EC-17: surrender is not available against a dealer natural", () => {
    const g = scripted("T A 6 T");
    g.run(deal(), insurance(false));
    expect(net(g)).toBe(-1);
  });
  it("insurance off: no offer on an ace", () => {
    const g = scripted("T A 9 7", { insurance: false });
    g.run(deal());
    expect(g.game.getState().phase).toBe("playerTurn");
    expect(g.game.getState().insurance).toBeNull();
  });
});

describe("bust and dealer draw (EC-18..EC-23)", () => {
  it("EC-18: a player bust loses even if the dealer busts", () => {
    const g = scripted("8 7 8 5 5 T T T");
    g.run(deal(), act("split"), act("hit"), act("stand"));
    const r = g.game.getState().lastRound!;
    expect(r.hands.map((h) => h.net)).toEqual([-1, 1]);
    expect(r.dealerBust).toBe(true);
    expect(r.net).toBe(0);
  });
  it("EC-19: all hands dead -> hole revealed, no draw, hole card counted", () => {
    const g = scripted("T 2 2 5 K");
    const counter = createCounter(HI_LO, g.game.getState().rules);
    g.game.subscribe((s, ev) => ev.forEach((e) => counter.observe(e, s.shoe.remaining)));
    g.run(deal(), act("hit"));
    const s = g.game.getState();
    expect(net(g)).toBe(-1);
    expect(s.dealer.cards).toHaveLength(2);
    expect(s.dealer.holeRevealed).toBe(true);
    expect(counter.state().runningCount).toBe(1);
  });
  it("EC-21: S17 dealer stands on soft 17", () => {
    const g = scripted("T 6 7 A");
    g.run(deal(), act("stand"));
    expect(net(g)).toBe(0);
  });
  it("EC-22: H17 dealer hits soft 17", () => {
    const g = scripted("T 6 7 A 4", { dealerHitsSoft17: true });
    g.run(deal(), act("stand"));
    expect(g.game.getState().lastRound!.dealerTotal).toBe(21);
    expect(net(g)).toBe(-1);
  });
  it("EC-23: H17 multi-card soft 17 hits, hard 17 stands", () => {
    const g = scripted("T 5 8 A A T 2", { dealerHitsSoft17: true });
    g.run(deal(), act("stand"));
    const s = g.game.getState();
    expect(s.dealer.cards.map((c) => c.rank)).toEqual(["5", "A", "A", "0"]);
    expect(s.lastRound!.dealerTotal).toBe(17);
    expect(net(g)).toBe(1);
  });
});

describe("doubling (EC-24..EC-30)", () => {
  it("EC-24: one card, then the hand ends; win pays 2", () => {
    const g = scripted("6 6 5 T 2 8");
    g.run(deal(), act("double"));
    const s = g.game.getState();
    expect(s.hands[0]!.cards).toHaveLength(3);
    expect(s.hands[0]!.bet).toBe(2);
    expect(net(g)).toBe(2);
  });
  it("EC-25: losing a double loses 2", () => {
    const g = scripted("6 6 5 T 2 4");
    g.run(deal(), act("double"));
    expect(net(g)).toBe(-2);
  });
  it("EC-26: a soft double can become hard", () => {
    const g = scripted("A 4 7 T T 5");
    g.run(deal(), act("double"));
    expect(g.game.getState().lastRound!.hands[0]!.playerTotal).toBe(18);
    expect(net(g)).toBe(-2);
  });
  it("EC-27: no double on 3 cards", () => {
    const g = scripted("2 6 3 T 6 9");
    g.run(deal(), act("hit"));
    expect(g.game.getState().legalActions).toEqual(["hit", "stand"]);
  });
  it("EC-29: doubleOn 10-11 forbids hard 9; 9-11 forbids soft totals", () => {
    const a = scripted("5 4 4 T 9", { doubleOn: "10-11" });
    a.run(deal());
    expect(a.game.getState().legalActions).not.toContain("double");
    const b = scripted("A 4 7 T 9", { doubleOn: "9-11" });
    b.run(deal());
    expect(b.game.getState().legalActions).not.toContain("double");
  });
  it("EC-30: not enough bankroll to double -> not legal; dispatch says INSUFFICIENT_BANKROLL", () => {
    const g = scripted("6 6 5 T 2 8", {}, 1.5);
    g.run(deal());
    const before = g.game.getState();
    expect(before.legalActions).not.toContain("double");
    const r = g.game.dispatch(act("double"));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("INSUFFICIENT_BANKROLL");
    expect(g.game.getState()).toBe(before);
  });
});

describe("splitting (EC-31..EC-36)", () => {
  it("EC-31: split aces get one card each; an ace on a split ace can't be re-split", () => {
    const g = scripted("A 7 A T A 9");
    g.run(deal(), act("split"));
    const r = g.game.getState().lastRound!;
    expect(r.hands.map((h) => h.playerTotal)).toEqual([12, 20]);
    expect(r.net).toBe(0);
  });
  it("resplitAces: an ace on a split ace can be split again", () => {
    const g = scripted("A 7 A T A 9 5 6", { resplitAces: true });
    g.run(deal(), act("split"));
    expect(g.game.getState().legalActions).toEqual(["stand", "split"]);
    g.run(act("split"));
    expect(g.game.getState().lastRound!.hands).toHaveLength(3);
  });
  it("hitSplitAces: split aces may hit", () => {
    const g = scripted("A 7 A T 2 9 5", { hitSplitAces: true });
    g.run(deal(), act("split"));
    expect(g.game.getState().legalActions).toContain("hit");
  });
  it("EC-32: re-split up to 4 hands; the 4th pair can't split", () => {
    const g = scripted("8 6 8 T 8 8 8 9 9 9 9 9 9 9");
    g.run(deal(), act("split"), act("split"), act("split"));
    const s = g.game.getState();
    expect(s.hands).toHaveLength(4);
    expect(s.hands.every((h) => h.bet === 1)).toBe(true);
    expect(s.legalActions).not.toContain("split");
    expect(s.legalActions).toContain("double");
  });
  it("any two 10-values are a pair", () => {
    const g = scripted("K 6 Q T");
    g.run(deal());
    expect(g.game.getState().legalActions).toContain("split");
  });
  it("EC-34: DAS on -> a split hand may double; off -> it can't", () => {
    for (const das of [true, false]) {
      const g = scripted("8 6 8 T 3 9 9 9", { doubleAfterSplit: das });
      g.run(deal(), act("split"));
      expect(g.game.getState().legalActions.includes("double")).toBe(das);
    }
  });
  it("EC-35: no surrender after a split", () => {
    const g = scripted("8 T 8 7 7 9 9");
    g.run(deal(), act("split"));
    expect(g.game.getState().legalActions).not.toContain("surrender");
  });
  it("EC-36: split dealing order: finish hand 1 before hand 2 gets its second card", () => {
    const g = scripted("8 6 8 T 3 T 9 5");
    g.run(deal(), act("split"), act("double"));
    const s = g.game.getState();
    expect(s.hands[0]!.cards.map((c) => c.rank)).toEqual(["8", "3", "0"]);
    expect(s.hands[1]!.cards.map((c) => c.rank)).toEqual(["8", "9"]);
    expect(s.activeHandIndex).toBe(1);
    const dealt = g.events.filter((e) => e.type === "cardDealt" && e.to === "player").slice(-3);
    expect(dealt.map((e) => (e.type === "cardDealt" && e.to === "player" ? e.handIndex : -1))).toEqual([0, 0, 1]);
  });
  it("maxSplitHands 1 disables splitting", () => {
    const g = scripted("8 6 8 T", { maxSplitHands: 1 });
    g.run(deal());
    expect(g.game.getState().legalActions).not.toContain("split");
  });
});

describe("surrender (EC-38..EC-42)", () => {
  it("EC-38: late surrender returns half", () => {
    const g = scripted("T T 6 7");
    g.run(deal(), act("surrender"));
    expect(net(g)).toBe(-0.5);
    expect(g.game.getState().lastRound!.hands[0]!.outcome).toBe("surrender");
    expect(g.game.getState().dealer.cards).toHaveLength(2);
  });
  it("EC-39: only on the first two cards", () => {
    const g = scripted("T T 2 7 4");
    g.run(deal(), act("hit"));
    expect(g.game.getState().legalActions).not.toContain("surrender");
  });
  it("EC-40a: after declining insurance against an ace with no natural, surrender is legal", () => {
    const g = scripted("T A 7 8", { dealerHitsSoft17: true });
    g.run(deal(), insurance(false), act("surrender"));
    expect(net(g)).toBe(-0.5);
  });
  it("EC-42: surrender none", () => {
    const g = scripted("T T 6 7", { surrender: "none" });
    g.run(deal());
    expect(g.game.getState().legalActions).toEqual(["hit", "stand", "double"]);
  });
});

describe("shoe and count (EC-37, EC-44)", () => {
  it("EC-37: mid-round exhaustion reshuffles discards only, seenOnTable = face-up cards", () => {
    // Round 1 uses 4 cards; round 2 deals the last 4, so the hit empties the shoe.
    const g = scripted("T T T 8 T 6 5 9");
    const counter = createCounter(HI_LO, g.game.getState().rules);
    g.game.subscribe((s, ev) => ev.forEach((e) => counter.observe(e, s.shoe.remaining)));
    g.run(deal(), act("stand"), deal());
    expect(g.game.getState().hands[0]!.cards.map((c) => c.rank)).toEqual(["0", "5"]);
    g.events.length = 0;
    g.run(act("hit"));
    const sh = g.events.find((e) => e.type === "shuffle");
    expect(sh).toMatchObject({ type: "shuffle", midRound: true, cards: 4 });
    if (sh?.type === "shuffle") expect(sh.seenOnTable.map((c) => c.rank)).toEqual(["0", "5", "6"]);
    // RC after the shuffle = +1 (T, 5, 6); then the drawn T (-1), then the revealed 9 (0).
    expect(counter.state().runningCount).toBe(0);
    expect(g.game.getState().lastRound!.hands[0]!.bust).toBe(true);
  });

  it("EC-44: reshuffle only between rounds, before roundStarted", () => {
    const shoe = createLocalShoe(DEFAULT_RULES, mulberry32(5));
    const game = createGame({ rules: DEFAULT_RULES, shoe, bankroll: Infinity });
    let crossed = false;
    for (let round = 0; round < 200 && !crossed; round++) {
      const dealtBefore = 312 - shoe.remaining();
      const r = game.dispatch(deal());
      expect(r.ok).toBe(true);
      let events = r.ok ? [...r.events] : [];
      if (dealtBefore < 234) expect(types(events)).not.toContain("shuffle");
      while (game.getState().phase !== "roundOver") {
        const s = game.getState();
        const res = game.dispatch(s.phase === "insurance" ? insurance(false) : act("stand"));
        if (res.ok) events = events.concat(res.events);
      }
      expect(events.filter((e) => e.type === "shuffle")).toHaveLength(0);
      expect(shuffleDue(game.getState())).toBe(312 - shoe.remaining() >= 234);
      if (dealtBefore < 234 && 312 - shoe.remaining() >= 234) {
        crossed = true;
        const next = game.dispatch(deal());
        expect(next.ok).toBe(true);
        if (next.ok) {
          expect(types(next.events).slice(0, 2)).toEqual(["shuffle", "roundStarted"]);
          expect(next.events[0]).toMatchObject({ midRound: false, cards: 312, seenOnTable: [] });
        }
      }
    }
    expect(crossed).toBe(true);
  });

  it("a shuffle with a fallbackReason emits shoeFallback", () => {
    const cards = parseCards("T 9 8 7");
    let i = 0;
    const shoe: Shoe = {
      source: "api",
      draw: () => cards[i++ % 4]!,
      remaining: () => 100,
      total: () => 312,
      needsShuffle: () => true,
      shuffle: () => ({ source: "local", fallbackReason: "API down" }),
    };
    const r = step(initialState({ rules: DEFAULT_RULES, shoe, bankroll: 10 }), deal(), shoe);
    expect(r.ok && types(r.events).slice(0, 3)).toEqual(["shuffle", "shoeFallback", "roundStarted"]);
  });
});

describe("commands, phases and errors", () => {
  it("legalActions is empty outside playerTurn", () => {
    const g = scripted("T A 9 7 5");
    expect(legalActions(g.game.getState())).toEqual([]);
    g.run(deal());
    expect(g.game.getState().phase).toBe("insurance");
    expect(g.game.getState().legalActions).toEqual([]);
    g.run(insurance(false));
    expect(g.game.getState().legalActions).toEqual(["hit", "stand", "double", "surrender"]);
    g.run(act("stand"));
    expect(g.game.getState().legalActions).toEqual([]);
  });

  it("rejects bad commands with typed errors, unchanged state and no events", () => {
    const g = scripted("T 9 9 7 5 5", {}, 10);
    let listened = 0;
    g.game.subscribe(() => listened++);
    const s0 = g.game.getState();
    const expectErr = (cmd: Parameters<typeof g.game.dispatch>[0], code: string) => {
      const before = g.game.getState();
      const r = g.game.dispatch(cmd);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.code).toBe(code);
      expect(r.state).toBe(before);
      expect(g.game.getState()).toBe(before);
    };
    expectErr(act("hit"), "WRONG_PHASE");
    expectErr(insurance(true), "WRONG_PHASE");
    expectErr(deal(0), "INVALID_BET");
    expectErr(deal(501), "INVALID_BET");
    expectErr(deal(Number.NaN), "INVALID_BET");
    expectErr(deal(11), "INSUFFICIENT_BANKROLL");
    expect(g.game.getState()).toBe(s0);
    expect(listened).toBe(0);
    g.run(deal(2));
    expectErr(deal(1), "WRONG_PHASE");
    expectErr(act("split"), "ILLEGAL_ACTION");
    expectErr(insurance(true), "WRONG_PHASE");
  });

  it("tracks the bankroll through bet, double and settlement", () => {
    const g = scripted("6 6 5 T 2 8", {}, 100);
    g.run(deal(10));
    expect(g.game.getState().bankroll).toBe(90);
    g.run(act("double"));
    expect(g.game.getState().bankroll).toBe(120);
  });

  it("emits events in order for a simple round", () => {
    const g = scripted("T 9 8 8");
    g.run(deal(), act("stand"));
    expect(types(g.events)).toEqual([
      "roundStarted",
      "cardDealt",
      "cardDealt",
      "cardDealt",
      "holeCardDealt",
      "turnStarted",
      "actionTaken",
      "handDone",
      "holeCardRevealed",
      "dealerDone",
      "handSettled",
      "roundSettled",
    ]);
    expect(g.events.find((e) => e.type === "holeCardDealt")).toEqual({ type: "holeCardDealt" });
  });

  it("getState is stable between dispatches and unsubscribe works", () => {
    const g = scripted("T 9 8 7");
    const s = g.game.getState();
    expect(g.game.getState()).toBe(s);
    let n = 0;
    const off = g.game.subscribe(() => n++);
    off();
    g.run(deal());
    expect(n).toBe(0);
  });
});
