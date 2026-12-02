import { useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createApiShoe, createGame, createRand } from "@/engine";
import type { Counter, Game, GameCommand, GameEvent, GameState, RuleSet, Shoe, StepResult } from "@/engine/types";
import { createCounter, HI_LO } from "@/strategies";
import { copy, PRACTICE_BANKROLL } from "@/ui/lib/copy";
import { preloadCardImage } from "@/ui/lib/cards";
import { readPref, writePref } from "@/ui/lib/prefs";
import { sameRules } from "@/ui/lib/rules";
import { speedScale, type DealSpeed } from "@/ui/theme/motion";
import { useAnnounce } from "./useAnnouncer";
import { useLab } from "./useLab";
import { useToast } from "./useToasts";
import { applyEvent, delayBefore, displayFromState, emptyDisplay, type Display, type QueueItem, type SideEffects } from "./presentation";

interface Session {
  readonly game: Game;
  readonly shoe: Shoe;
  readonly counter: Counter;
  readonly rules: RuleSet;
}

export interface PlaySessionValue {
  state: GameState | null;
  display: Display | null;
  loading: boolean;
  fallbackReason: string | null;
  dismissFallback: () => void;
  retrying: boolean;
  retryApi: () => void;
  /** Fast-forwards the presentation queue, then sends the command to the engine. */
  dispatch: (command: GameCommand) => StepResult | null;
  flush: () => void;
  bet: number;
  setBet: (bet: number) => void;
  lastBet: number;
  speed: DealSpeed;
  setSpeed: (s: DealSpeed) => void;
  hint: boolean;
  setHint: (on: boolean) => void;
  countOn: boolean;
  setCountOn: (on: boolean) => void;
  resetBankroll: () => void;
  /** The card-flight origin (the ShoeIndicator's mini card back). */
  shoeOriginRef: React.RefObject<HTMLElement | null>;
}

const PlayContext = createContext<PlaySessionValue | null>(null);

function randomSeed(): number {
  // Math.random only picks a seed in the UI (architecture.md, determinism).
  return Math.floor(Math.random() * 2 ** 32) >>> 0;
}

function isDraw(e: GameEvent): boolean {
  return e.type === "cardDealt" || e.type === "holeCardDealt";
}

/**
 * Owns the play-mode engine for the whole app session (so a hand survives tab switches):
 * creates the ApiShoe (LocalShoe fallback), the Game, a Hi-Lo counter, and the presentation queue.
 */
