/**
 * The simulator's fast path: one seat, one round at a time, on integer card ids and typed
 * arrays, with no allocation per round. It implements exactly the rules of src/engine/step.ts
 * (same draw order, same settlement, same mid-round reshuffle) and is cross-checked against
 * `step` round by round in fast-table.test.ts. Documented mutation for speed (typescript skill).
 *
 * The bankroll is unlimited here (the simulator tracks virtual credit itself), so doubles,
 * splits and insurance are always affordable.
 */
import { POINTS_BY_ID, CARD_BY_ID } from "@/engine/cards";
import { IdShoe, standardComposition } from "@/engine/shoe/id-shoe";
import type { CountOptions, CountSystem, CountSystemId, HandOutcome, InsuranceState, Rand, RuleSet } from "@/engine/types";
import { decksRemainingOf, roundTrueCount } from "@/strategies/counting/true-count";
import type { FastDecider } from "@/strategies/play/decider";
import {
  A_DOUBLE,
  A_HIT,
  A_SPLIT,
  A_STAND,
  A_SURRENDER,
  M_DOUBLE,
  M_HIT,
  M_SPLIT,
  M_STAND,
  M_SURRENDER,
} from "@/strategies/play/actions";

/** Max cards in one hand (21 aces plus a bust card fits). */
const MAXC = 24;
const P = POINTS_BY_ID;

export interface MutableSettlement {
  handIndex: number;
  outcome: HandOutcome;
  wagered: number;
  net: number;
  playerTotal: number;
  bust: boolean;
}

/** RoundResult-shaped, reused every round. Valid only until the next playRound call. */
export interface MutableRoundResult {
  roundId: number;
  initialBet: number;
  totalWagered: number;
  net: number;
  hands: MutableSettlement[];
  insurance: InsuranceState | null;
  dealerTotal: number;
  dealerBust: boolean;
  dealerBlackjack: boolean;
}

/** CountState-shaped, reused. */
export interface MutableCountState {
  system: CountSystemId;
  runningCount: number;
  rawTrueCount: number;
  trueCount: number;
  decksRemaining: number;
}

export class FastTable {
  readonly shoe: IdShoe;
  readonly result: MutableRoundResult;
  /** Running count (all face-up cards since the last shuffle). */
  rc: number;

  // Per-round facts for the statistics.
  nh = 0;
  playerBlackjack = false;
  dealerBlackjack = false;
  dealerPlayed = false;
  didSplit = false;
  insuranceTaken = false;
  readonly hDoubled: Uint8Array;

  private readonly rules: RuleSet;
  private readonly decider: FastDecider;
  private readonly usesCount: boolean;
  private readonly options: CountOptions;
  private readonly tags: Int8Array;
  private readonly initialRc: number;
  private readonly doubleMode: number;
  private readonly h17: boolean;
  private holePending = false;

  private readonly hCards: Uint8Array;
  private readonly hN: Int32Array;
  private readonly hHard: Int32Array;
  private readonly hAces: Int32Array;
  private readonly hBet: Float64Array;
  private readonly hFromSplit: Uint8Array;
  private readonly hSplitAces: Uint8Array;
  private readonly hSurr: Uint8Array;
  private readonly hDone: Uint8Array;
  private readonly dCards = new Uint8Array(MAXC);
  private dN = 0;
  private dHard = 0;
  private dAces = 0;
  private holeRevealed = false;
  private up = 0;
  private insStake = 0;
  private insNet = 0;
  private insResolved = false;
  private readonly keep: Uint8Array;
  private readonly settlements: MutableSettlement[];
  private readonly insState: { stake: number; taken: boolean; net: number | null } = { stake: 0, taken: false, net: null };

  constructor(rules: RuleSet, rand: Rand, decider: FastDecider, usesCount: boolean, system: CountSystem, options: CountOptions) {
    this.rules = rules;
    this.decider = decider;
    this.usesCount = usesCount;
    this.options = options;
    this.h17 = rules.dealerHitsSoft17;
    this.doubleMode = rules.doubleOn === "any2" ? 0 : rules.doubleOn === "9-11" ? 9 : 10;
    // Identical construction to createLocalShoe, so a seed deals the same cards in both.
    this.shoe = new IdShoe(standardComposition(rules.decks), rules.penetration, rand, true);
    this.tags = Int8Array.from(CARD_BY_ID, (c) => system.tag(c));
    this.initialRc = system.initialRunningCount(rules);
    this.rc = this.initialRc;
    const maxH = Math.max(1, rules.maxSplitHands);
    this.hCards = new Uint8Array(maxH * MAXC);
    this.hN = new Int32Array(maxH);
    this.hHard = new Int32Array(maxH);
    this.hAces = new Int32Array(maxH);
    this.hBet = new Float64Array(maxH);
    this.hFromSplit = new Uint8Array(maxH);
    this.hSplitAces = new Uint8Array(maxH);
    this.hSurr = new Uint8Array(maxH);
    this.hDone = new Uint8Array(maxH);
    this.hDoubled = new Uint8Array(maxH);
    this.keep = new Uint8Array(maxH * MAXC + MAXC);
    this.settlements = Array.from({ length: maxH }, (_, handIndex) => ({
      handIndex,
      outcome: "push" as HandOutcome,
      wagered: 0,
      net: 0,
      playerTotal: 0,
      bust: false,
    }));
    this.result = {
      roundId: 0,
      initialBet: 0,
      totalWagered: 0,
      net: 0,
      hands: [],
      insurance: null,
      dealerTotal: 0,
      dealerBust: false,
      dealerBlackjack: false,
    };
  }

