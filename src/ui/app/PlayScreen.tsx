import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { scoreHand } from "@/engine";
import type { Action, Card } from "@/engine/types";
import { BASIC_STRATEGY } from "@/strategies";
import { ActionDock } from "@/ui/components/ActionDock";
import { BetCircle } from "@/ui/components/BetCircle";
import { CountChip } from "@/ui/components/CountChip";
import { CountUp } from "@/ui/components/CountUp";
import { FallbackBanner } from "@/ui/components/FallbackBanner";
import { HandView } from "@/ui/components/HandView";
import { HintChip } from "@/ui/components/HintChip";
import { RulesChip } from "@/ui/components/RulesChip";
import { RulesSheet } from "@/ui/components/RulesSheet";
import { ShoeIndicator } from "@/ui/components/ShoeIndicator";
import { Button } from "@/ui/components/ui/button";
import { Dialog } from "@/ui/components/ui/dialog";
import { SegmentedControl } from "@/ui/components/ui/segmented-control";
import { Switch } from "@/ui/components/ui/switch";
import { useAnnounce } from "@/ui/hooks/useAnnouncer";
import { useDockSlot } from "@/ui/hooks/useDockSlot";
import { useLab } from "@/ui/hooks/useLab";
import { useIsMobile } from "@/ui/hooks/useMediaQuery";
import { usePlaySession } from "@/ui/hooks/usePlaySession";
import { handTotalLabel } from "@/ui/hooks/presentation";
import { ACTION_KEY, ACTION_LABEL, disabledReason } from "@/ui/lib/actionReasons";
import { upcardWord } from "@/ui/lib/cards";
import { copy, PRACTICE_BANKROLL } from "@/ui/lib/copy";
import { formatSignedUnitCount, formatSignedUnits, formatUnitCount } from "@/ui/lib/format";
import type { DealSpeed } from "@/ui/theme/motion";
import { CHIP_VALUES } from "@/ui/components/ActionDock";

const KEY_TO_ACTION: Record<string, Action> = { h: "hit", s: "stand", d: "double", p: "split", r: "surrender" };

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

const fmtBankroll = (v: number) => formatUnitCount(Math.round(v * 2) / 2);

