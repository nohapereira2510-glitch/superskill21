/**
 * Plain-language reasons for a disabled action (microcopy action.disabled.*).
 * Whether an action is enabled ALWAYS comes from state.legalActions; this only explains it.
 */
import type { Action, GameState } from "@/engine/types";

export function disabledReason(state: GameState, action: Action): string {
  if (state.phase === "insurance") return "Choose insurance first.";
  if (state.phase !== "playerTurn") return "Wait for your turn.";
  const hand = state.hands[state.activeHandIndex];
  if (!hand) return "Wait for your turn.";
  const two = hand.cards.length === 2;
  const r = state.rules;
  switch (action) {
    case "hit":
      return hand.splitAces ? "Split aces get one card each." : "Your hand is already at 21.";
    case "stand":
      return "Wait for your turn.";
    case "double":
      if (hand.splitAces) return "Split aces get one card each.";
      if (!two) return "Double is only allowed on your first two cards.";
      if (hand.fromSplit && !r.doubleAfterSplit) return "These rules don't allow doubling after a split.";
      if (r.doubleOn !== "any2") return "These rules allow doubling only on 9, 10 or 11.";
      return "Not enough practice units to double.";
    case "split": {
      const [a, b] = hand.cards;
      if (!two || !a || !b || a.points !== b.points) return "Split needs two cards of the same rank.";
      if (state.hands.length >= r.maxSplitHands) return `You've reached the maximum of ${r.maxSplitHands} hands.`;
      if (hand.splitAces && !r.resplitAces) return "These rules don't allow re-splitting aces.";
      return "Not enough practice units to split.";
    }
    case "surrender":
      if (r.surrender === "none") return "Surrender is off in these rules.";
      return "Surrender is only allowed as your first decision.";
    default: {
      const never: never = action;
      return never;
    }
  }
}

export const ACTION_LABEL: Record<Action, string> = {
  hit: "Hit",
  stand: "Stand",
  double: "Double",
  split: "Split",
  surrender: "Surrender",
};

export const ACTION_KEY: Record<Action, string> = { hit: "H", stand: "S", double: "D", split: "P", surrender: "R" };
