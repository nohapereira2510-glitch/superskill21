/**
 * Counter: an observer of GameEvents (counting.md §2, EC-19, EC-37, EC-45).
 * Tags `cardDealt` and `holeCardRevealed`; resets on `shuffle` (mid-round: then adds
 * the tags of `seenOnTable`). An unrevealed hole card counts as still in the shoe.
 */
import { DEFAULT_COUNT_OPTIONS, type CountState, type CreateCounterFn } from "@/engine/types";
import { decksRemainingOf, roundTrueCount } from "./true-count";

export const createCounter: CreateCounterFn = (system, rules, options = DEFAULT_COUNT_OPTIONS) => {
  const initial = system.initialRunningCount(rules);
  let rc = initial;
  let remaining = rules.decks * 52;
  let holePending = false;
  return {
    observe(event, shoeRemaining) {
      remaining = shoeRemaining;
      switch (event.type) {
        case "shuffle":
          rc = initial;
          if (event.midRound) for (const c of event.seenOnTable) rc += system.tag(c);
          else holePending = false;
          break;
        case "roundStarted":
          holePending = false;
          break;
        case "cardDealt":
          rc += system.tag(event.card);
          break;
        case "holeCardDealt":
          holePending = true;
          break;
        case "holeCardRevealed":
          rc += system.tag(event.card);
          holePending = false;
          break;
        default:
          break;
      }
    },
    state(): CountState {
      const decksRemaining = decksRemainingOf(remaining + (holePending ? 1 : 0), options.decksEstimate);
      const rawTrueCount = rc / decksRemaining;
      return {
        system: system.id,
        runningCount: rc,
        rawTrueCount,
        trueCount: roundTrueCount(rawTrueCount, options.tcRounding),
        decksRemaining,
      };
    },
  };
};
