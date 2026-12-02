import { describe, expect, it, vi } from "vitest";
import { CARD_BY_ID } from "../cards";
import { createGame } from "../game";
import { mulberry32, shuffleInPlace } from "../rng";
import { DEFAULT_RULES, type RuleSet } from "../types";
import { ApiShoe, createApiShoe } from "./api-shoe";
import { standardComposition } from "./id-shoe";

const RULES: RuleSet = { ...DEFAULT_RULES, decks: 1 };

function apiCards(seed: number, decks = 1) {
  const ids = shuffleInPlace<number, Uint8Array>(standardComposition(decks), mulberry32(seed));
  return Array.from(ids, (id) => {
    const c = CARD_BY_ID[id]!;
    return { code: c.code, value: "X", suit: "X", image: `https://deckofcardsapi.com/static/img/${c.code}.png` };
  });
}

type Handler = (path: string) => { status?: number; body: unknown } | Promise<never>;

function mockFetch(handler: Handler) {
  const calls: string[] = [];
  const fn = vi.fn(async (input: unknown, init?: { signal?: AbortSignal }) => {
    const url = String(input);
    calls.push(url.replace("https://deckofcardsapi.com/api/deck/", ""));
    const out = handler(calls[calls.length - 1]!);
    if (out instanceof Promise) {
      return new Promise<Response>((_, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      });
    }
    return new Response(JSON.stringify(out.body), { status: out.status ?? 200 });
  });
  return { fetchFn: fn as unknown as typeof fetch, calls };
}

const okHandler =
  (seedBase = 1): Handler =>
  (path) => {
    if (path.startsWith("new/shuffle/")) return { body: { success: true, deck_id: "deck1", shuffled: true, remaining: 52 } };
    if (path.endsWith("/shuffle/")) return { body: { success: true, deck_id: "deck1", shuffled: true, remaining: 52 } };
    if (path.includes("/draw/?count=52")) return { body: { success: true, cards: apiCards(seedBase++), remaining: 0 } };
    return { status: 404, body: { success: false, error: "unexpected" } };
  };

