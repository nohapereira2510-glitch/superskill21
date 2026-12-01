/**
 * Blackjack Strategy Lab: shared contracts.
 *
 * THIS FILE IS THE CONTRACT between the engine (Kai), the UI (Remy), the simulator
 * worker and the tests (Quinn). Owner: Atlas. Spec: docs/specs/architecture/.
 *
 * Change rules:
 *   - Any change to an exported type needs an ADR in docs/specs/architecture/adr/
 *     and a note to Kai, Remy and Quinn.
 *   - Types only, plus a few frozen constants (DEFAULT_RULES, RANKS, SUITS,
 *     ENGINE_VERSION). No logic lives here.
 *   - Pure TypeScript. No React, DOM, fetch or Node imports. This file must be
 *     importable from the engine, the strategies, the worker and the UI.
 *
 * Units: every amount of money is a plain `number` in units of the base bet
 * (1 = one table-minimum unit). The engine never rounds (3:2 on 1 unit = 1.5).
 */

/* ------------------------------------------------------------------------- */
/* Cards                                                                     */
/* ------------------------------------------------------------------------- */

/** Card ranks in Deck of Cards API code form. "0" means TEN (API convention). */
export const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "0", "J", "Q", "K"] as const;
export type Rank = (typeof RANKS)[number];

/** Suits in API code form: Spades, Diamonds, Clubs, Hearts. */
export const SUITS = ["S", "D", "C", "H"] as const;
export type Suit = (typeof SUITS)[number];

/** Two-character API card code, for example "0H" (ten of hearts) or "AS". */
export type CardCode = `${Rank}${Suit}`;

/** Blackjack point value of a single card. Ace = 1 here; scoring adds 10 when soft. */
export type CardPoints = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/**
 * One playing card. Same shape for ApiShoe and LocalShoe, so the UI never
 * needs to know where a card came from.
 */
export interface Card {
  readonly code: CardCode;
  readonly rank: Rank;
  readonly suit: Suit;
  /** Ace = 1, 2-9 face value, 0/J/Q/K = 10. */
  readonly points: CardPoints;
  /**
   * PNG image URL. ApiShoe copies it from the API response. LocalShoe builds it
   * from the code (note the Ace of Diamonds special case: aceDiamonds.png).
   * The UI must render a readable fallback if the image fails to load.
   */
  readonly image: string;
}

/** Result of scoring a set of cards. Computed only by the engine's `scoreHand`. */
export interface HandValue {
  /** Best total that does not bust, or the hard total if every option busts. */
  readonly total: number;
  /** True when an ace is currently counted as 11. */
  readonly soft: boolean;
  /** True when the total is over 21. */
  readonly bust: boolean;
  /**
   * True only for exactly two cards totalling 21 on an UNSPLIT hand.
   * `scoreHand(cards)` cannot know about splits, so callers pass `fromSplit`.
   */
  readonly blackjack: boolean;
}

/* ------------------------------------------------------------------------- */
/* Rules                                                                     */
/* ------------------------------------------------------------------------- */

export type DoubleRule = "any2" | "9-11" | "10-11";
export type SurrenderRule = "none" | "late";

/**
 * Table rules. Every field changes either the house edge or the correct play,
 * so experiments need to vary them. Lou's docs/specs/rules/ is the authority on
 * semantics; this type is the authority on shape.
 */
export interface RuleSet {
  /** Number of 52-card decks in the shoe (1, 2, 6, 8 in the UI; API allows 1-20). */
  readonly decks: number;
  /**
   * Fraction of the shoe dealt before the cut card, 0 < p < 1 (0.75 = 75%).
   * The shoe needs a shuffle when remaining < (1 - penetration) * total.
   * Shuffles happen only between rounds.
   */
  readonly penetration: number;
  /** H17 when true, S17 when false. */
  readonly dealerHitsSoft17: boolean;
  /** Blackjack payout multiplier: 1.5 = 3:2, 1.2 = 6:5. */
  readonly blackjackPays: number;
  /** Which two-card totals may be doubled. */
  readonly doubleOn: DoubleRule;
  /** Double after split (DAS). */
  readonly doubleAfterSplit: boolean;
  /** Maximum total number of hands a round can be split into (4 = up to 3 splits). */
  readonly maxSplitHands: number;
  /** May split aces again if a split ace receives another ace. */
  readonly resplitAces: boolean;
  /** May hit split aces (normally each split ace gets exactly one card). */
  readonly hitSplitAces: boolean;
  /** Late surrender = forfeit half the stake on the first two cards, after the peek. */
  readonly surrender: SurrenderRule;
  /** Dealer checks for blackjack when showing an A or a 10-value (US style). */
  readonly dealerPeeks: boolean;
  /** Insurance is offered when the dealer shows an ace. */
  readonly insurance: boolean;
  /** Table minimum bet in units. */
  readonly tableMin: number;
  /** Table maximum bet in units. */
  readonly tableMax: number;
}

