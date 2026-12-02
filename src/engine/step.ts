/**
 * The round state machine (rules.md §2–4, edge-cases.md, ADR 0006).
 *
 * step(state, command, shoe) -> { state, events }. The only side effect is drawing
 * from / shuffling `shoe`. Invalid commands return { ok: false } with the state
 * unchanged and no events. Internally each step works on a private mutable draft
 * (fresh copies), so the input state is never touched.
 */
import { handLegalActions, legalActions } from "./legal";
import { scoreHand } from "./score";
import type {
  Action,
  Card,
  GameError,
  GameErrorCode,
  GameEvent,
  GameState,
  HandDoneReason,
  HandOutcome,
  HandSettlement,
  InsuranceState,
  Phase,
  RoundResult,
  RuleSet,
  Shoe,
  StepFn,
  StepResult,
} from "./types";

interface DraftHand {
  cards: Card[];
  bet: number;
  doubled: boolean;
  fromSplit: boolean;
  splitAces: boolean;
  surrendered: boolean;
  done: boolean;
}

interface DraftInsurance {
  stake: number;
  taken: boolean;
  net: number | null;
}

interface Draft {
  phase: Phase;
  readonly rules: RuleSet;
  roundId: number;
  bankroll: number;
  baseBet: number;
  hands: DraftHand[];
  active: number;
  dealerCards: Card[];
  holeRevealed: boolean;
  insurance: DraftInsurance | null;
  lastRound: RoundResult | null;
  readonly shoe: Shoe;
  readonly events: GameEvent[];
}

function fail(state: GameState, code: GameErrorCode, message: string): StepResult {
  const error: GameError = { code, message };
  return { ok: false, state, error };
}

function toDraft(state: GameState, shoe: Shoe): Draft {
  return {
    phase: state.phase,
    rules: state.rules,
    roundId: state.roundId,
    bankroll: state.bankroll,
    baseBet: state.baseBet,
    hands: state.hands.map((h) => ({ ...h, cards: [...h.cards] })),
    active: state.activeHandIndex,
    dealerCards: [...state.dealer.cards],
    holeRevealed: state.dealer.holeRevealed,
    insurance: state.insurance ? { ...state.insurance } : null,
    lastRound: state.lastRound,
    shoe,
    events: [],
  };
}

function fromDraft(d: Draft): GameState {
  const insurance: InsuranceState | null = d.insurance ? { ...d.insurance } : null;
  const base: GameState = {
    phase: d.phase,
    rules: d.rules,
    roundId: d.roundId,
    bankroll: d.bankroll,
    baseBet: d.baseBet,
    hands: d.hands.map((h) => ({ ...h, cards: [...h.cards] })),
    activeHandIndex: d.phase === "playerTurn" ? d.active : -1,
    dealer: { cards: [...d.dealerCards], holeRevealed: d.holeRevealed },
    insurance,
    legalActions: [],
    shoe: { remaining: d.shoe.remaining(), total: d.shoe.total(), source: d.shoe.source },
    lastRound: d.lastRound,
  };
  return { ...base, legalActions: legalActions(base) };
}

/* ------------------------------------------------------------------------- */
/* Drawing (with mid-round exhaustion, EC-37)                                */
/* ------------------------------------------------------------------------- */

function tableCards(d: Draft): Card[] {
  const out: Card[] = [];
  for (const h of d.hands) out.push(...h.cards);
  out.push(...d.dealerCards);
  return out;
}

/** Face-up cards on the table: everything except an unrevealed hole card. */
function faceUpCards(d: Draft): Card[] {
  const out: Card[] = [];
  for (const h of d.hands) out.push(...h.cards);
  d.dealerCards.forEach((c, i) => {
    if (i !== 1 || d.holeRevealed) out.push(c);
  });
  return out;
}

function drawCard(d: Draft): Card {
  if (d.shoe.remaining() === 0) {
    const info = d.shoe.shuffle(tableCards(d));
    d.events.push({ type: "shuffle", source: info.source, cards: d.shoe.remaining(), midRound: true, seenOnTable: faceUpCards(d) });
    if (info.fallbackReason !== undefined) d.events.push({ type: "shoeFallback", reason: info.fallbackReason });
  }
  return d.shoe.draw();
}

