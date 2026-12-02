/** Test helpers: scripted games on a stacked shoe. Not exported from the barrel. */
import { parseCards } from "./cards";
import { createGame } from "./game";
import { createStackedShoe } from "./shoe/local-shoe";
import { DEFAULT_RULES, type GameCommand, type GameEvent, type Game, type RuleSet, type Shoe } from "./types";

export interface Scripted {
  readonly game: Game;
  readonly shoe: Shoe;
  readonly events: GameEvent[];
  /** Dispatch commands in order; throws if any is rejected. */
  run(...commands: GameCommand[]): void;
}

/** Cards are dealt in the spec order: player 1, dealer up, player 2, hole, then draws. */
export function scripted(spec: string, rules: Partial<RuleSet> = {}, bankroll = 1000): Scripted {
  const shoe = createStackedShoe(parseCards(spec));
  const game = createGame({ rules: { ...DEFAULT_RULES, ...rules }, shoe, bankroll });
  const events: GameEvent[] = [];
  game.subscribe((_s, ev) => events.push(...ev));
  return {
    game,
    shoe,
    events,
    run(...commands) {
      for (const c of commands) {
        const r = game.dispatch(c);
        if (!r.ok) throw new Error(`${JSON.stringify(c)} rejected: ${r.error.code} ${r.error.message}`);
      }
    },
  };
}

export const deal = (bet = 1): GameCommand => ({ type: "deal", bet });
export const act = (action: "hit" | "stand" | "double" | "split" | "surrender"): GameCommand => ({ type: "act", action });
export const insurance = (take: boolean): GameCommand => ({ type: "insurance", take });