/** 6 decks, S17, 3:2, DAS, late surrender, peek, 75% penetration. */
export const DEFAULT_RULES: RuleSet = Object.freeze({
  decks: 6,
  penetration: 0.75,
  dealerHitsSoft17: false,
  blackjackPays: 1.5,
  doubleOn: "any2",
  doubleAfterSplit: true,
  maxSplitHands: 4,
  resplitAces: false,
  hitSplitAces: false,
  surrender: "late",
  dealerPeeks: true,
  insurance: true,
  tableMin: 1,
  tableMax: 100,
});

/** Bumped by Kai whenever engine behavior changes. Recorded in every SimResult. */
export const ENGINE_VERSION = "0.1.0";

/* ------------------------------------------------------------------------- */
/* Randomness and the shoe                                                   */
/* ------------------------------------------------------------------------- */

/**
 * A seeded random source returning a float in [0, 1). All randomness in the
 * engine, strategies and simulator flows from one injected Rand.
 * Math.random() is forbidden outside of seed generation in the UI.
 */
export type Rand = () => number;

export type ShoeSource = "api" | "local";

/** What a shuffle actually did. The engine turns this into `shuffle` / `shoeFallback` events. */
export interface ShuffleInfo {
  /** Where the new card order came from. */
  readonly source: ShoeSource;
  /** Set when an ApiShoe could not get a fresh order from the API and shuffled locally instead. */
  readonly fallbackReason?: string;
}

/**
 * The card source the engine talks to. SYNCHRONOUS by design (ADR 0006):
 * - LocalShoe: an in-memory array plus an index pointer, shuffled with Rand.
 * - ApiShoe: draws the whole shuffled shoe from the Deck of Cards API in one
 *   request, then deals from that buffer. It prefetches the next order in the
 *   background so `shuffle()` can stay synchronous; if the prefetch is not
 *   ready or failed, it shuffles locally and reports `fallbackReason`.
 *
 * Shoes are mutable objects (drawing advances a pointer). The engine is the
 * only caller of draw() and shuffle().
 */
export interface Shoe {
  readonly source: ShoeSource;
  /** Deal the next card. Throws ShoeExhaustedError only if truly empty (see ADR 0006). */
  draw(): Card;
  /** Cards left to deal. */
  remaining(): number;
  /** Cards in a full shoe (decks * 52). */
  total(): number;
  /** remaining() < (1 - penetration) * total(). Checked by the engine between rounds. */
  needsShuffle(): boolean;
  /** Put every card back and reshuffle. Synchronous for both implementations. */
  shuffle(): ShuffleInfo;
}

/** Returned by the async ApiShoe factory. Falls back to LocalShoe if the API is unreachable. */
export interface ShoeInit {
  readonly shoe: Shoe;
  /** Present when the API failed and `shoe` is a LocalShoe. The UI shows a quiet notice. */
  readonly fallbackReason?: string;
}

/* ------------------------------------------------------------------------- */
/* Hands, actions and game state                                             */
/* ------------------------------------------------------------------------- */

/** Player decisions on a hand. Insurance is a separate yes/no decision (see InsuranceCommand). */
export type Action = "hit" | "stand" | "double" | "split" | "surrender";

/** One player hand. A round starts with one hand; splits add more. */
export interface Hand {
  readonly cards: readonly Card[];
  /** Current stake on this hand (doubles to 2x the initial bet after a double). */
  readonly bet: number;
  readonly doubled: boolean;
  /** Created by a split. A two-card 21 on a split hand is NOT a blackjack. */
  readonly fromSplit: boolean;
  /** Created by splitting aces (one card only, unless rules.hitSplitAces). */
  readonly splitAces: boolean;
  readonly surrendered: boolean;
  /** No more actions on this hand (stood, busted, doubled, surrendered, 21, split aces). */
  readonly done: boolean;
}

