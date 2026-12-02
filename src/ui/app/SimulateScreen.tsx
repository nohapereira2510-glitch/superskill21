import { ChevronRight, Lock, Play, Square, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useDeferredValue, useId, useState } from "react";
import { DEFAULT_COUNT_OPTIONS, type SimConfig } from "@/engine/types";
import { BET_STRATEGIES, PLAY_STRATEGIES } from "@/strategies";
import { RulesPanel } from "@/ui/components/RulesPanel";
import { Badge } from "@/ui/components/ui/badge";
import { Button } from "@/ui/components/ui/button";
import { Glass } from "@/ui/components/ui/glass";
import { Input } from "@/ui/components/ui/input";
import { ProgressBar } from "@/ui/components/ui/progress-bar";
import { SegmentedControl } from "@/ui/components/ui/segmented-control";
import { Select } from "@/ui/components/ui/select";
import { Tooltip } from "@/ui/components/ui/tooltip";
import { useLab } from "@/ui/hooks/useLab";
import { useSimulation } from "@/ui/hooks/useSimulation";
import { copy } from "@/ui/lib/copy";
import { formatCompact, formatHands, formatSigned } from "@/ui/lib/format";
import { rulesSummary } from "@/ui/lib/rules";
import { cn } from "@/ui/lib/utils";
import { duration, ease, spring } from "@/ui/theme/motion";

type HandsPreset = "100000" | "1000000" | "5000000";
const HANDS: { value: HandsPreset; label: string }[] = [
  { value: "100000", label: "100,000" },
  { value: "1000000", label: "1,000,000" },
  { value: "5000000", label: "5,000,000" },
];

function newSeed(): string {
  return String(Math.floor(Math.random() * 2 ** 31));
}

const eyebrow = "text-xs font-medium tracking-label text-fg-muted uppercase";