  /** Between-rounds shuffle (all cards back). Resets the running count. */
  shuffleBetweenRounds(): void {
    this.shoe.shuffle();
    this.rc = this.initialRc;
  }

  /** Count state for a bet decision (before the deal; no hole card on the table). */
  fillCountState(out: MutableCountState): void {
    const decks = decksRemainingOf(this.shoe.remaining(), this.options.decksEstimate);
    out.runningCount = this.rc;
    out.decksRemaining = decks;
    out.rawTrueCount = this.rc / decks;
    out.trueCount = roundTrueCount(out.rawTrueCount, this.options.tcRounding);
  }

  /** Raw TC with exact decks, for the EV-by-TC buckets (metrics.md §5). */
  exactRawTrueCount(): number {
    return this.rc / decksRemainingOf(this.shoe.remaining(), "exact");
  }

  private tc(): number {
    if (!this.usesCount) return 0;
    const unseen = this.shoe.remaining() + (this.holePending ? 1 : 0);
    return roundTrueCount(this.rc / decksRemainingOf(unseen, this.options.decksEstimate), this.options.tcRounding);
  }

  /* ----------------------------- drawing ----------------------------- */

  private draw(): number {
    const shoe = this.shoe;
    if (shoe.pos >= shoe.len) this.midRoundShuffle();
    return shoe.ids[shoe.pos++]!;
  }

  /** EC-37: reshuffle the discards only; RC = tags of the face-up cards on the table. */
  private midRoundShuffle(): void {
    const keep = this.keep;
    const tags = this.tags;
    let k = 0;
    let rc = this.initialRc;
    for (let h = 0; h < this.nh; h++) {
      const base = h * MAXC;
      for (let c = 0; c < this.hN[h]!; c++) {
        const id = this.hCards[base + c]!;
        keep[k++] = id;
        rc += tags[id]!;
      }
    }
    for (let c = 0; c < this.dN; c++) {
      const id = this.dCards[c]!;
      keep[k++] = id;
      if (c !== 1 || this.holeRevealed) rc += tags[id]!;
    }
    this.shoe.shuffle(keep, k);
    this.rc = rc;
  }

  private hit(i: number): void {
    const id = this.draw();
    this.hCards[i * MAXC + this.hN[i]!] = id;
    this.hN[i]!++;
    const p = P[id]!;
    this.hHard[i]! += p;
    if (p === 1) this.hAces[i]!++;
    this.rc += this.tags[id]!;
  }

  private dealDealer(faceUp: boolean): void {
    const id = this.draw();
    this.dCards[this.dN++] = id;
    const p = P[id]!;
    this.dHard += p;
    if (p === 1) this.dAces++;
    if (faceUp) this.rc += this.tags[id]!;
    else this.holePending = true;
  }

  private revealHole(): void {
    if (this.holeRevealed) return;
    this.holeRevealed = true;
    this.holePending = false;
    this.rc += this.tags[this.dCards[1]!]!;
  }

  /* ----------------------------- hands ------------------------------- */

  private total(i: number): number {
    const hard = this.hHard[i]!;
    return this.hAces[i]! > 0 && hard + 10 <= 21 ? hard + 10 : hard;
  }

  private isNatural(i: number): boolean {
    return this.hFromSplit[i] === 0 && this.hN[i] === 2 && this.hAces[i]! > 0 && this.hHard[i] === 11;
  }

  private resetHand(i: number, bet: number): void {
    this.hN[i] = 0;
    this.hHard[i] = 0;
    this.hAces[i] = 0;
    this.hBet[i] = bet;
    this.hFromSplit[i] = 0;
    this.hSplitAces[i] = 0;
    this.hSurr[i] = 0;
    this.hDone[i] = 0;
    this.hDoubled[i] = 0;
  }

