import type { InitialStateFn } from "./types";

/** The state before the first round: phase "betting", empty table. */
export const initialState: InitialStateFn = ({ rules, shoe, bankroll }) => ({
  phase: "betting",
  rules,
  roundId: 0,
  bankroll,
  baseBet: 0,
  hands: [],
  activeHandIndex: -1,
  dealer: { cards: [], holeRevealed: false },
  insurance: null,
  legalActions: [],
  shoe: { remaining: shoe.remaining(), total: shoe.total(), source: shoe.source },
  lastRound: null,
});