/** Simulate (screens/simulate.md): setup form + run panel that morphs into live progress. */
export function SimulateScreen() {
  const { rules, setRules } = useLab();
  const sim = useSimulation();
  const reduce = useReducedMotion();
  const [strategyId, setStrategyId] = useState(PLAY_STRATEGIES[0]?.id ?? "basic");
  const [betId, setBetId] = useState(BET_STRATEGIES[0]?.id ?? "flat");
  const [hands, setHands] = useState<HandsPreset>("1000000");
  const [seed, setSeed] = useState(newSeed);
  const [bankroll, setBankroll] = useState("1000");
  const [advanced, setAdvanced] = useState(false);
  const ids = { seed: useId(), seedErr: useId(), bank: useId(), bankErr: useId(), bet: useId() };

  const running = sim.status.kind === "running";
  const progress = useDeferredValue(sim.status.kind === "running" ? sim.status.progress : null);

  const seedError = /^\d+$/.test(seed.trim()) && Number(seed) <= 4294967295 ? undefined : "Use whole numbers only (0 to 4,294,967,295).";
  const bankrollNum = Number(bankroll);
  const bankrollError = Number.isFinite(bankrollNum) && bankrollNum >= 1 && bankrollNum <= 1e9 ? undefined : "Use a number from 1 to 1,000,000,000.";
  const invalid = seedError !== undefined || bankrollError !== undefined;

  const strategy = PLAY_STRATEGIES.find((s) => s.id === strategyId);
  const betSystem = BET_STRATEGIES.find((s) => s.id === betId);

  const start = () => {
    if (invalid || running) return;
    const config: SimConfig = {
      seed: Number(seed) >>> 0,
      rounds: Number(hands),
      rules,
      strategyId,
      betStrategyId: betId,
      countSystem: "hi-lo",
      countOptions: DEFAULT_COUNT_OPTIONS,
      startingBankroll: bankrollNum,
      seriesPoints: 1000,
    };
    sim.run(config);
  };

  const runReason = running ? "A simulation is already running. Stop it or wait for it to finish." : invalid ? "Fix the highlighted fields to run." : null;

  const elapsed = sim.status.kind === "running" ? (performance.now() - sim.status.startedAt) / 1000 : 0;
  const rate = progress && elapsed > 0 ? progress.roundsDone / elapsed : 0;
  const eta = progress && rate > 0 ? (progress.roundsTotal - progress.roundsDone) / rate : 0;
  const ci = progress ? 1.96 * progress.seEvPer100SoFar : 0;

  return (
    <div className="mx-auto w-full max-w-app px-4 pt-6 md:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-fg">Simulate</h1>
      <p className="mt-1 text-sm text-fg-secondary">Run thousands of hands to see a strategy's long-run result.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Glass level={2} className="p-4 md:p-6 lg:col-span-7">
          <fieldset disabled={running} className="space-y-6">
            <div>
              <legend className={cn(eyebrow, "flex items-center gap-1.5")}>
                Playing strategy {running && <Lock className="size-3.5" aria-hidden="true" />}
              </legend>
              <div role="radiogroup" aria-label="Playing strategy" className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PLAY_STRATEGIES.map((s) => {
                  const selected = s.id === strategyId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setStrategyId(s.id)}
                      className={cn(
                        "glass-0 relative flex min-h-16 flex-col items-start gap-1 rounded-md p-4 pr-10 text-left hover:bg-glass-pill",
                        selected && "border-accent shadow-[inset_0_0_0_1px_var(--accent)]",
                      )}
                    >
                      <span className="text-sm font-semibold text-fg">{s.label}</span>
                      <span className="text-xs text-fg-muted">{s.description}</span>
                      <span
                        aria-hidden="true"
                        className={cn("absolute top-4 right-4 size-4 rounded-full border border-glass-border", selected && "border-accent bg-accent")}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={eyebrow} htmlFor={ids.bet}>
                Betting system
              </label>
              <div className="mt-3 flex flex-col gap-2">
                <Select
                  id={ids.bet}
                  value={betId}
                  onValueChange={setBetId}
                  disabled={running}
                  className="w-full sm:w-80"
                  options={BET_STRATEGIES.map((b) => ({ value: b.id, label: b.label }))}
                />
                {betSystem && <p className="text-xs text-fg-muted">{betSystem.description}</p>}
              </div>
            </div>

            <div>
              <p className={eyebrow} id="hands-label">
                Hands to play
              </p>
              <SegmentedControl aria-label="Hands to play" size="md" className="mt-3" value={hands} onValueChange={setHands} options={HANDS} disabled={running} />
            </div>

            <div>
              <p className={eyebrow}>Table rules</p>
              <div className="mt-2">
                <RulesPanel value={rules} onChange={setRules} readOnly={running} />
              </div>
            </div>

            <div>
              <button
                type="button"
                aria-expanded={advanced}
                onClick={() => setAdvanced((a) => !a)}
                className="flex items-center gap-1.5 text-sm font-medium text-fg"
              >
                <ChevronRight className={cn("size-4 motion-safe:transition-transform", advanced && "rotate-90")} aria-hidden="true" />
                Advanced
              </button>
              {advanced && (
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={ids.seed} className="text-sm font-medium text-fg">
                      Seed
                    </label>
                    <p className="mb-1.5 text-xs text-fg-muted">Use the same seed to repeat a run exactly.</p>
                    <Input id={ids.seed} className="font-mono" inputMode="numeric" value={seed} onChange={(e) => setSeed(e.target.value)} error={seedError} errorId={ids.seedErr} readOnly={running} />
                  </div>
                  <div>
                    <label htmlFor={ids.bank} className="text-sm font-medium text-fg">
                      Starting bankroll (units)
                    </label>
                    <p className="mb-1.5 text-xs text-fg-muted">Runs never stop at ruin; this marks where a real bankroll would end.</p>
                    <Input id={ids.bank} inputMode="numeric" value={bankroll} onChange={(e) => setBankroll(e.target.value)} error={bankrollError} errorId={ids.bankErr} readOnly={running} />
                  </div>
                </div>
              )}
            </div>
          </fieldset>
        </Glass>

        <div className="lg:col-span-5">
          <Glass level={2} className="space-y-5 p-4 md:p-6 lg:sticky lg:top-20">
            <div>
              <p className={eyebrow}>What this tests</p>
              <p className="mt-2 text-base text-fg">
                Tests <span className="font-semibold">{strategy?.label ?? strategyId}</span> with <span className="font-semibold">{betSystem?.label ?? betId}</span> over{" "}
                <span className="font-semibold tabular-nums">{formatHands(Number(hands))}</span> hands.
              </p>
              <p className="mt-2 text-sm tabular-nums text-fg-secondary">
                {rulesSummary(rules)} · seed {seed || "—"}
              </p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {running ? (
                <motion.div
                  key="progress"
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={reduce ? { duration: duration.quick } : spring.ui}
                  className="space-y-3"
                  data-testid="sim-progress"
                >
                  <ProgressBar
                    value={progress ? progress.roundsDone / progress.roundsTotal : 0}
                    indeterminate={!progress}
                    label="Simulation progress"
                  />
                  <p className="text-sm tabular-nums text-fg">
                    {progress
                      ? `${formatHands(progress.roundsDone)} / ${formatHands(progress.roundsTotal)} hands · ${formatCompact(rate)} hands/s${elapsed > 1 ? ` · about ${Math.ceil(eta)}s left` : ""}`
                      : "Preparing the simulator…"}
                  </p>
                  {progress && (
                    <div>
                      <p className="text-sm tabular-nums">
                        <span className="text-fg-secondary">Current EV: </span>
                        <span className="font-semibold text-fg">{formatSigned(progress.evPer100SoFar, 2)}</span>
                        <span className="text-fg-secondary"> ± {ci.toFixed(2)} units per 100 hands</span>
                      </p>
                      <p className="text-xs text-fg-muted">The range narrows as more hands are played.</p>
                    </div>
                  )}
                  <Button variant="glass" onClick={sim.cancel} data-testid="sim-cancel">
                    <Square className="size-3.5!" aria-hidden="true" /> Stop
                  </Button>
                </motion.div>
              ) : (
                <motion.div key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: duration.quick, ease: ease.out }} className="space-y-3">
                  {sim.status.kind === "error" && (
                    <div className="flex gap-2 text-sm text-fg" role="status">
                      <TriangleAlert className="size-[18px] shrink-0 text-fg-secondary" aria-hidden="true" />
                      <p>
                        The simulation stopped unexpectedly. <span className="text-fg-secondary">{sim.status.message}</span>
                      </p>
                    </div>
                  )}
                  <Tooltip content={runReason ?? "Runs in the background. You can keep playing."}>
                    <Button variant="primary" size="lg" className="w-full" softDisabled={runReason !== null} onClick={start} data-testid="sim-run">
                      <Play aria-hidden="true" /> {sim.status.kind === "error" ? "Retry run" : "Run simulation"}
                    </Button>
                  </Tooltip>
                  {sim.status.kind === "done" && (
                    <p className="text-sm font-medium text-fg">
                      {sim.status.result.stopReason === "cancelled" ? (
                        <>
                          Stopped at {formatHands(sim.status.result.rounds)} hands. <Badge>Partial</Badge>
                        </>
                      ) : (
                        `Done. ${formatHands(sim.status.result.rounds)} hands in ${(sim.status.result.durationMs / 1000).toFixed(1)}s.`
                      )}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <p className="text-xs text-fg-muted">{copy.disclaimerShort} Simulations always use the offline deck.</p>
          </Glass>
        </div>
      </div>
    </div>
  );
}