  private copyHand(from: number, to: number): void {
    this.hCards.copyWithin(to * MAXC, from * MAXC, from * MAXC + this.hN[from]!);
    this.hN[to] = this.hN[from]!;
    this.hHard[to] = this.hHard[from]!;
    this.hAces[to] = this.hAces[from]!;
    this.hBet[to] = this.hBet[from]!;
    this.hFromSplit[to] = this.hFromSplit[from]!;
    this.hSplitAces[to] = this.hSplitAces[from]!;
    this.hSurr[to] = this.hSurr[from]!;
    this.hDone[to] = this.hDone[from]!;
    this.hDoubled[to] = this.hDoubled[from]!;
  }

  /** Mirrors handLegalActions(hand, handCount, rules, Infinity). */
  private legalMask(i: number): number {
    const r = this.rules;
    const two = this.hN[i] === 2;
    const splitAces = this.hSplitAces[i] === 1;
    const fromSplit = this.hFromSplit[i] === 1;
    const hard = this.hHard[i]!;
    const soft = this.hAces[i]! > 0 && hard + 10 <= 21;
    const total = soft ? hard + 10 : hard;
    let m = M_STAND;
    if (total < 21 && !(splitAces && !r.hitSplitAces)) m |= M_HIT;
    if (two && !splitAces && (!fromSplit || r.doubleAfterSplit)) {
      const dm = this.doubleMode;
      if (dm === 0 || (!soft && total >= dm && total <= 11)) m |= M_DOUBLE;
    }
    if (two) {
      const a = P[this.hCards[i * MAXC]!]!;
      if (a === P[this.hCards[i * MAXC + 1]!] && (a !== 1 || !splitAces || r.resplitAces) && this.nh < r.maxSplitHands) m |= M_SPLIT;
    }
    if (r.surrender === "late" && two && this.nh === 1 && !fromSplit) m |= M_SURRENDER;
    return m;
  }

  /** Mirrors step.ts autoFinish: 21, or split aces that can't take a card or be re-split. */
  private autoFinish(i: number): void {
    if (this.total(i) === 21) {
      this.hDone[i] = 1;
      return;
    }
    if (this.hSplitAces[i] === 1 && !this.rules.hitSplitAces) {
      const canResplit =
        this.rules.resplitAces && this.hN[i] === 2 && P[this.hCards[i * MAXC + 1]!] === 1 && this.nh < this.rules.maxSplitHands;
      if (!canResplit) this.hDone[i] = 1;
    }
  }

  private split(i: number): void {
    this.didSplit = true;
    for (let j = this.nh - 1; j > i; j--) this.copyHand(j, j + 1);
    this.nh++;
    const moved = this.hCards[i * MAXC + 1]!;
    const pm = P[moved]!;
    const aces = P[this.hCards[i * MAXC]!] === 1 ? 1 : 0;
    this.hN[i] = 1;
    this.hHard[i]! -= pm;
    if (pm === 1) this.hAces[i]!--;
    this.hFromSplit[i] = 1;
    this.hSplitAces[i] = aces;
    const n = i + 1;
    this.resetHand(n, this.hBet[i]!);
    this.hCards[n * MAXC] = moved;
    this.hN[n] = 1;
    this.hHard[n] = pm;
    this.hAces[n] = pm === 1 ? 1 : 0;
    this.hFromSplit[n] = 1;
    this.hSplitAces[n] = aces;
    this.hit(i);
    this.autoFinish(i);
  }

  private playHand(i: number): void {
    const decider = this.decider;
    while (this.hDone[i] === 0) {
      const mask = this.legalMask(i);
      const hard = this.hHard[i]!;
      const soft = this.hAces[i]! > 0 && hard + 10 <= 21;
      const total = soft ? hard + 10 : hard;
      let pair = 0;
      if (this.hN[i] === 2) {
        const a = P[this.hCards[i * MAXC]!]!;
        if (a === P[this.hCards[i * MAXC + 1]!]) pair = a;
      }
      const action = decider.decide(total, soft, pair, this.up, mask, this.tc());
      if ((mask & (1 << action)) === 0) throw new Error(`Strategy returned illegal action code ${action}`);
      switch (action) {
        case A_HIT: {
          this.hit(i);
          const t = this.total(i);
          if (t >= 21) this.hDone[i] = 1;
          break;
        }
        case A_STAND:
          this.hDone[i] = 1;
          break;
        case A_DOUBLE:
          this.hBet[i]! *= 2;
          this.hDoubled[i] = 1;
          this.hit(i);
          this.hDone[i] = 1;
          break;
        case A_SURRENDER:
          this.hSurr[i] = 1;
          this.hDone[i] = 1;
          break;
        case A_SPLIT:
          this.split(i);
          break;
        default:
          throw new Error(`Unknown action code ${action}`);
      }
    }
  }

