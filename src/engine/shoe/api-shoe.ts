/**
 * ApiShoe: the ONLY module that calls fetch (ADR 0004, ADR 0006).
 *
 * - createApiShoe: `new/shuffle/?deck_count=N` then one `<id>/draw/?count=<total>` loads the
 *   whole shuffled shoe into memory. The Shoe interface stays synchronous.
 * - After each load it prefetches the next order (`<id>/shuffle/` + draw all) so the next
 *   between-rounds shuffle() is a synchronous swap.
 * - If the prefetch is not ready or failed (timeout, success:false, 404 expired deck, network)
 *   shuffle() shuffles locally with the fallback Rand and reports `fallbackReason`.
 * - Mid-round exhaustion (keepOut given) always reshuffles the discards locally.
 * - Never uses piles. Never used by the simulator.
 */
import { CARD_BY_ID, isCardCode, cardWithImage, cardId } from "../cards";
import { shuffleInPlace } from "../rng";
import type { Card, CardCode, CreateApiShoeFn, Rand, RuleSet, Shoe, ShoeSource, ShuffleInfo } from "../types";
import { standardComposition } from "./id-shoe";
import { createLocalShoe } from "./local-shoe";

export const DECK_API_BASE = "https://deckofcardsapi.com/api/deck/";
export const DEFAULT_API_TIMEOUT_MS = 3000;

type FetchFn = typeof fetch;

class DeckMissingError extends Error {}

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** Minimal typed client for the two endpoints we use. */
class DeckApiClient {
  constructor(
    private readonly fetchFn: FetchFn,
    private readonly timeoutMs: number,
  ) {}