export interface DealerHand {
  /** cards[0] is the up card, cards[1] the hole card. */
  readonly cards: readonly Card[];
  /** False until the hole card is revealed. The UI must not render cards[1] face up before this. */
  readonly holeRevealed: boolean;
}

/**
 * Resting phases: the phases in which the engine waits for a command.
 * Dealing, the peek, dealer play and settlement happen inside a single
 * dispatch and are visible to the UI only as events.
 */
export type Phase =
  | "betting" // waiting for a `deal` command (first round)
  | "insurance" // dealer shows an ace, waiting for an `insurance` command
  | "playerTurn" // waiting for an `act` command on hands[activeHandIndex]
  | "roundOver"; // round settled; `deal` starts the next round

export interface InsuranceState {
  /** Insurance stake is always half the initial bet in the POC. */
  readonly stake: number;
  readonly taken: boolean;
  /** Net result once resolved at the peek, otherwise null. */
  readonly net: number | null;
}

/** Full, serializable game state. The UI must be able to render from this alone. */
export interface GameState {
  readonly phase: Phase;
  readonly rules: RuleSet;
  /** Increments on every `deal`. 0 before the first round. */
  readonly roundId: number;
  /** Bankroll after all settled rounds and current stakes. Infinity = unlimited (sim default). */
  readonly bankroll: number;
  /** Initial bet of the current or last round. */
  readonly baseBet: number;
  readonly hands: readonly Hand[];
  /** Index into `hands` of the hand awaiting an action, or -1 when no hand is active. */
  readonly activeHandIndex: number;
  readonly dealer: DealerHand;
  /** Null when insurance was not offered this round. */
  readonly insurance: InsuranceState | null;
  /** Legal actions for the active hand. Empty outside `playerTurn`. Single source of truth. */
  readonly legalActions: readonly Action[];
  /** Snapshot of the shoe, for the UI (penetration meter) and the counter (decks remaining). */
  readonly shoe: { readonly remaining: number; readonly total: number; readonly source: ShoeSource };
  /** Settlement of the most recent finished round, or null before the first one. */
  readonly lastRound: RoundResult | null;
}

/* ------------------------------------------------------------------------- */
/* Commands (UI or simulator -> engine)                                      */
/* ------------------------------------------------------------------------- */

/** Start a round with this initial bet. Legal in `betting` and `roundOver`. */
export interface DealCommand {
  readonly type: "deal";
  readonly bet: number;
}
/** Answer the insurance offer. Legal only in `insurance`. Even money = taking insurance on a blackjack. */
export interface InsuranceCommand {
  readonly type: "insurance";
  readonly take: boolean;
}
/** Act on the active hand. Legal only in `playerTurn` and only if listed in `legalActions`. */
export interface ActCommand {
  readonly type: "act";
  readonly action: Action;
}

export type GameCommand = DealCommand | InsuranceCommand | ActCommand;

export type GameErrorCode =
  | "WRONG_PHASE" // command not valid in the current phase
  | "ILLEGAL_ACTION" // action not in legalActions
  | "INVALID_BET" // not a finite number within [tableMin, tableMax]
  | "INSUFFICIENT_BANKROLL"; // cannot cover the bet, double, split or insurance

/** A rejected command. The state is unchanged and no events are emitted. */
export interface GameError {
  readonly code: GameErrorCode;
  readonly message: string;
}

/* ------------------------------------------------------------------------- */
/* Events (engine -> UI, counter, stats, screen-reader announcer)            */
/* ------------------------------------------------------------------------- */

export type HandOutcome = "blackjack" | "win" | "push" | "loss" | "surrender";

/** Why a hand stopped taking actions. */
export type HandDoneReason =
  | "stand"
  | "bust"
  | "doubled"
  | "twentyOne"
  | "blackjack"
  | "splitAces"
  | "surrender"
  | "dealerBlackjack";

/**
 * Everything that happened inside one dispatch, in order. State is the truth;
 * events exist for animation, counting and announcements. Adding a variant is
 * an interface change (ADR + notify Remy and Quinn).
 */
