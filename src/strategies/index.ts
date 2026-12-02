/**
 * Strategy registries for the UI pickers and the simulator. Strategies are referenced
 * by id across the worker boundary (SimConfig.strategyId / betStrategyId).
 */
import type { CountSystem, CountSystemId } from "@/engine/types";
import { HILO_SPREAD_BET } from "./betting/count-spread";
import type { BetStrategyEntry } from "./betting/define";
import { FLAT_BET } from "./betting/flat";
import { MARTINGALE_BET } from "./betting/martingale";
import { DALEMBERT_BET, ONE_THREE_TWO_SIX_BET, PAROLI_BET } from "./betting/progressions";
import { HI_LO } from "./counting/hi-lo";
import { BASIC_STRATEGY } from "./play/basic";
import type { PlayStrategyEntry } from "./play/decider";
import { HILO_STRATEGY } from "./play/hilo";
import { MIMIC_DEALER_STRATEGY } from "./play/mimic-dealer";
import { NEVER_BUST_STRATEGY } from "./play/never-bust";

export type { PlayStrategyEntry, FastDecider } from "./play/decider";
export type { BetStrategyEntry } from "./betting/define";
export { BASIC_STRATEGY, basicDecide, createBasicDecider } from "./play/basic";
export { HILO_STRATEGY, createHiLoDecider } from "./play/hilo";
export { NEVER_BUST_STRATEGY } from "./play/never-bust";
export { MIMIC_DEALER_STRATEGY } from "./play/mimic-dealer";
export { compileTables, type CompiledTables } from "./play/basic-tables";
export { DEVIATIONS, type Deviation } from "./play/deviations";
export { FLAT_BET } from "./betting/flat";
export { HILO_SPREAD_BET, DEFAULT_SPREAD, createSpreadBet, spreadUnits, type SpreadStep } from "./betting/count-spread";
export { MARTINGALE_BET, createMartingalePolicy, type MartingaleOnCap, type MartingalePolicy } from "./betting/martingale";
export {
  PAROLI_BET,
  ONE_THREE_TWO_SIX_BET,
  DALEMBERT_BET,
  createParoliPolicy,
  createOneThreeTwoSixPolicy,
  createDAlembertPolicy,
} from "./betting/progressions";
export { HI_LO, hiLoTag } from "./counting/hi-lo";
export { createCounter } from "./counting/counter";
export { decksRemainingOf, roundTrueCount } from "./counting/true-count";

/** Playing strategies, in UI order. */
export const PLAY_STRATEGIES: readonly PlayStrategyEntry[] = Object.freeze([
  BASIC_STRATEGY,
  NEVER_BUST_STRATEGY,
  MIMIC_DEALER_STRATEGY,
  HILO_STRATEGY,
]);

/** Betting systems, in UI order. */
export const BET_STRATEGIES: readonly BetStrategyEntry[] = Object.freeze([
  FLAT_BET,
  HILO_SPREAD_BET,
  MARTINGALE_BET,
  PAROLI_BET,
  ONE_THREE_TWO_SIX_BET,
  DALEMBERT_BET,
]);

export const COUNT_SYSTEMS: readonly CountSystem[] = Object.freeze([HI_LO]);

export function getPlayStrategy(id: string): PlayStrategyEntry | undefined {
  return PLAY_STRATEGIES.find((s) => s.id === id);
}

export function getBetStrategy(id: string): BetStrategyEntry | undefined {
  return BET_STRATEGIES.find((s) => s.id === id);
}

export function getCountSystem(id: CountSystemId | string): CountSystem | undefined {
  return COUNT_SYSTEMS.find((s) => s.id === id);
}
