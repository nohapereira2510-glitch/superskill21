# superskill21: Blackjack Strategy Lab

An educational blackjack game and strategy simulator, built by a team of 12 Claude Code agents.
No real money. For learning and strategy testing only.

**First draft:** Play (Deck of Cards API cards, with an offline fallback deck), Simulate (millions of hands in a
Web Worker), Results (EV with confidence intervals, bankroll chart, strategy comparison) and Learn (basic
strategy chart and glossary), all in a glassmorphic UI.

## Run it locally
Needs Node 22.12 or later.
```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # 205 tests, including a 2M-hand house-edge benchmark
npm run build      # outputs dist/
```

## Deploy to Netlify
Settings come from `netlify.toml` (build `npm run build`, publish `dist`). Step-by-step instructions for
connecting the repo or dragging `dist/` in are in [docs/specs/platform/deploy-runbook.md](docs/specs/platform/deploy-runbook.md).

## The team
Open Claude Code in this repo. You're talking to **Vera**, the orchestrator, who runs the other 11 agents for you.
- Roster and how to talk to them: [docs/agents/README.md](docs/agents/README.md)
- Teach an agent: add files to `knowledge/<agent-name>/` ([knowledge/README.md](knowledge/README.md))
- Specs the team wrote: [docs/specs/](docs/specs/) · QA report: [docs/specs/qa/release-readiness-2026-12-02.md](docs/specs/qa/release-readiness-2026-12-02.md)
- Research: [Deck of Cards API](docs/deck-of-cards-api.md) · [Blackjack lab plan](docs/blackjack-plan.md)
- Team conventions: [CLAUDE.md](CLAUDE.md)