export type GameEvent =
  /** Emitted before roundStarted when the shoe hit the cut card. Counters reset here. */
  | { readonly type: "shuffle"; readonly source: ShoeSource; readonly cards: number }
  /** The ApiShoe could not reach the API and dealt from a local shuffle instead. */
  | { readonly type: "shoeFallback"; readonly reason: string }
  | { readonly type: "roundStarted"; readonly roundId: number; readonly bet: number }
  /** A face-up card. Counters tag these. */
  | { readonly type: "cardDealt"; readonly to: "player"; readonly handIndex: number; readonly card: Card }
  | { readonly type: "cardDealt"; readonly to: "dealer"; readonly card: Card }
  /** The dealer's face-down card. Deliberately carries no card, so observers cannot peek. */
  | { readonly type: "holeCardDealt" }
  | { readonly type: "insuranceOffered"; readonly stake: number }
  | { readonly type: "insuranceResolved"; readonly taken: boolean; readonly net: number }
  /** Only emitted when rules.dealerPeeks and the up card is A or 10-value. */
  | { readonly type: "dealerPeeked"; readonly blackjack: boolean }
  /** The active hand changed (first hand after the deal, or the next split hand). */
  | { readonly type: "turnStarted"; readonly handIndex: number }
  | { readonly type: "actionTaken"; readonly handIndex: number; readonly action: Action }
  /** hands[handIndex] was split; the second card moved to a new hand at newHandIndex. */
  | { readonly type: "handSplit"; readonly handIndex: number; readonly newHandIndex: number }
  | { readonly type: "handDone"; readonly handIndex: number; readonly reason: HandDoneReason }
  /** The hole card is turned over. Always emitted, even if every player hand busted. Counters tag it. */
  | { readonly type: "holeCardRevealed"; readonly card: Card }
  | { readonly type: "dealerDone"; readonly total: number; readonly bust: boolean; readonly blackjack: boolean }
  | {
      readonly type: "handSettled";
      readonly handIndex: number;
      readonly outcome: HandOutcome;
      /** Net for this hand in units (+1.5 for a 3:2 blackjack on 1 unit, -2 for a lost double). */
      readonly net: number;
    }
  /** Last event of every round. */
  | { readonly type: "roundSettled"; readonly result: RoundResult };

export type GameEventType = GameEvent["type"];

/* ------------------------------------------------------------------------- */
/* Results                                                                   */
/* ------------------------------------------------------------------------- */

export interface HandSettlement {
  readonly handIndex: number;
  readonly outcome: HandOutcome;
  /** Final stake on the hand (after any double). */
  readonly wagered: number;
  readonly net: number;
  readonly playerTotal: number;
  /** The player's hand went over 21 (outcome is "loss"). */
  readonly bust: boolean;
}

/** One finished round. Fed to BetPolicy.record and to the simulator's statistics. */
export interface RoundResult {
  readonly roundId: number;
  readonly initialBet: number;
  /** Sum of all stakes: hands (incl. doubles and splits) plus insurance. */
  readonly totalWagered: number;
  /** Net result of the whole round in units, including insurance. */
  readonly net: number;
  readonly hands: readonly HandSettlement[];
  readonly insurance: InsuranceState | null;
  readonly dealerTotal: number;
  readonly dealerBust: boolean;
  readonly dealerBlackjack: boolean;
}

/* ------------------------------------------------------------------------- */
/* Counting                                                                  */
/* ------------------------------------------------------------------------- */

export type CountSystemId = "hi-lo";

/**
 * Counting is an observer of GameEvents (cardDealt, holeCardRevealed, shuffle),
 * not part of the engine. Lives in src/strategies/counting/.
 */
export interface CountSystem {
  readonly id: CountSystemId;
  /** Running count right after a shuffle (0 for balanced systems like Hi-Lo). */
  initialRunningCount(rules: RuleSet): number;
  /** Tag of one card (Hi-Lo: 2-6 = +1, 7-9 = 0, 10/A = -1). */
  tag(card: Card): number;
}

export interface CountState {
  readonly system: CountSystemId;
  readonly runningCount: number;
  /** runningCount / decksRemaining, unrounded. Strategies apply their own flooring. */
  readonly trueCount: number;
  /** Exact decks remaining (shoe.remaining / 52). */
  readonly decksRemaining: number;
}

/** Stateful observer produced by `createCounter`. One per game or simulation run. */
export interface Counter {
  observe(event: GameEvent, shoeRemaining: number): void;
  state(): CountState;
}

/* ------------------------------------------------------------------------- */
/* Strategies (pure plug-ins in src/strategies/)                             */
/* ------------------------------------------------------------------------- */

export type StrategyId = string;
export type BetStrategyId = string;