function dealToHand(d: Draft, handIndex: number): void {
  const card = drawCard(d);
  d.hands[handIndex]!.cards.push(card);
  d.events.push({ type: "cardDealt", to: "player", handIndex, card });
}

function dealToDealer(d: Draft): void {
  const card = drawCard(d);
  d.dealerCards.push(card);
  d.events.push({ type: "cardDealt", to: "dealer", card });
}

function dealHole(d: Draft): void {
  d.dealerCards.push(drawCard(d));
  d.events.push({ type: "holeCardDealt" });
}

/* ------------------------------------------------------------------------- */
/* Round flow                                                                */
/* ------------------------------------------------------------------------- */

const isTen = (c: Card | undefined): boolean => c?.points === 10;
const isAce = (c: Card | undefined): boolean => c?.points === 1;

function isNatural(h: DraftHand): boolean {
  return scoreHand(h.cards, h.fromSplit).blackjack;
}

function dealerHasNatural(d: Draft): boolean {
  return scoreHand(d.dealerCards).blackjack;
}

function markDone(d: Draft, handIndex: number, reason: HandDoneReason): void {
  d.hands[handIndex]!.done = true;
  d.events.push({ type: "handDone", handIndex, reason });
}

function revealHole(d: Draft): void {
  if (d.holeRevealed) return;
  d.holeRevealed = true;
  d.events.push({ type: "holeCardRevealed", card: d.dealerCards[1]! });
}

function resolveInsurance(d: Draft, dealerBlackjack: boolean): void {
  const ins = d.insurance;
  if (!ins || ins.net !== null) return;
  if (ins.taken) {
    ins.net = dealerBlackjack ? 2 * ins.stake : -ins.stake;
    if (dealerBlackjack) d.bankroll += 3 * ins.stake;
  } else {
    ins.net = 0;
  }
  d.events.push({ type: "insuranceResolved", taken: ins.taken, net: ins.net });
}

/** After the deal (and the insurance answer): peek, naturals, then the player's turn. */
function afterInsurance(d: Draft): void {
  const up = d.dealerCards[0];
  if (d.rules.dealerPeeks && (isAce(up) || isTen(up))) {
    const bj = dealerHasNatural(d);
    d.events.push({ type: "dealerPeeked", blackjack: bj });
    resolveInsurance(d, bj);
    if (bj) {
      // EC-10/EC-17: only the original stake is lost; no player action happens.
      revealHole(d);
      markDone(d, 0, "dealerBlackjack");
      d.events.push({ type: "dealerDone", total: 21, bust: false, blackjack: true });
      settle(d);
      return;
    }
  }
  const first = d.hands[0]!;
  if (isNatural(first)) {
    markDone(d, 0, "blackjack");
    dealerTurn(d);
    return;
  }
  d.phase = "playerTurn";
  d.active = 0;
  d.events.push({ type: "turnStarted", handIndex: 0 });
}

/**
 * Stop a hand automatically when it has nothing left to decide: 21, or split aces
 * (one card only) unless re-splitting is still possible.
 */
function autoFinish(d: Draft, i: number): boolean {
  const h = d.hands[i]!;
  const v = scoreHand(h.cards, h.fromSplit);
  if (v.total === 21) {
    markDone(d, i, "twentyOne");
    return true;
  }
  if (h.splitAces && !d.rules.hitSplitAces) {
    const canResplit =
      d.rules.resplitAces && h.cards.length === 2 && isAce(h.cards[1]) && d.hands.length < d.rules.maxSplitHands;
    if (!canResplit) {
      markDone(d, i, "splitAces");
      return true;
    }
  }
  return false;
}

/** Move to the next unfinished hand (dealing its second card), or to the dealer. */
function advance(d: Draft): void {
  for (;;) {
    let next = -1;
    for (let i = d.active + 1; i < d.hands.length; i++) {
      if (!d.hands[i]!.done) {
        next = i;
        break;
      }
    }
    if (next < 0) {
      dealerTurn(d);
      return;
    }
    d.active = next;
    d.events.push({ type: "turnStarted", handIndex: next });
    if (d.hands[next]!.cards.length === 1) dealToHand(d, next);
    if (!autoFinish(d, next)) return; // waits for a command
  }
}