/** Play: the glass felt table (screens/play.md). Renders engine state through the presentation display. */
export function PlayScreen() {
  const play = usePlaySession();
  const { rules } = useLab();
  const { state, display, loading, dispatch, bet, setBet, lastBet } = play;
  const announce = useAnnounce();
  const isMobile = useIsMobile();
  const dockSlot = useDockSlot();
  const [rulesOpen, setRulesOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
  const [chipError, setChipError] = useState<{ value: number; message: string } | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (pressTimer.current) clearTimeout(pressTimer.current);
      if (chipTimer.current) clearTimeout(chipTimer.current);
    },
    [],
  );

  const phase = state?.phase ?? "betting";
  const inRound = phase === "playerTurn" || phase === "insurance";
  const bankroll = state?.bankroll ?? PRACTICE_BANKROLL;
  const tableMin = state?.rules.tableMin ?? rules.tableMin;
  const tableMax = state?.rules.tableMax ?? rules.tableMax;
  const useImages = state?.shoe.source === "api";

  const dealReason: string | null = loading
    ? copy.loadingShoe
    : inRound
      ? "Finish this hand first."
      : bet > bankroll
        ? "That's more than your practice bankroll."
        : bet < tableMin || bet > tableMax
          ? `Bet between ${tableMin} and ${tableMax} units to deal.`
          : null;

  const flashPress = useCallback((key: string) => {
    setPressed(key);
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = setTimeout(() => setPressed(null), 120);
  }, []);

  const deal = useCallback(() => {
    if (dealReason !== null) {
      announce(dealReason);
      return;
    }
    dispatch({ type: "deal", bet });
  }, [announce, bet, dealReason, dispatch]);

  const act = useCallback(
    (action: Action) => {
      if (!state) return;
      if (!state.legalActions.includes(action)) {
        announce(disabledReason(state, action));
        return;
      }
      dispatch({ type: "act", action });
    },
    [announce, dispatch, state],
  );

  const insure = useCallback(
    (take: boolean) => {
      if (state?.phase !== "insurance") return;
      dispatch({ type: "insurance", take });
    },
    [dispatch, state],
  );

  const addChip = useCallback(
    (v: number) => {
      play.flush();
      if (inRound) {
        announce("Bets are locked during a hand.");
        return;
      }
      const next = bet + v;
      const message = next > tableMax ? `The table maximum is ${formatUnitCount(tableMax)}.` : next > bankroll ? "That's more than your practice bankroll." : null;
      if (message) {
        setChipError({ value: v, message });
        announce(message);
        if (chipTimer.current) clearTimeout(chipTimer.current);
        chipTimer.current = setTimeout(() => setChipError(null), 2500);
        return;
      }
      setChipError(null);
      setBet(next);
    },
    [announce, bankroll, bet, inRound, play, setBet, tableMax],
  );

  const removeTop = useCallback(() => {
    if (inRound || bet === 0) return;
    const top = [100, 25, 5, 1].find((v) => bet >= v) ?? bet;
    setBet(bet - top);
  }, [bet, inRound, setBet]);

  // Keyboard shortcuts: H S D P R, N/Enter deal, I/X insurance, 1-4 chips. Ignored while typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (document.querySelector("[role=dialog]")) return;
      const k = e.key.toLowerCase();
      const action = KEY_TO_ACTION[k];
      if (action && phase === "playerTurn") {
        e.preventDefault();
        flashPress(action);
        act(action);
        return;
      }
      if ((k === "i" || k === "x") && phase === "insurance") {
        e.preventDefault();
        flashPress(k.toUpperCase());
        insure(k === "i");
        return;
      }
      const onButton = e.target instanceof HTMLButtonElement || (e.target instanceof HTMLElement && e.target.getAttribute("role") === "radio");
      if (k === "n" || (k === "enter" && !onButton)) {
        if (phase === "betting" || phase === "roundOver") {
          e.preventDefault();
          flashPress("N");
          deal();
        }
        return;
      }
      const chipIndex = ["1", "2", "3", "4"].indexOf(k);
      if (chipIndex >= 0 && !inRound) {
        const v = CHIP_VALUES[chipIndex];
        if (v !== undefined) addChip(v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act, addChip, deal, flashPress, inRound, insure, phase]);

  // Focus moves to the round summary once the outcome is shown (Juno row 15).
  const roundNet = display?.roundNet ?? null;
  useEffect(() => {
    if (roundNet !== null && document.activeElement && document.activeElement.closest("[data-testid=action-dock]")) {
      summaryRef.current?.focus();
    }
  }, [roundNet]);

  /* ---------------- derived view ---------------- */
  const dealerCards = useMemo<(Card | null)[]>(() => {
    if (!state || !display) return [];
    return state.dealer.cards.slice(0, display.dealerVisible).map((c, i) => (i === 1 && !display.holeShown ? null : c));
  }, [state, display]);
  const dealerTotal = useMemo(() => {
    const visible = dealerCards.filter((c): c is Card => c !== null);
    return handTotalLabel(visible, false);
  }, [dealerCards]);

  const hands = useMemo(() => {
    if (!state || !display) return [];
    return display.handVisible.map((n, i) => {
      const h = state.hands[i];
      const cards = h ? h.cards.slice(0, n) : [];
      return { hand: h, cards, total: h ? handTotalLabel(cards, h.fromSplit) : "" };
    });
  }, [state, display]);

  const hint = useMemo(() => {
    if (!play.hint || !state || state.phase !== "playerTurn" || !display) return null;
    const hand = state.hands[state.activeHandIndex];
    const up = state.dealer.cards[0];
    if (!hand || !up || state.legalActions.length === 0) return null;
    const action = BASIC_STRATEGY.decide({
      hand,
      handIndex: state.activeHandIndex,
      handCount: state.hands.length,
      dealerUp: up,
      legal: state.legalActions,
      rules: state.rules,
      count: display.count,
    });
    const v = scoreHand(hand.cards, hand.fromSplit);
    const what = v.soft ? `Soft ${v.total}` : hand.cards.length === 2 && hand.cards[0]?.points === hand.cards[1]?.points ? `A pair of ${hand.cards[0]?.points === 1 ? "aces" : `${hand.cards[0]?.points}s`}` : `Hard ${v.total}`;
    return { action, reason: `${what} against a dealer ${upcardWord(up)}.` };
  }, [play.hint, state, display]);

  const evenMoney = useMemo(() => {
    const h = state?.hands[0];
    return state?.phase === "insurance" && h ? scoreHand(h.cards).blackjack : false;
  }, [state]);

  const bankrollEmpty = state !== null && !inRound && bankroll < tableMin;

  const dock = (
    <ActionDock
      state={state}
      loading={loading}
      bet={bet}
      lastBet={lastBet}
      dealReason={dealReason}
      hintAction={hint?.action ?? null}
      pressed={pressed}
      chipError={chipError}
      evenMoney={evenMoney}
      onChip={addChip}
      onClear={() => !inRound && setBet(0)}
      onSame={() => !inRound && lastBet <= bankroll && setBet(lastBet)}
      onDeal={deal}
      onAct={act}
      onInsurance={insure}
      embedded={isMobile && dockSlot !== null}
    />
  );

  const lastNet = state?.phase === "roundOver" && state.lastRound ? state.lastRound.net : null;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 pt-4 max-md:pb-20 md:px-8">
      {/* Toolbar */}
      <div className="flex w-full flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start justify-between gap-4 md:block">
          <div>
            <p className="text-xs font-medium whitespace-nowrap tracking-label text-fg-secondary uppercase">Practice bankroll</p>
            <p className="text-lg font-semibold whitespace-nowrap text-fg" data-testid="bankroll">
              <CountUp value={bankroll} format={fmtBankroll} duration={0.3} />
              {lastNet !== null && display?.roundNet !== null && (
                <span className="ml-2 text-sm font-normal tabular-nums text-fg-secondary">{formatSignedUnits(lastNet)}</span>
              )}
            </p>
          </div>
          <div className="md:hidden">
            <ShoeIndicator shoe={state?.shoe ?? null} />
          </div>
        </div>
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:justify-end md:overflow-visible md:px-0">
          <label className="glass-0 inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-medium text-fg">
            <Switch checked={play.hint} onCheckedChange={play.setHint} aria-label="Hint" />
            Hint
          </label>
          <label className="glass-0 inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-medium text-fg">
            <Switch checked={play.countOn} onCheckedChange={play.setCountOn} aria-label="Count" />
            Count
          </label>
          <SegmentedControl<DealSpeed>
            aria-label="Deal speed"
            className="shrink-0"
            value={play.speed}
            onValueChange={play.setSpeed}
            options={[
              { value: "normal", label: "Normal" },
              { value: "fast", label: "Fast" },
              { value: "instant", label: "Instant" },
            ]}
          />
          <RulesChip rules={state?.rules ?? rules} locked={inRound} onOpen={() => setRulesOpen(true)} />
          <div className="hidden md:block">
            <ShoeIndicator shoe={state?.shoe ?? null} />
          </div>
        </div>
      </div>
      {play.countOn && display && (
        <div className="mt-2 flex w-full justify-end">
          <CountChip count={display.count} />
        </div>
      )}

      {/* Top gutter: banner lives here, never over cards */}
      <div className="flex min-h-12 w-full items-start justify-center pt-2 md:min-h-14">
        <AnimatePresence>
          {play.fallbackReason !== null && (
            <FallbackBanner
              retrying={play.retrying}
              canRetry={!inRound && (typeof navigator === "undefined" || navigator.onLine)}
              onRetry={play.retryApi}
              onDismiss={play.dismissFallback}
            />
          )}
        </AnimatePresence>
      </div>

      <LayoutGroup>
        {/* Dealer */}
        <HandView label="Dealer" cards={dealerCards} total={dealerTotal} useImages={useImages} instant={display?.instant ?? true} placeholder />

        {/* Status line / round summary */}
        <div className="my-4 flex min-h-8 items-center justify-center">
          {display?.roundNet !== null && display?.roundNet !== undefined ? (
            <motion.div
              ref={summaryRef}
              tabIndex={-1}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-0 inline-flex h-8 items-center rounded-full px-4 text-sm font-semibold tabular-nums text-fg"
              data-testid="round-summary"
            >
              Round: {formatSignedUnitCount(display.roundNet)}
              {display.insuranceNet !== null && <span className="ml-2 font-normal text-fg-secondary">(insurance {formatSignedUnits(display.insuranceNet)})</span>}
            </motion.div>
          ) : (
            <p className="min-h-5 text-center text-sm text-fg-secondary" data-testid="status-line">
              {state === null ? copy.loadingShoe : (display?.status ?? copy.emptyTable)}
            </p>
          )}
        </div>

        {/* Player hands (a split becomes a scroll-snap row on mobile) */}
        <div className="no-scrollbar flex w-full snap-x snap-mandatory justify-center gap-6 overflow-x-auto px-2 md:gap-10">
          {hands.length === 0 ? (
            <HandView label="You" cards={[]} total="" useImages={useImages} instant placeholder />
          ) : (
            hands.map(({ hand, cards, total }, i) => (
              <HandView
                key={i}
                label={hands.length > 1 ? `Hand ${i + 1} of ${hands.length}` : "You"}
                cards={cards}
                total={total}
                useImages={useImages}
                instant={display?.instant ?? true}
                doubled={hand?.doubled ?? false}
                surrendered={hand?.surrendered ?? false}
                active={hands.length > 1 && display?.activeHand === i}
                inactive={hands.length > 1 && display !== null && display.activeHand >= 0 && display.activeHand !== i}
                outcome={display?.outcomes[i]}
                markerId="active-hand"
              />
            ))
          )}
        </div>
      </LayoutGroup>

      <div className="mt-4 md:mt-6">
        <BetCircle bet={inRound ? (state?.baseBet ?? bet) : bet} locked={inRound} onRemoveTop={removeTop} />
      </div>

      {bankrollEmpty && (
        <div className="glass-0 mt-4 flex flex-col items-center gap-3 rounded-lg p-4 text-sm sm:flex-row">
          <p className="text-fg">Your practice bankroll is at {formatUnitCount(bankroll)}. Reset it to keep practising.</p>
          <Button variant="glass" size="sm" onClick={() => setResetOpen(true)}>
            Reset bankroll
          </Button>
        </div>
      )}

      {/* Dock: inline on desktop, inside the shared bottom dock on mobile */}
      <div className="z-(--z-dock) mt-6 w-full max-md:mt-4 md:[@media(max-height:820px)]:sticky md:[@media(max-height:820px)]:bottom-4">
        {isMobile && dockSlot ? createPortal(dock, dockSlot) : dock}
      </div>
      <div className="mt-3 w-full">
        <HintChip action={hint ? ACTION_LABEL[hint.action] : null} reason={hint?.reason ?? ""} />
      </div>
      <p className="sr-only">
        Keyboard: {Object.entries(ACTION_KEY).map(([a, k]) => `${k} ${a}`).join(", ")}, N or Enter to deal, I or X for insurance.
      </p>

      <RulesSheet open={rulesOpen} onOpenChange={setRulesOpen} />
      <Dialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset practice bankroll"
        description={`Reset practice bankroll to ${PRACTICE_BANKROLL} units?`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                play.resetBankroll();
                setResetOpen(false);
              }}
            >
              Reset bankroll
            </Button>
          </>
        }
      />
    </div>
  );
}