/** Everything a playing strategy may look at for one decision. */
export interface Decision {
  readonly hand: Hand;
  readonly handIndex: number;
  /** Number of hands this round (more than 1 after a split). */
  readonly handCount: number;
  readonly dealerUp: Card;
  /** Always non-empty. The strategy MUST return one of these. */
  readonly legal: readonly Action[];
  readonly rules: RuleSet;
  readonly count: CountState;
}

export interface InsuranceDecision {
  readonly hand: Hand;
  readonly rules: RuleSet;
  readonly count: CountState;
}

/**
 * A playing strategy. Pure and stateless: same Decision in, same Action out.
 * Returning an action that is not in `legal` is a bug; the simulator throws.
 */
export interface Strategy {
  readonly id: StrategyId;
  readonly label: string;
  decide(decision: Decision): Action;
  /** Take insurance (or even money)? Basic strategy always says no. */
  takeInsurance(decision: InsuranceDecision): boolean;
}

export interface BetContext {
  readonly bankroll: number;
  readonly rules: RuleSet;
  readonly count: CountState;
}

/**
 * Per-run betting state. Created fresh for every game or simulation run so
 * results stay deterministic. Returned bets are clamped by the caller to
 * [tableMin, min(tableMax, bankroll)], so policies may return any positive number.
 */
export interface BetPolicy {
  nextBet(context: BetContext): number;
  /** Called once per finished round, in order. Pushes do not count as a win or a loss. */
  record(result: RoundResult): void;
}

/** A betting system descriptor (flat, Martingale, Paroli, 1-3-2-6, D'Alembert, count spread). */
export interface BetStrategy {
  readonly id: BetStrategyId;
  readonly label: string;
  /** True only for systems that can change EV (count-based spreads). Used for honest labelling. */
  readonly changesEdge: boolean;
  create(rules: RuleSet): BetPolicy;
}

/* ------------------------------------------------------------------------- */
/* Simulation                                                                */
/* ------------------------------------------------------------------------- */

/**
 * Plain, structured-clonable configuration. Strategies are referenced by id
 * because functions cannot cross the worker boundary.
 */
export interface SimConfig {
  /** 32-bit unsigned seed. Same seed + same config = identical result. */
  readonly seed: number;
  /**
   * Number of ROUNDS to play. A round is one initial bet; after splits it can
   * contain several hands. Statistics are per round unless labelled per hand.
   */
  readonly rounds: number;
  readonly rules: RuleSet;
  readonly strategyId: StrategyId;
  readonly betStrategyId: BetStrategyId;
  readonly countSystem: CountSystemId;
  /** Starting bankroll in units, or null for unlimited (no ruin). */
  readonly bankroll: number | null;
  /** Max points in SimResult.bankrollSeries (downsampled). Default 1000. */
  readonly seriesPoints?: number;
}

export interface SimProgress {
  readonly roundsDone: number;
  readonly roundsTotal: number;
  readonly evSoFar: number;
  readonly seSoFar: number;
}

export type SimStopReason = "completed" | "bankrupt" | "cancelled";

/** Per-hand outcome rates (split hands counted separately). Fractions in [0, 1]. */
export interface HandRates {
  readonly hands: number;
  readonly win: number;
  readonly loss: number;
  readonly push: number;
  readonly blackjack: number;
  readonly bust: number;
  readonly surrender: number;
}

export interface TrueCountBucket {
  /** True count floored toward zero, clamped to [-10, +10]. Measured before the deal. */
  readonly trueCount: number;
  readonly rounds: number;
  /** Mean net per round in units of the initial bet, in this bucket. */
  readonly ev: number;
  readonly se: number;
}

export interface BankrollPoint {
  readonly round: number;
  readonly bankroll: number;
}

export interface SimResult {
  readonly config: SimConfig;
  readonly engineVersion: string;
  readonly stopReason: SimStopReason;
  readonly roundsPlayed: number;
  readonly durationMs: number;
  readonly totalWagered: number;
  readonly net: number;
  /** Mean net per round, in units of the base bet. Multiply by 100 for "units per 100 rounds". */
  readonly evPerRound: number;
  /** net / totalWagered. The fair way to compare betting systems. */
  readonly evPerUnitWagered: number;
  /** Standard deviation of net per round (Welford). */
  readonly sdPerRound: number;
  /** Standard error of evPerRound = sd / sqrt(rounds). */
  readonly sePerRound: number;
  /** 95% confidence interval for evPerRound: [mean - 1.96 se, mean + 1.96 se]. */
  readonly ci95: readonly [number, number];
  readonly handRates: HandRates;
  /** Starting bankroll (or 0 when unlimited, so the series shows cumulative net). */
  readonly startBankroll: number;
  readonly finalBankroll: number;
  /** Downsampled to at most config.seriesPoints points, always including first and last. */
  readonly bankrollSeries: readonly BankrollPoint[];
  /** Ascending by trueCount. Empty when the bucket data is not meaningful. */
  readonly evByTrueCount: readonly TrueCountBucket[];
}