function dealerTurn(d: Draft): void {
  d.phase = "roundOver"; // provisional; settle() finalises
  revealHole(d);
  const dealerBj = dealerHasNatural(d);
  resolveInsurance(d, dealerBj); // only pending without a peek
  const anyLive = d.hands.some((h) => !h.surrendered && !scoreHand(h.cards).bust && !isNatural(h));
  if (anyLive && !dealerBj) {
    const h17 = d.rules.dealerHitsSoft17;
    for (;;) {
      const v = scoreHand(d.dealerCards);
      if (v.total < 17 || (h17 && v.soft && v.total === 17)) dealToDealer(d);
      else break;
    }
  }
  const v = scoreHand(d.dealerCards);
  d.events.push({ type: "dealerDone", total: v.total, bust: v.bust, blackjack: v.blackjack });
  settle(d);
}

function settle(d: Draft): void {
  const dealer = scoreHand(d.dealerCards);
  const hands: HandSettlement[] = [];
  let net = 0;
  let wagered = 0;
  d.hands.forEach((h, handIndex) => {
    const v = scoreHand(h.cards, h.fromSplit);
    let outcome: HandOutcome;
    let handNet: number;
    if (h.surrendered) {
      outcome = "surrender";
      handNet = -0.5 * h.bet;
    } else if (v.bust) {
      outcome = "loss";
      handNet = -h.bet;
    } else if (v.blackjack) {
      outcome = dealer.blackjack ? "push" : "blackjack";
      handNet = dealer.blackjack ? 0 : d.rules.blackjackPays * h.bet;
    } else if (dealer.blackjack) {
      outcome = "loss";
      handNet = -h.bet;
    } else if (dealer.bust || v.total > dealer.total) {
      outcome = "win";
      handNet = h.bet;
    } else if (v.total < dealer.total) {
      outcome = "loss";
      handNet = -h.bet;
    } else {
      outcome = "push";
      handNet = 0;
    }
    d.bankroll += h.bet + handNet;
    net += handNet;
    wagered += h.bet;
    hands.push({ handIndex, outcome, wagered: h.bet, net: handNet, playerTotal: v.total, bust: v.bust });
    d.events.push({ type: "handSettled", handIndex, outcome, net: handNet });
  });
  const ins = d.insurance;
  if (ins?.taken) {
    wagered += ins.stake;
    net += ins.net ?? 0;
  }
  const result: RoundResult = {
    roundId: d.roundId,
    initialBet: d.baseBet,
    totalWagered: wagered,
    net,
    hands,
    insurance: ins ? { ...ins } : null,
    dealerTotal: dealer.total,
    dealerBust: dealer.bust,
    dealerBlackjack: dealer.blackjack,
  };
  d.lastRound = result;
  d.phase = "roundOver";
  d.active = -1;
  d.events.push({ type: "roundSettled", result });
}

/* ------------------------------------------------------------------------- */
/* Commands                                                                  */
/* ------------------------------------------------------------------------- */

function doDeal(state: GameState, bet: number, shoe: Shoe): StepResult {
  if (state.phase !== "betting" && state.phase !== "roundOver") {
    return fail(state, "WRONG_PHASE", `Can't deal during ${state.phase}`);
  }
  const { rules } = state;
  if (!Number.isFinite(bet) || bet < rules.tableMin || bet > rules.tableMax) {
    return fail(state, "INVALID_BET", `Bet must be between ${rules.tableMin} and ${rules.tableMax}`);
  }
  if (bet > state.bankroll) return fail(state, "INSUFFICIENT_BANKROLL", "Not enough bankroll for this bet");

  const d = toDraft(state, shoe);
  if (shoe.needsShuffle()) {
    const info = shoe.shuffle();
    d.events.push({ type: "shuffle", source: info.source, cards: shoe.remaining(), midRound: false, seenOnTable: [] });
    if (info.fallbackReason !== undefined) d.events.push({ type: "shoeFallback", reason: info.fallbackReason });
  }
  d.roundId += 1;
  d.baseBet = bet;
  d.bankroll -= bet;
  d.hands = [{ cards: [], bet, doubled: false, fromSplit: false, splitAces: false, surrendered: false, done: false }];
  d.active = -1;
  d.dealerCards = [];
  d.holeRevealed = false;
  d.insurance = null;
  d.events.push({ type: "roundStarted", roundId: d.roundId, bet });

  dealToHand(d, 0);
  dealToDealer(d);
  dealToHand(d, 0);
  dealHole(d);

  if (rules.insurance && isAce(d.dealerCards[0])) {
    d.insurance = { stake: bet / 2, taken: false, net: null };
    d.phase = "insurance";
    d.events.push({ type: "insuranceOffered", stake: bet / 2 });
  } else {
    afterInsurance(d);
  }
  return { ok: true, state: fromDraft(d), events: d.events };
}