export function PlaySessionProvider({ children }: { children: ReactNode }) {
  const { rules } = useLab();
  const announce = useAnnounce();
  const toast = useToast();
  const reduce = useReducedMotion() ?? false;

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [fallbackReason, setFallback] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [display, setDisplay] = useState<Display | null>(null);
  const [bet, setBet] = useState(0);
  const [lastBet, setLastBet] = useState(0);
  const [speed, setSpeedState] = useState<DealSpeed>(() => readPref("prefs.dealSpeed", ["normal", "fast", "instant"] as const, "normal"));
  const [hint, setHintState] = useState(() => readPref("prefs.hint", ["on", "off"] as const, "off") === "on");
  const [countOn, setCountState] = useState(() => readPref("prefs.count", ["on", "off"] as const, "off") === "on");
  const shoeOriginRef = useRef<HTMLElement | null>(null);

  const buildSeq = useRef(0);
  const sessionRef = useRef<Session | null>(null);
  sessionRef.current = session;

  /* ---------------- engine store ---------------- */
  const subscribe = useCallback((cb: () => void) => (session ? session.game.subscribe(() => cb()) : () => {}), [session]);
  const getSnapshot = useCallback(() => session?.game.getState() ?? null, [session]);
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const phase = state?.phase;

  /* ---------------- presentation queue ---------------- */
  const queue = useRef<QueueItem[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevEvent = useRef<GameEvent | null>(null);
  const displayRef = useRef<Display | null>(null);
  const settingsRef = useRef({ reduce, speed });
  settingsRef.current = { reduce, speed };

  const commit = useCallback((d: Display) => {
    displayRef.current = d;
    setDisplay(d);
  }, []);

  const runEffects = useCallback(
    (fx: SideEffects) => {
      fx.announce.forEach(announce);
      fx.toast.forEach(toast);
      if (fx.fallback !== null) setFallback(fx.fallback);
    },
    [announce, toast],
  );

  /** Safety net once the queue drains: visible counts always converge on the engine state. */
  const reconcile = useCallback((d: Display): Display => {
    const s = sessionRef.current?.game.getState();
    if (!s) return d;
    return {
      ...d,
      dealerVisible: s.dealer.cards.length,
      holeShown: s.dealer.holeRevealed,
      handVisible: s.hands.map((h) => h.cards.length),
    };
  }, []);

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const s = sessionRef.current?.game.getState();
    let d = displayRef.current;
    if (!s || !d || queue.current.length === 0) return;
    const fx: SideEffects = { announce: [], toast: [], fallback: null };
    for (const item of queue.current) {
      d = applyEvent(d, item, s, fx, true);
      prevEvent.current = item.event;
    }
    queue.current = [];
    commit({ ...reconcile(d), instant: true });
    runEffects(fx);
  }, [commit, reconcile, runEffects]);

  const pump = useCallback(() => {
    timer.current = null;
    const s = sessionRef.current?.game.getState();
    for (;;) {
      const item = queue.current.shift();
      const d0 = displayRef.current;
      if (!item || !s || !d0) {
        if (d0) commit(reconcile(d0));
        return;
      }
      const fx: SideEffects = { announce: [], toast: [], fallback: null };
      const d = applyEvent(d0, item, s, fx, false);
      prevEvent.current = item.event;
      commit(d);
      runEffects(fx);
      const next = queue.current[0];
      if (!next) {
        commit(reconcile(d));
        return;
      }
      const { reduce: r, speed: sp } = settingsRef.current;
      const delay = delayBefore(item.event, next.event, d.holeShown, r) * (r ? 1 : speedScale(sp));
      if (delay > 0) {
        timer.current = setTimeout(pump, delay);
        return;
      }
    }
  }, [commit, reconcile, runEffects]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const enqueue = useCallback(
    (events: readonly GameEvent[], s: GameState, counter: Counter) => {
      // Shoe size after each event, walking back from the final size (draws remove one card each).
      const remaining: number[] = new Array<number>(events.length);
      let cur = s.shoe.remaining;
      for (let i = events.length - 1; i >= 0; i--) {
        remaining[i] = cur;
        const ev = events[i]!;
        if (isDraw(ev)) cur += 1;
      }
      const items: QueueItem[] = events.map((event, i) => {
        counter.observe(event, remaining[i]!);
        // Only the online deck renders API images; the offline deck never touches the network.
        if (s.shoe.source === "api" && (event.type === "cardDealt" || event.type === "holeCardRevealed")) preloadCardImage(event.card.image);
        return { event, count: counter.state() };
      });
      if (events.some((e) => e.type === "roundStarted")) {
        // The new state already holds the new cards: hide them before React paints.
        const d = displayRef.current;
        commit(emptyDisplay(d?.count ?? counter.state()));
        prevEvent.current = null;
      }
      queue.current.push(...items);
      const { speed: sp } = settingsRef.current;
      if (sp === "instant") {
        flush();
        return;
      }
      if (!timer.current) pump();
    },
    [commit, flush, pump],
  );

  const dispatch = useCallback(
    (command: GameCommand): StepResult | null => {
      const sess = sessionRef.current;
      if (!sess) return null;
      flush();
      const result = sess.game.dispatch(command);
      if (result.ok) {
        if (command.type === "deal") setLastBet(command.bet);
        enqueue(result.events, result.state, sess.counter);
      }
      return result;
    },
    [enqueue, flush],
  );

  /* ---------------- shoe + game lifecycle ---------------- */
  const install = useCallback(
    (sess: Session, status: string) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      queue.current = [];
      prevEvent.current = null;
      setSession(sess);
      sessionRef.current = sess;
      commit(displayFromState(sess.game.getState(), sess.counter.state(), status));
    },
    [commit],
  );

  const build = useCallback(async (r: RuleSet) => {
    const init = await createApiShoe(r, createRand(randomSeed()));
    return init;
  }, []);

  // Create the shoe on mount, and again whenever the shared rules change (rules are locked mid-round).
  useEffect(() => {
    const current = sessionRef.current;
    if (current && sameRules(current.rules, rules)) return;
    // Rules changed from another screen mid-hand: apply them once the round is over.
    if (current && (phase === "playerTurn" || phase === "insurance")) return;
    const seq = ++buildSeq.current;
    const bankroll = current ? current.game.getState().bankroll : PRACTICE_BANKROLL;
    setLoading(true);
    void build(rules).then((init) => {
      if (seq !== buildSeq.current) return;
      const game = createGame({ rules, shoe: init.shoe, bankroll });
      install({ game, shoe: init.shoe, counter: createCounter(HI_LO, rules), rules }, copy.emptyTable);
      setLoading(false);
      setFallback(init.fallbackReason ?? null);
      if (current) toast(copy.toastRulesApplied);
    });
  }, [rules, phase, build, install, toast]);

  const retryApi = useCallback(() => {
    const current = sessionRef.current;
    if (!current || retrying) return;
    const phase = current.game.getState().phase;
    if (phase !== "betting" && phase !== "roundOver") return;
    setRetrying(true);
    announce(copy.apiRetrying);
    const seq = ++buildSeq.current;
    void build(current.rules).then((init) => {
      setRetrying(false);
      if (seq !== buildSeq.current) return;
      if (init.fallbackReason !== undefined) {
        toast(copy.apiRetryFailed);
        announce(copy.apiRetryFailed);
        return;
      }
      const game = createGame({ rules: current.rules, shoe: init.shoe, bankroll: current.game.getState().bankroll });
      install({ game, shoe: init.shoe, counter: createCounter(HI_LO, current.rules), rules: current.rules }, copy.emptyTable);
      setFallback(null);
      toast(copy.apiRestored);
    });
  }, [announce, build, install, retrying, toast]);

  const resetBankroll = useCallback(() => {
    const current = sessionRef.current;
    if (!current) return;
    const game = createGame({ rules: current.rules, shoe: current.shoe, bankroll: PRACTICE_BANKROLL });
    install({ ...current, game }, copy.emptyTable);
    announce(`Practice bankroll reset to ${PRACTICE_BANKROLL} units.`);
  }, [announce, install]);

  const setSpeed = useCallback((s: DealSpeed) => {
    setSpeedState(s);
    writePref("prefs.dealSpeed", s);
  }, []);
  const setHint = useCallback((on: boolean) => {
    setHintState(on);
    writePref("prefs.hint", on ? "on" : "off");
  }, []);
  const setCountOn = useCallback((on: boolean) => {
    setCountState(on);
    writePref("prefs.count", on ? "on" : "off");
  }, []);
  const dismissFallback = useCallback(() => setFallback(null), []);

  const value = useMemo<PlaySessionValue>(
    () => ({
      state,
      display,
      loading,
      fallbackReason,
      dismissFallback,
      retrying,
      retryApi,
      dispatch,
      flush,
      bet,
      setBet,
      lastBet,
      speed,
      setSpeed,
      hint,
      setHint,
      countOn,
      setCountOn,
      resetBankroll,
      shoeOriginRef,
    }),
    [state, display, loading, fallbackReason, dismissFallback, retrying, retryApi, dispatch, flush, bet, lastBet, speed, setSpeed, hint, setHint, countOn, setCountOn, resetBankroll],
  );
  return <PlayContext.Provider value={value}>{children}</PlayContext.Provider>;
}

export function usePlaySession(): PlaySessionValue {
  const v = useContext(PlayContext);
  if (!v) throw new Error("usePlaySession must be used inside <PlaySessionProvider>");
  return v;
}
