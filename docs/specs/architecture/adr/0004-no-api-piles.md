# 0004. No API piles; hands are tracked locally
Date: 2026-12-01 · Status: accepted

## Context
The Deck of Cards API offers piles, but with `deck_count > 1` adding to a pile silently ignores codes still in the
stack and still returns `success: true` (from the server source). Overdraw returns `success:false` yet empties the deck.

## Decision
Never use piles. Player and dealer hands live only in `GameState`. The API is used only to create a shuffled shoe,
reshuffle it, and draw. Draw counts never exceed the known `remaining`.

## Alternatives
- Piles for hands/discards: silently wrong with 6-deck shoes; extra round trips per action.
- Single-deck shoes so piles work: breaks the rule variations we need to study.

## Consequences
- Fewer API calls and no silent corruption.
- Discards are implicit: a reshuffle (`<id>/shuffle/`) returns every card.
- The UI and counter work from engine state/events, identical in both shoe modes.