function doInsurance(state: GameState, take: boolean, shoe: Shoe): StepResult {
  if (state.phase !== "insurance" || !state.insurance) {
    return fail(state, "WRONG_PHASE", "Insurance is not on offer");
  }
  if (take && state.bankroll < state.insurance.stake) {
    return fail(state, "INSUFFICIENT_BANKROLL", "Not enough bankroll for insurance");
  }
  const d = toDraft(state, shoe);
  const ins = d.insurance!;
  ins.taken = take;
  if (take) d.bankroll -= ins.stake;
  afterInsurance(d);
  return { ok: true, state: fromDraft(d), events: d.events };
}

function doAct(state: GameState, action: Action, shoe: Shoe): StepResult {
  if (state.phase !== "playerTurn") return fail(state, "WRONG_PHASE", `Can't ${action} during ${state.phase}`);
  if (!state.legalActions.includes(action)) {
    const hand = state.hands[state.activeHandIndex];
    const withMoney = hand ? handLegalActions(hand, state.hands.length, state.rules, Infinity) : [];
    if (withMoney.includes(action)) return fail(state, "INSUFFICIENT_BANKROLL", `Not enough bankroll to ${action}`);
    return fail(state, "ILLEGAL_ACTION", `Can't ${action} now`);
  }
  const d = toDraft(state, shoe);
  const i = d.active;
  const h = d.hands[i]!;
  d.events.push({ type: "actionTaken", handIndex: i, action });
  switch (action) {
    case "hit": {
      dealToHand(d, i);
      const v = scoreHand(h.cards, h.fromSplit);
      if (v.bust) markDone(d, i, "bust");
      else if (v.total === 21) markDone(d, i, "twentyOne");
      break;
    }
    case "stand":
      markDone(d, i, "stand");
      break;
    case "double": {
      d.bankroll -= h.bet;
      h.bet *= 2;
      h.doubled = true;
      dealToHand(d, i);
      markDone(d, i, scoreHand(h.cards).bust ? "bust" : "doubled");
      break;
    }
    case "surrender":
      h.surrendered = true;
      markDone(d, i, "surrender");
      break;
    case "split": {
      d.bankroll -= h.bet;
      const aces = isAce(h.cards[0]);
      const moved = h.cards.pop()!;
      h.fromSplit = true;
      h.splitAces = aces;
      d.hands.splice(i + 1, 0, {
        cards: [moved],
        bet: h.bet,
        doubled: false,
        fromSplit: true,
        splitAces: aces,
        surrendered: false,
        done: false,
      });
      d.events.push({ type: "handSplit", handIndex: i, newHandIndex: i + 1 });
      dealToHand(d, i);
      autoFinish(d, i);
      break;
    }
    default: {
      const never: never = action;
      throw new Error(`Unknown action ${String(never)}`);
    }
  }
  if (h.done) advance(d);
  return { ok: true, state: fromDraft(d), events: d.events };
}

export const step: StepFn = (state, command, shoe) => {
  switch (command.type) {
    case "deal":
      return doDeal(state, command.bet, shoe);
    case "insurance":
      return doInsurance(state, command.take, shoe);
    case "act":
      return doAct(state, command.action, shoe);
    default: {
      const never: never = command;
      throw new Error(`Unknown command ${JSON.stringify(never)}`);
    }
  }
};
