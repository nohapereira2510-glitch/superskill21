import type { Card, HandValue, ScoreHandFn } from "./types";

/**
 * Score a set of cards. An ace counts 11 when that does not bust (soft);
 * a natural is exactly two cards totalling 21 on an unsplit hand.
 */
export const scoreHand: ScoreHandFn = (cards: readonly Card[], fromSplit = false): HandValue => {
  let hard = 0;
  let aces = 0;
  for (const c of cards) {
    hard += c.points;
    if (c.points === 1) aces++;
  }
  const soft = aces > 0 && hard + 10 <= 21;
  const total = soft ? hard + 10 : hard;
  return {
    total,
    soft,
    bust: total > 21,
    blackjack: !fromSplit && cards.length === 2 && total === 21,
  };
};
