import type { GameState, InitialStateFn } from "./types";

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

/**
 * True when the next `deal` will reshuffle first (cut card reached, rules.md §2 step 0).
 * The play-mode HUD should show the post-shuffle count (RC reset) for the bet decision,
 * because the shuffle happens inside the deal command. The simulator shuffles before betting.
 */
export function shuffleDue(state: GameState): boolean {
  const { remaining, total } = state.shoe;
  return total - remaining >= Math.round(state.rules.penetration * total);
}
