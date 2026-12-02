import { initialState } from "./state";
import { step } from "./step";
import type { CreateGameFn, GameEvent, GameState } from "./types";

/**
 * Stateful wrapper around `step`, shaped for React's useSyncExternalStore:
 * getState() returns the same reference until a dispatch succeeds.
 */
export const createGame: CreateGameFn = (options) => {
  let state: GameState = initialState(options);
  const listeners = new Set<(state: GameState, events: readonly GameEvent[]) => void>();
  return {
    getState: () => state,
    dispatch(command) {
      const result = step(state, command, options.shoe);
      if (result.ok) {
        state = result.state;
        for (const listener of [...listeners]) listener(state, result.events);
      }
      return result;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
