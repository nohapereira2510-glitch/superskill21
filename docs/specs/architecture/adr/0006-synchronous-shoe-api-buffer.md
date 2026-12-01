# 0006. Synchronous Shoe; ApiShoe buffers the whole shoe from the API
Date: 2026-12-01 · Status: accepted (architect-owned contract change; does not change a locked decision)

## Context
The starting contract had `draw(): Promise<Card> | Card`. An engine that may or may not await forces either two code
paths (async for play, sync for sim) or an async simulator (slow). Per-card API calls also add 100–300 ms per card and
make the deal feel laggy.

## Decision
`Shoe` is synchronous: `draw(): Card`, `shuffle(): ShuffleInfo`. `createApiShoe(...)` is async once: it creates a
shuffled `deck_count=N` deck and draws all `N × 52` cards in one request, then deals from memory. After each shuffle it
prefetches the next order (`<id>/shuffle/` + `draw/?count=<total>`) so the next `shuffle()` is a synchronous swap. If
the prefetch is missing or failed (3 s timeout, `success:false`, 404 expired deck, network), it shuffles locally with
the fallback `Rand` and returns `fallbackReason`; the engine emits `shoeFallback`. If the first load fails,
`createApiShoe` resolves with a LocalShoe plus `fallbackReason`.
Mid-round exhaustion (rare: deep penetration, small shoes, many splits), per Lou's rules.md and EC-37: before each draw
the engine checks `remaining() === 0`; if so it calls `shuffle(cardsOnTable)`. The shoe rebuilds itself **without** the
cards still on the table (discards only) and shuffles locally (ApiShoe too: no network mid-round). The engine emits
`shuffle` with `midRound: true` and `seenOnTable` (face-up cards only), so the counter can set RC = sum of their tags.
`draw()` on an empty shoe is a programming error and throws.

## Alternatives
- Async engine everywhere: simulator throughput collapses (await per card).
- Two engines (async play, sync sim): duplicated rules, guaranteed drift.
- Per-round API batches: unknown card count per round (hits, splits) means extra round trips anyway.

## Consequences
- One engine path; play mode deals instantly after the shoe loads. 2 API calls per shoe instead of ~1 per card.
- Cards still come from the API (order and images), satisfying the locked "API in play mode" decision.
- The API's server-side `remaining` is 0 after loading; we track `remaining` locally (fine, since we never use piles).
- Quinn tests the mid-round reshuffle path with a tiny shoe (EC-37), including the count reset.
