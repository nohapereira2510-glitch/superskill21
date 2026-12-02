import { LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ACTION_ORDER } from "@/engine";
import type { Action, GameState } from "@/engine/types";
import { disabledReason } from "@/ui/lib/actionReasons";
import { cn } from "@/ui/lib/utils";
import { duration, ease } from "@/ui/theme/motion";
import { ActionButton } from "./ActionButton";
import { Chip } from "./Chip";
import { InsurancePanel } from "./InsurancePanel";
import { Button } from "./ui/button";
import { Kbd } from "./ui/kbd";
import { Tooltip } from "./ui/tooltip";

export const CHIP_VALUES = [1, 5, 25, 100] as const;

export interface ActionDockProps {
  state: GameState | null;
  loading: boolean;
  bet: number;
  lastBet: number;
  dealReason: string | null;
  hintAction: Action | null;
  pressed: string | null;
  chipError: { value: number; message: string } | null;
  evenMoney: boolean;
  onChip: (value: number) => void;
  onClear: () => void;
  onSame: () => void;
  onDeal: () => void;
  onAct: (action: Action) => void;
  onInsurance: (take: boolean) => void;
  /** Mobile: sits inside the shared bottom dock (no own glass). */
  embedded: boolean;
}

/**
 * The action dock (components.md: ActionBar). Between rounds: chip tray + Deal.
 * In a round: the five actions with reasons. Content cross-fades; the dock never animates its height.
 */
export function ActionDock(props: ActionDockProps) {
  const { state, loading, bet, lastBet, dealReason, hintAction, pressed, chipError, evenMoney, embedded } = props;
  const reduce = useReducedMotion();
  const inRound = state !== null && (state.phase === "playerTurn" || state.phase === "insurance");
  const fade = { duration: reduce ? duration.fast : duration.quick, ease: ease.out };
  return (
    <div className={cn(embedded ? "px-2 pt-2" : "glass-1 mx-auto w-full max-w-2xl rounded-lg p-2")} data-testid="action-dock">
      <AnimatePresence initial={false}>
        {state?.phase === "insurance" && state.insurance && (
          <InsurancePanel
            key="ins"
            stake={state.insurance.stake}
            evenMoney={evenMoney}
            pressed={pressed === "I" ? "take" : pressed === "X" ? "decline" : null}
            onChoose={props.onInsurance}
          />
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait" initial={false}>
        {inRound && state ? (
          <motion.div key="actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="flex gap-1.5 sm:gap-2" role="group" aria-label="Actions">
            {ACTION_ORDER.map((a) => (
              <ActionButton
                key={a}
                action={a}
                enabled={state.legalActions.includes(a)}
                reason={disabledReason(state, a)}
                hinted={hintAction === a}
                pressed={pressed === a}
                onAct={props.onAct}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div key="bet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="flex flex-wrap items-center gap-2" role="group" aria-label="Bet">
            <div className="flex gap-2">
              {CHIP_VALUES.map((v) => (
                <Tooltip key={v} content={chipError?.value === v ? chipError.message : `Add ${v}`} open={chipError?.value === v ? true : undefined}>
                  <button
                    type="button"
                    aria-label={`Add a ${v}-unit chip`}
                    onClick={() => props.onChip(v)}
                    className="rounded-full motion-safe:transition-transform motion-safe:duration-(--duration-press) motion-safe:active:scale-96"
                  >
                    <Chip value={v} />
                  </button>
                </Tooltip>
              ))}
            </div>
            <span aria-hidden="true" className="mx-1 hidden h-8 w-px bg-glass-border sm:block" />
            <Button variant="ghost" size="sm" softDisabled={bet === 0} onClick={props.onClear}>
              Clear bet
            </Button>
            <Button variant="ghost" size="sm" softDisabled={lastBet === 0 || lastBet === bet} onClick={props.onSame}>
              Same bet
            </Button>
            <span className="hidden flex-1 sm:block" />
            <Tooltip content={dealReason ?? "Deal (N)"}>
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                softDisabled={dealReason !== null}
                pressed={pressed === "N"}
                aria-keyshortcuts="N"
                onClick={props.onDeal}
                data-testid="deal"
              >
                {loading ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : null}
                {loading ? "Shuffling the shoe…" : "Deal"}
                <Kbd onAccent={dealReason === null}>N</Kbd>
              </Button>
            </Tooltip>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
