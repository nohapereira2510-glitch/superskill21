# Release readiness: first draft (2026-12-02)

**Owner:** Quinn · **Commit:** 7b36ee8 (working branch, clean tree) · **Env:** this container, Node 22, `vite preview` on :4173, Playwright Chromium headless, 1440×900 and 390×844.
deckofcardsapi.com is unreachable from here, so play mode always ran on the offline deck. That is expected, and it means US-004's "API reachable" path was **not** verified in a browser.

## Verdict: SHIP the first draft, with a waiver for US-008
No critical or major bugs. The rules, payouts, simulator and benchmark all check out. The strict gate
("all Must stories pass") is **not** fully met: US-008 is missing three results fields (bug 0001,
minor). If Vera or the user accept that gap for this first deploy, it's a ship. If they don't, it's a
don't-ship until 0001 is fixed (a small change: the data is already computed).

## 1. Build and test (from a clean `npm ci`)
| Check | Result |
|---|---|
| `npm ci` | pass |
| `npm run typecheck` | pass (0 errors) |
| `npm test` | pass: 12 files, **201 passed, 2 skipped**. The 2 skipped are the FULL 10M benchmarks (`BENCH=full`), skipped by design. The FAST 2M benchmark is in the run and passed. (Kai reported 198; there are now 201.) |
| `npm run build` | pass. Warning: chunks over 500 kB minified |
| Initial JS (gzip) | **199.67 kB against a 200 kB budget: passes, with only 0.33 kB of headroom.** Results chunk 133.5 kB gzip (lazy-loaded) |
| `dist/_redirects` present, `netlify.toml` SPA redirect and headers | present and consistent with the runbook. The app uses tab state, not URL routes, so refreshing on a deep link isn't really exercised. `/simulate` returns 200 on preview |

## 2. Browser checks (Playwright, scratchpad scripts, not in the repo)
| Check | 1440×900 | 390×844 |
|---|---|---|
| No page errors | pass (0) | pass (0) |
| Console errors | only the expected `ERR_TUNNEL_CONNECTION_FAILED` for `deckofcardsapi.com/api/deck/new/shuffle/?deck_count=6` | same |
| Fallback banner ("Card service unavailable. Switched to the offline deck…") | pass | pass |
| Full hand by keyboard only (1 = chip, N = deal, X = decline insurance, S = stand) | pass, outcome announced | pass (an insurance prompt came up and X worked) |
| Double by keyboard (D) | pass: one card, turn ended, +2 on a 1-unit win | pass |
| Split by keyboard (P) | pass: "Hand 1 of 2 / Hand 2 of 2". At 390 the split was A,A: one card each, then the hand ended | pass |
| 100k-hand sim finishes, Results shows EV with a CI | pass: 100,000 hands in about 0.1 s. "+0.09 units per 100 hands (95% CI −0.61 to +0.80)", SD 1.139 | not run (1440 only) |
| UI responsive during a run (tab switch) | pass | n/a |
| Cancel stops within 1 s, partial not shown as final | pass: 411 ms on a 5M run, labeled "Partial: 1,850,000 of 5,000,000 hands" | n/a |
| Same seed gives identical results | pass (seed 424242, two runs identical) | n/a |
| Invalid seed disables Run | pass (`disabled` and `aria-disabled`) | n/a |
| Compare 3 strategies (flat basic, Hi-Lo spread, Martingale) | works through 3 sequential runs; see deviations and bug 0001 | n/a |
| Betting-systems callout (US-012) | shown | n/a |
| Learn grid renders | pass (100 cells) | pass |
| Theme toggle | pass (`dark` class toggles) | pass |
| Reduced-motion emulation: hand playable | pass, no errors | not run |
| Bet above the table max (500) | blocked, announced "The table maximum is 500 units." | n/a |

## 3. Manual accessibility pass (no axe available, and no dependencies may be added)
| Check | Result |
|---|---|
| Skip link is the first Tab stop | pass |
| Tab order is logical, focus ring visible on every stop sampled (14 stops) | pass at both widths |
| Buttons, tabs and radios without an accessible name | none found |
| Polite live region exists (`data-testid=announcer`), events announced | pass |
| Disabled actions use `aria-disabled` (stay focusable) | pass for Run; action buttons per the ActionButton contract |
| axe, contrast sampling, screen reader, 44px touch targets, Lighthouse | **NOT DONE** (no tooling here). Iris and Quinn should do these on the Netlify deploy preview |

## 4. Must stories
| Story | Status | Evidence / notes |
|---|---|---|
| US-001 Play a hand | pass | browser hands. Payouts, peek, S17 and 3:2 come from Kai's unit tests (step.test.ts, score.test.ts). Bankroll showed 1,000.5 after a 1-unit blackjack (3:2 kept as a decimal). "Deal disabled when bankroll < bet" wasn't reached: the chips stop you from betting over the bankroll |
| US-002 Double and split | pass | browser D and P. Split aces one card each, 21 pays 1:1, DAS, and no double on 3 cards: unit tests EC-06, EC-27, EC-30, EC-31, EC-34 |
| US-003 Late surrender | pass (unit tests) | EC-17 and the surrender tests. No surrender was triggered in the browser |
| US-004 API fallback | partial verification | fallback path verified in the browser. Success, 404 → new deck, timeout, and reshuffle are covered only by api-shoe.test.ts with a mocked fetch. **Re-check with the real API on the deploy preview** |
| US-005 Keyboard play | pass | keys follow Juno's spec (N deal, H, S, D double, P, R, I/X), not the backlog's ASSUMPTION (D deal, B double). Morgan should update the backlog |
| US-006 Disclaimer | pass | footer disclaimer on every screen. No currency symbols, "win big" or "guaranteed". Copy nit in bug 0002 |
| US-007 Sim in a Web Worker | pass | 100k EV/100 CI [−0.61, +0.80] contains the −0.35 benchmark. FAST benchmark passes. Hands are presets only (100k / 1M / 5M); 5M is above the backlog's 1k–1M ASSUMPTION |
| US-008 Compare strategies | **partial** | all 3 strategies are available and compared across runs, with EV/100 ± CI, EV per unit and rates. Missing: total wagered, net units, Martingale cap hits (bug 0001). The strategies are compared through sequential runs rather than being selected together (deviation, for Morgan) |

## 5. Open bugs
| # | Title | Severity | Owner |
|---|---|---|---|
| [0001](bugs/0001-results-missing-wagered-net-cap-hits.md) | Results missing total wagered, net units, cap hits (US-008) | minor (fails a Must AC) | Remy + Kai |
| [0002](bugs/0002-results-basic-strategy-gains-copy.md) | "Perfect basic strategy gains…" on a positive sample | minor | Remy (Juno for wording) |
| [0003](bugs/0003-units-pluralization.md) | "1 units" pluralization | trivial | Remy |

## 6. Spec deviations for Morgan (not bugs)
- Shortcut letters: the backlog says D = Deal and B = Double. The build and Juno's spec use N = Deal and D = Double.
- US-008: comparison through session runs (up to 6), not by selecting several strategies in one run.
- US-007: a 5M preset sits outside the 1k–1M range (ASSUMPTION). No free-entry hand count, so "out of range → Run disabled" can't happen.

## 7. To do on the Netlify deploy preview (deploy-verification)
`/version.json` shows the commit · a real Deck of Cards API hand with card images · `/assets/*` sent with `immutable` and index.html not · CSP report-only shows no violations after a hand and a sim · Lighthouse mobile · axe and contrast in light and dark.