describe("createApiShoe", () => {
  it("loads the whole shoe in 2 calls, deals it in order, and prefetches the next one", async () => {
    const { fetchFn, calls } = mockFetch(okHandler());
    const init = await createApiShoe(RULES, mulberry32(1), { fetchFn });
    expect(init.fallbackReason).toBeUndefined();
    const shoe = init.shoe;
    expect(shoe.source).toBe("api");
    expect(shoe.total()).toBe(52);
    expect(calls.slice(0, 2)).toEqual(["new/shuffle/?deck_count=1", "deck1/draw/?count=52"]);
    const expected = apiCards(1);
    for (let i = 0; i < 39; i++) expect(shoe.draw().code).toBe(expected[i]!.code);
    expect(shoe.needsShuffle()).toBe(true);
    await (shoe as ApiShoe).prefetchSettled();
    expect(calls.slice(2)).toEqual(["deck1/shuffle/", "deck1/draw/?count=52"]);
    expect(shoe.shuffle()).toEqual({ source: "api" });
    expect(shoe.remaining()).toBe(52);
    expect(shoe.draw().code).toBe(apiCards(2)[0]!.code);
    expect(calls.some((c) => c.includes("pile"))).toBe(false);
  });

  it("404 on the first call -> LocalShoe with a fallbackReason", async () => {
    const { fetchFn } = mockFetch(() => ({ status: 404, body: { success: false, error: "Deck ID does not exist." } }));
    const init = await createApiShoe(RULES, mulberry32(1), { fetchFn });
    expect(init.shoe.source).toBe("local");
    expect(init.fallbackReason).toMatch(/404/);
    expect(init.shoe.remaining()).toBe(52);
  });

  it("timeout -> LocalShoe with a fallbackReason", async () => {
    const { fetchFn } = mockFetch(() => new Promise<never>(() => {}));
    const init = await createApiShoe(RULES, mulberry32(1), { fetchFn, timeoutMs: 20 });
    expect(init.shoe.source).toBe("local");
    expect(init.fallbackReason).toMatch(/timed out/);
  });

  it("success:false with HTTP 200 -> fallback", async () => {
    const { fetchFn } = mockFetch(() => ({ body: { success: false, error: "Not enough cards remaining" } }));
    const init = await createApiShoe(RULES, mulberry32(1), { fetchFn });
    expect(init.fallbackReason).toMatch(/Not enough cards/);
  });

  it("network error -> fallback", async () => {
    const fetchFn = (async () => {
      throw new TypeError("Failed to fetch");
    }) as unknown as typeof fetch;
    const init = await createApiShoe(RULES, mulberry32(1), { fetchFn });
    expect(init.shoe.source).toBe("local");
    expect(init.fallbackReason).toBe("Failed to fetch");
  });

  it("a short draw (overdraw-style response) or a bad card is rejected -> fallback", async () => {
    const short = mockFetch((path) =>
      path.startsWith("new/") ? { body: { success: true, deck_id: "d" } } : { body: { success: true, cards: apiCards(1).slice(0, 10) } },
    );
    expect((await createApiShoe(RULES, mulberry32(1), { fetchFn: short.fetchFn })).fallbackReason).toMatch(/expected 52/);
    const bad = mockFetch((path) =>
      path.startsWith("new/")
        ? { body: { success: true, deck_id: "d" } }
        : { body: { success: true, cards: apiCards(1).map((c, i) => (i === 0 ? { ...c, code: "ZZ" } : c)) } },
    );
    expect((await createApiShoe(RULES, mulberry32(1), { fetchFn: bad.fetchFn })).fallbackReason).toMatch(/invalid card/);
  });

  it("expired deck on prefetch (404) -> creates a new deck", async () => {
    let n = 0;
    const { fetchFn, calls } = mockFetch((path) => {
      if (path.endsWith("/shuffle/")) return { status: 404, body: { success: false, error: "Deck ID does not exist." } };
      if (path.startsWith("new/")) return { body: { success: true, deck_id: `deck${++n}` } };
      return { body: { success: true, cards: apiCards(n) } };
    });
    const { shoe } = await createApiShoe(RULES, mulberry32(1), { fetchFn });
    await (shoe as ApiShoe).prefetchSettled();
    expect(calls).toEqual([
      "new/shuffle/?deck_count=1",
      "deck1/draw/?count=52",
      "deck1/shuffle/",
      "new/shuffle/?deck_count=1",
      "deck2/draw/?count=52",
    ]);
    expect(shoe.shuffle()).toEqual({ source: "api" });
  });

  it("prefetch still loading or failed -> local shuffle with fallbackReason; the engine emits shoeFallback", async () => {
    let fail = false;
    const base = okHandler();
    const { fetchFn } = mockFetch((path) => (fail && !path.startsWith("new/shuffle/?deck_count=1") ? { status: 500, body: { success: false, error: "boom" } } : base(path)));
    const { shoe } = await createApiShoe(RULES, mulberry32(1), { fetchFn });
    // Prefetch has not resolved yet (no await): still loading.
    const pending = shoe.shuffle();
    expect(pending.source).toBe("local");
    expect(pending.fallbackReason).toMatch(/still loading/);
    expect(shoe.source).toBe("local");
    await (shoe as ApiShoe).prefetchSettled();
    fail = true;
    // The ready prefetch is used, and the next prefetch fails.
    expect(shoe.shuffle()).toEqual({ source: "api" });
    await (shoe as ApiShoe).prefetchSettled();
    for (let i = 0; i < 40; i++) shoe.draw();
    const game = createGame({ rules: RULES, shoe, bankroll: 100 });
    const r = game.dispatch({ type: "deal", bet: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.events[0]).toMatchObject({ type: "shuffle", source: "local", midRound: false });
      expect(r.events[1]).toMatchObject({ type: "shoeFallback" });
    }
    expect(game.getState().shoe.source).toBe("local");
  });

  it("mid-round exhaustion reshuffles locally without the network", async () => {
    const { fetchFn, calls } = mockFetch(okHandler());
    const { shoe } = await createApiShoe(RULES, mulberry32(1), { fetchFn });
    await (shoe as ApiShoe).prefetchSettled();
    const before = calls.length;
    const table = [shoe.draw(), shoe.draw()];
    expect(shoe.shuffle(table)).toEqual({ source: "local" });
    expect(shoe.remaining()).toBe(50);
    expect(calls.length).toBe(before);
  });
});