/* ------------------------------------------------------------------------- */
/* Worker messages (src/sim/worker.ts <-> src/ui/hooks/useSimulation.ts)     */
/* ------------------------------------------------------------------------- */

/** UI -> worker. `runId` is chosen by the UI and echoed on every reply. */
export type SimWorkerRequest =
  | { readonly type: "run"; readonly runId: string; readonly config: SimConfig }
  | { readonly type: "cancel"; readonly runId: string };

/** Worker -> UI. Progress about every 50k rounds or 100 ms, whichever comes first. */
export type SimWorkerResponse =
  | { readonly type: "progress"; readonly runId: string; readonly progress: SimProgress }
  | { readonly type: "result"; readonly runId: string; readonly result: SimResult }
  | { readonly type: "error"; readonly runId: string; readonly message: string };

/* ------------------------------------------------------------------------- */
/* Public API signatures (implemented by Kai; see architecture.md)           */
/* ------------------------------------------------------------------------- */

export type StepResult =
  | { readonly ok: true; readonly state: GameState; readonly events: readonly GameEvent[] }
  | { readonly ok: false; readonly state: GameState; readonly error: GameError };

export interface CreateGameOptions {
  readonly rules: RuleSet;
  readonly shoe: Shoe;
  /** Starting bankroll in units. Infinity = unlimited. */
  readonly bankroll: number;
}

/** Stateful wrapper around `step`, shaped for React's useSyncExternalStore. */
export interface Game {
  /** Stable reference between dispatches (required by useSyncExternalStore). */
  getState(): GameState;
  /** Apply one command synchronously. Automatic steps (deal, peek, dealer play, settle) run inside. */
  dispatch(command: GameCommand): StepResult;
  /** Called after every successful dispatch with the new state and its events. Returns unsubscribe. */
  subscribe(listener: (state: GameState, events: readonly GameEvent[]) => void): () => void;
}

/** src/engine/game.ts */
export type CreateGameFn = (options: CreateGameOptions) => Game;
/** src/engine/state.ts: the state before the first round (phase "betting"). */
export type InitialStateFn = (options: CreateGameOptions) => GameState;
/** src/engine/step.ts: the pure-ish core. Only side effect: draws from / shuffles `shoe`. */
export type StepFn = (state: GameState, command: GameCommand, shoe: Shoe) => StepResult;
/** src/engine/legal.ts */
export type LegalActionsFn = (state: GameState) => readonly Action[];
/** src/engine/score.ts */
export type ScoreHandFn = (cards: readonly Card[], fromSplit?: boolean) => HandValue;
/** src/engine/rng.ts (mulberry32) */
export type CreateRandFn = (seed: number) => Rand;
/** src/engine/shoe/local-shoe.ts */
export type CreateLocalShoeFn = (rules: RuleSet, rand: Rand) => Shoe;
/** src/engine/shoe/api-shoe.ts. The only module allowed to call fetch. Never used by the simulator. */
export type CreateApiShoeFn = (
  rules: RuleSet,
  fallbackRand: Rand,
  options?: { readonly timeoutMs?: number; readonly fetchFn?: typeof fetch },
) => Promise<ShoeInit>;
/** src/strategies/counting/counter.ts */
export type CreateCounterFn = (system: CountSystem, rules: RuleSet) => Counter;
/** src/engine/bet.ts: clamp a policy's bet to table limits and bankroll. */
export type ClampBetFn = (bet: number, rules: RuleSet, bankroll: number) => number;

export interface RunSimulationOptions {
  readonly onProgress?: (progress: SimProgress) => void;
  /** Aborting stops at the next chunk boundary and resolves with stopReason "cancelled". */
  readonly signal?: AbortSignal;
  /** Rounds per chunk between yields to the event loop. Default 50_000. */
  readonly chunkSize?: number;
}

/** src/sim/run-simulation.ts. Plain async function: runs in the worker and in Vitest alike. */
export type RunSimulationFn = (config: SimConfig, options?: RunSimulationOptions) => Promise<SimResult>;