  /* ----------------------------- round ------------------------------- */

  private resolveInsurance(dealerBj: boolean): void {
    if (this.insResolved) return;
    this.insResolved = true;
    if (this.insuranceTaken) this.insNet = dealerBj ? 2 * this.insStake : -this.insStake;
  }

  /** Play one full round with this (already clamped) initial bet. Call shuffleBetweenRounds first when needed. */
  playRound(bet: number, roundId: number): void {
    const rules = this.rules;
    this.nh = 1;
    this.resetHand(0, bet);
    this.dN = 0;
    this.dHard = 0;
    this.dAces = 0;
    this.holeRevealed = false;
    this.holePending = false;
    this.insuranceTaken = false;
    this.insResolved = false;
    this.insNet = 0;
    this.insStake = bet / 2;
    this.didSplit = false;
    this.dealerPlayed = false;
    this.result.roundId = roundId;
    this.result.initialBet = bet;

    this.hit(0);
    this.dealDealer(true);
    this.hit(0);
    this.dealDealer(false);
    const up = P[this.dCards[0]!]!;
    this.up = up;
    const offered = rules.insurance && up === 1;
    if (offered) this.insuranceTaken = this.decider.insurance(this.tc());
    const dealerBj = this.dHard === 11 && this.dAces > 0;
    this.dealerBlackjack = dealerBj;
    this.playerBlackjack = this.isNatural(0);

    if (rules.dealerPeeks && (up === 1 || up === 10)) {
      this.resolveInsurance(dealerBj);
      if (dealerBj) {
        this.revealHole();
        this.hDone[0] = 1;
        this.settle(offered);
        return;
      }
    }
    if (this.playerBlackjack) {
      this.hDone[0] = 1;
    } else {
      for (let i = 0; i < this.nh; i++) {
        if (this.hN[i] === 1) {
          this.hit(i);
          this.autoFinish(i);
        }
        this.playHand(i);
      }
    }
    // Dealer turn.
    this.revealHole();
    this.resolveInsurance(dealerBj);
    let anyLive = false;
    for (let i = 0; i < this.nh; i++) {
      if (this.hSurr[i] === 0 && this.hHard[i]! <= 21 && !this.isNatural(i)) {
        anyLive = true;
        break;
      }
    }
    if (anyLive && !dealerBj) {
      this.dealerPlayed = true;
      for (;;) {
        const hard = this.dHard;
        const soft = this.dAces > 0 && hard + 10 <= 21;
        const t = soft ? hard + 10 : hard;
        if (t < 17 || (this.h17 && soft && t === 17)) this.dealDealer(true);
        else break;
      }
    }
    this.settle(offered);
  }

  private settle(offered: boolean): void {
    const dHard = this.dHard;
    const dTotal = this.dAces > 0 && dHard + 10 <= 21 ? dHard + 10 : dHard;
    const dBust = dTotal > 21;
    const dBj = this.dealerBlackjack;
    const bjPays = this.rules.blackjackPays;
    const res = this.result;
    const hands = res.hands;
    hands.length = 0;
    let net = 0;
    let wagered = 0;
    for (let i = 0; i < this.nh; i++) {
      const bet = this.hBet[i]!;
      const t = this.total(i);
      const s = this.settlements[i]!;
      let outcome: HandOutcome;
      let n: number;
      if (this.hSurr[i] === 1) {
        outcome = "surrender";
        n = -0.5 * bet;
      } else if (t > 21) {
        outcome = "loss";
        n = -bet;
      } else if (this.isNatural(i)) {
        outcome = dBj ? "push" : "blackjack";
        n = dBj ? 0 : bjPays * bet;
      } else if (dBj) {
        outcome = "loss";
        n = -bet;
      } else if (dBust || t > dTotal) {
        outcome = "win";
        n = bet;
      } else if (t < dTotal) {
        outcome = "loss";
        n = -bet;
      } else {
        outcome = "push";
        n = 0;
      }
      s.outcome = outcome;
      s.net = n;
      s.wagered = bet;
      s.playerTotal = t;
      s.bust = t > 21;
      hands.push(s);
      net += n;
      wagered += bet;
    }
    if (offered) {
      const ins = this.insState;
      ins.stake = this.insStake;
      ins.taken = this.insuranceTaken;
      ins.net = this.insuranceTaken ? this.insNet : 0;
      res.insurance = ins;
      if (this.insuranceTaken) {
        wagered += this.insStake;
        net += this.insNet;
      }
    } else {
      res.insurance = null;
    }
    res.net = net;
    res.totalWagered = wagered;
    res.dealerTotal = dTotal;
    res.dealerBust = dBust;
    res.dealerBlackjack = dBj;
  }
}
