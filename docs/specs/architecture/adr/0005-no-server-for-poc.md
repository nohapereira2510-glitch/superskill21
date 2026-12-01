# 0005. No server for the POC
Date: 2026-12-01 · Status: accepted

## Context
Hosting is Netlify only. Play mode calls a public CORS-enabled API from the browser; simulation runs in a worker.
Nothing needs secrets, persistence across devices, or shared data.

## Decision
Ship a static SPA: `npm run build`, publish `dist`, Node ≥ 22.12 for the build. No Netlify Functions, Blobs,
database, accounts or environment variables. Optional `localStorage` for UI preferences only.

## Alternatives
- Netlify Functions as an API proxy or cache: adds latency and a failure point with no benefit (API is CORS `*`).
- Netlify Blobs for saved/shared results: a real feature, but not in the POC scope. Needs a new ADR if requested.

## Consequences
- Trivial deploys and rollbacks (Skye), zero running cost, nothing to secure.
- No cross-device history or sharing. Results are lost on reload unless Remy persists them locally.
- If the Deck of Cards API is down, play mode falls back to LocalShoe (ADR 0006) and the app still works.