  private async getJson(path: string): Promise<Record<string, unknown>> {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error(`Deck of Cards API timed out after ${this.timeoutMs} ms`));
      }, this.timeoutMs);
    });
    try {
      const request = (async () => {
        const res = await this.fetchFn(DECK_API_BASE + path, { signal: controller.signal });
        let body: unknown = null;
        try {
          body = await res.json();
        } catch {
          body = null;
        }
        if (res.status === 404) {
          const msg = isRecord(body) && typeof body.error === "string" ? body.error : "Not found";
          throw new DeckMissingError(`Deck of Cards API 404: ${msg}`);
        }
        if (!isRecord(body)) throw new Error(`Deck of Cards API returned HTTP ${res.status} without JSON`);
        // Always check `success`: some errors come back with HTTP 200.
        if (body.success !== true) {
          const msg = typeof body.error === "string" ? body.error : `HTTP ${res.status}`;
          throw new Error(`Deck of Cards API error: ${msg}`);
        }
        return body;
      })();
      return await Promise.race([request, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  async newDeck(decks: number): Promise<string> {
    const body = await this.getJson(`new/shuffle/?deck_count=${decks}`);
    if (typeof body.deck_id !== "string" || body.deck_id.length === 0) throw new Error("Deck of Cards API: missing deck_id");
    return body.deck_id;
  }

  async reshuffle(deckId: string): Promise<void> {
    await this.getJson(`${encodeURIComponent(deckId)}/shuffle/`);
  }

  /** Draw exactly `count` cards (always the whole shoe, so no overdraw is possible). */
  async drawAll(deckId: string, count: number, decks: number): Promise<Card[]> {
    const body = await this.getJson(`${encodeURIComponent(deckId)}/draw/?count=${count}`);
    return parseCards(body.cards, count, decks);
  }
}

/** Validate the API's card list: exact length, known codes, no code more than `decks` times. */
function parseCards(raw: unknown, expected: number, decks: number): Card[] {
  if (!Array.isArray(raw)) throw new Error("Deck of Cards API: cards is not an array");
  if (raw.length !== expected) throw new Error(`Deck of Cards API: expected ${expected} cards, got ${raw.length}`);
  const seen = new Map<CardCode, number>();
  const out: Card[] = [];
  for (const item of raw as unknown[]) {
    if (!isRecord(item) || !isCardCode(item.code)) throw new Error("Deck of Cards API: invalid card");
    const code = item.code;
    const n = (seen.get(code) ?? 0) + 1;
    if (n > decks) throw new Error(`Deck of Cards API: card ${code} appears more than ${decks} times`);
    seen.set(code, n);
    const image = typeof item.image === "string" && item.image.startsWith("https://") ? item.image : CARD_BY_ID[cardId(code)]!.image;
    out.push(cardWithImage(code, image));
  }
  return out;
}

type Prefetch =
  | { readonly status: "pending"; readonly promise: Promise<void> }
  | { readonly status: "ready"; readonly cards: Card[] }
  | { readonly status: "failed"; readonly reason: string };

/** Exported for tests (prefetchSettled). Use createApiShoe to build one. */
export class ApiShoe implements Shoe {
  private buffer: Card[];
  private pos = 0;
  private currentSource: ShoeSource = "api";
  private prefetch: Prefetch | null = null;
  private readonly cutIndex: number;
  private readonly totalCards: number;

  constructor(
    private readonly rules: RuleSet,
    private readonly fallbackRand: Rand,
    private readonly client: DeckApiClient,
    private deckId: string | null,
    cards: Card[],
  ) {
    this.buffer = cards;
    this.totalCards = rules.decks * 52;
    this.cutIndex = Math.round(rules.penetration * this.totalCards);
  }

  /** Where the cards currently being dealt came from. */
  get source(): ShoeSource {
    return this.currentSource;
  }

  draw(): Card {
    const card = this.buffer[this.pos];
    if (card === undefined) throw new Error("draw() on an empty shoe (the engine must reshuffle first)");
    this.pos++;
    return card;
  }

  remaining(): number {
    return this.buffer.length - this.pos;
  }

  total(): number {
    return this.totalCards;
  }

  needsShuffle(): boolean {
    return this.totalCards - this.remaining() >= this.cutIndex;
  }

  shuffle(keepOut?: readonly Card[]): ShuffleInfo {
    if (keepOut && keepOut.length > 0) {
      // Mid-round exhaustion: discards only, locally, no network (ADR 0006).
      this.loadLocal(keepOut);
      return { source: "local" };
    }
    const p = this.prefetch;
    if (p?.status === "ready") {
      this.buffer = p.cards;
      this.pos = 0;
      this.currentSource = "api";
      this.prefetch = null;
      this.startPrefetch();
      return { source: "api" };
    }
    const reason = p === null ? "No API shoe was prefetched" : p.status === "pending" ? "The next API shoe was still loading" : p.reason;
    this.loadLocal([]);
    if (p === null || p.status === "failed") this.startPrefetch();
    return { source: "local", fallbackReason: reason };
  }

  /** Resolves when the current prefetch (if any) has settled. For tests. */
  async prefetchSettled(): Promise<void> {
    while (this.prefetch?.status === "pending") await this.prefetch.promise;
  }

  /** Kick off loading the next shoe order in the background. Never rejects. */
  startPrefetch(): void {
    const promise = this.fetchNextOrder().then(
      (cards) => {
        this.prefetch = { status: "ready", cards };
      },
      (e: unknown) => {
        this.prefetch = { status: "failed", reason: errorMessage(e) };
      },
    );
    this.prefetch = { status: "pending", promise };
  }

  private async fetchNextOrder(): Promise<Card[]> {
    const decks = this.rules.decks;
    if (this.deckId !== null) {
      try {
        await this.client.reshuffle(this.deckId);
        return await this.client.drawAll(this.deckId, this.totalCards, decks);
      } catch (e) {
        if (!(e instanceof DeckMissingError)) throw e;
        this.deckId = null; // expired deck: create a new one below
      }
    }
    const id = await this.client.newDeck(decks);
    this.deckId = id;
    return this.client.drawAll(id, this.totalCards, decks);
  }

  private loadLocal(keepOut: readonly Card[]): void {
    const counts = new Map<CardCode, number>();
    for (const c of keepOut) counts.set(c.code, (counts.get(c.code) ?? 0) + 1);
    const cards: Card[] = [];
    for (const id of standardComposition(this.rules.decks)) {
      const card = CARD_BY_ID[id]!;
      const k = counts.get(card.code) ?? 0;
      if (k > 0) counts.set(card.code, k - 1);
      else cards.push(card);
    }
    shuffleInPlace<Card, Card[]>(cards, this.fallbackRand);
    this.buffer = cards;
    this.pos = 0;
    this.currentSource = "local";
  }
}

/**
 * Load a full shuffled shoe from the Deck of Cards API. Resolves (never rejects): if the
 * first load fails, it returns a LocalShoe and `fallbackReason` so the game still starts.
 */
export const createApiShoe: CreateApiShoeFn = async (rules, fallbackRand, options) => {
  const fetchFn: FetchFn = options?.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
  const client = new DeckApiClient(fetchFn, options?.timeoutMs ?? DEFAULT_API_TIMEOUT_MS);
  try {
    const total = rules.decks * 52;
    const deckId = await client.newDeck(rules.decks);
    const cards = await client.drawAll(deckId, total, rules.decks);
    const shoe = new ApiShoe(rules, fallbackRand, client, deckId, cards);
    shoe.startPrefetch();
    return { shoe };
  } catch (e) {
    return { shoe: createLocalShoe(rules, fallbackRand), fallbackReason: errorMessage(e) };
  }
};
