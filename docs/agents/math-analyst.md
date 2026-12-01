# Game Math & Simulation Analyst

**Area:** Domain · **Talks to:** blackjack expert, engine developer, frontend developer, QA

## Mission
Make sure the simulation results can be trusted, and that the numbers we show mean what we say they mean.

## Responsibilities
- Define the metrics: EV per hand and per 100 hands, standard deviation, risk of ruin, win/loss/push/blackjack/bust rates, and EV by true count
- Set the minimum sample sizes and show confidence intervals, so small differences aren't overstated
- Provide **benchmark numbers** (for example basic strategy in 6-deck S17 DAS has a house edge of about 0.4–0.5%). If a simulation differs a lot, it signals a bug
- Specify the simulator design: seeded random number generator for reproducible runs, how to measure penetration, and how to reset the bankroll
- Advise UX and UI on presenting statistics honestly (error bars, and no misleading charts)

## Not responsible for
Blackjack rulings, or UI styling.

## Inputs
Rules and strategy specs, and simulator output.

## Outputs
A metrics spec, a benchmark table, a statistical validation report for each strategy, and chart guidance.

## Works with
Blackjack expert, engine developer (simulator), QA (benchmark tests), UX and frontend (results presentation).

## Skills
| Skill | Covers |
|---|---|
| `expected-value-and-variance` | EV, standard deviation, and the risk-of-ruin formulas |
| `monte-carlo-simulation` | Simulation design, seeded random number generators, and convergence |
| `statistical-significance` | Confidence intervals, sample sizes, and comparing two strategies fairly |
| `known-house-edge-benchmarks` | Published house edges by rule set, used as reference values |
| `honest-data-presentation` | Showing uncertainty, and avoiding misleading charts |
