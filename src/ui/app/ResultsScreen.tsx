import { Bug, ChartLine, CircleDashed, Info, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import type { SimResult } from "@/engine/types";
import { BankrollChart } from "@/ui/components/charts/BankrollChart";
import { seriesColor } from "@/ui/components/charts/ChartTooltip";
import { EvCompareChart, type CompareRow } from "@/ui/components/charts/EvCompareChart";
import { ErrorBoundary } from "@/ui/components/ErrorBoundary";
import { OutcomeRatesBar } from "@/ui/components/OutcomeRatesBar";
import { StatTile } from "@/ui/components/StatTile";
import { Badge } from "@/ui/components/ui/badge";
import { Button } from "@/ui/components/ui/button";
import { Glass } from "@/ui/components/ui/glass";
import { SegmentedControl } from "@/ui/components/ui/segmented-control";
import { useLab, type SessionRun } from "@/ui/hooks/useLab";
import { copy } from "@/ui/lib/copy";
import { formatHands, formatNumber, formatRate, formatSigned, unitWord } from "@/ui/lib/format";
import { rulesSummary, sameRules } from "@/ui/lib/rules";
import {
  bettingTakeaway,
  ev100Decimals,
  half,
  headline,
  isFlat,
  riskLine,
  runLabel,
  showLuck,
  significance,
  strategyTemplate,
  tooGood,
} from "@/ui/lib/takeaway";
import { duration, ease } from "@/ui/theme/motion";

function flatPeerFor(r: SimResult, runs: readonly SessionRun[]): SimResult | null {
  return (
    runs.find((x) => isFlat(x.result) && x.result.config.strategyId === r.config.strategyId && sameRules(x.result.config.rules, r.config.rules))?.result ?? null
  );
}

function Note({ icon, title, children }: { icon: "info" | "partial" | "bug"; title?: string; children: React.ReactNode }) {
  const Icon = icon === "info" ? Info : icon === "partial" ? CircleDashed : Bug;
  return (
    <div className="glass-0 flex gap-3 rounded-lg px-4 py-3">
      <Icon className={icon === "info" ? "size-[18px] shrink-0 text-accent" : "size-[18px] shrink-0 text-fg-secondary"} aria-hidden="true" />
      <div className="text-sm">
        {title && <p className="font-semibold text-fg">{title}</p>}
        <div className="text-fg-secondary">{children}</div>
      </div>
    </div>
  );
}

/** Results (screens/results.md + presentation-guide): run detail, comparison across session runs, history. */
export function ResultsScreen() {
  const { runs, selectedRunId, selectRun, removeRun, setTab } = useLab();
  const reduce = useReducedMotion();
  const selected = runs.find((r) => r.id === selectedRunId) ?? runs[0] ?? null;

  if (!selected) {
    return (
      <div className="mx-auto flex w-full max-w-app justify-center px-4 pt-16">
        <div className="glass-0 flex max-w-md flex-col items-center gap-4 rounded-xl p-10 text-center">
          <ChartLine className="size-6 text-fg-secondary" aria-hidden="true" />
          <p className="text-sm text-fg-secondary">{copy.resultsEmpty}</p>
          <Button variant="primary" onClick={() => setTab("simulate")}>
            Run your first simulation
          </Button>
        </div>
      </div>
    );
  }

  const r = selected.result;
  const partial = r.stopReason === "cancelled";
  const e = r.evPer100;
  const d = ev100Decimals(e);
  const betting = bettingTakeaway(r, flatPeerFor(r, runs));
  const template = strategyTemplate(r);
  const tooFew = r.rounds < 1000;

  return (
    <div className="mx-auto w-full max-w-app px-4 pt-6 md:px-6 lg:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Results</h1>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="primary" onClick={() => setTab("simulate")}>
            Run another
          </Button>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {partial && <Note icon="partial">Partial: {formatHands(r.rounds)} of {formatHands(r.config.rounds)} hands. Fewer hands means wider uncertainty.</Note>}
        {tooGood(r) && <Note icon="bug">This result shouldn't happen without card counting. It's probably a bug or a misconfigured rule. Please report it.</Note>}
      </div>

      <motion.div key={selected.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? duration.fast : duration.enter, ease: ease.out }} className="mt-4 max-w-3xl space-y-2">
        <p className="text-xl font-semibold tracking-tight text-fg tabular-nums md:text-2xl" data-testid="results-headline">
          {headline(r)}
        </p>
        <p className="text-base text-fg-secondary">{significance(r)}</p>
        {template && <p className="text-base text-fg-secondary">{template}</p>}
        <p className="text-sm tabular-nums text-fg-secondary">
          {rulesSummary(r.config.rules)} · {formatHands(r.rounds)} hands · seed {r.config.seed} · penetration {Math.round(r.config.rules.penetration * 100)}%
        </p>
      </motion.div>

      <div key={`tiles-${selected.id}`} className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4" data-testid="stat-tiles">
        <StatTile
          label="EV per 100 hands"
          value={e.value}
          format={(v) => `${formatSigned(v, d)} units`}
          sub={tooFew ? "Too few hands for a reliable range. Try at least 1,000." : `95% CI ${formatSigned(e.ci95[0], d)} to ${formatSigned(e.ci95[1], d)}`}
          info="EV (expected value): the average result per hand over the long run, in units. Negative means you lose on average."
          countDelay={reduce ? null : 0.2}
        />
        <StatTile
          label="EV per unit bet"
          value={r.evPerUnitBet.value * 100}
          format={(v) => `${formatSigned(v, 2)}%`}
          sub={`± ${formatNumber(half(r.evPerUnitBet) * 100, 2)}% (95% CI)`}
          info="Net result divided by the total of initial bets. Use this to compare betting systems."
          countDelay={reduce ? null : 0.26}
        />
        <StatTile label="Hands" value={r.rounds} format={(v) => formatHands(v)} sub={`${formatHands(r.handsPlayed)} hands played incl. splits`} countDelay={reduce ? null : 0.32} />
        <StatTile
          label="Std. deviation"
          value={r.sdPerHand}
          format={(v) => `${formatNumber(v, 3)} units`}
          sub="per hand"
          info="Standard deviation: how much results swing from hand to hand. Bigger swings need a bigger bankroll."
          countDelay={reduce ? null : 0.38}
        />
        <StatTile label="Win rate" value={r.handRates.win} format={(v) => formatRate(v)} sub="of hands played" countDelay={null} />
        <StatTile label="Loss rate" value={r.handRates.loss} format={(v) => formatRate(v)} sub="of hands played, incl. busts" countDelay={null} />
        <StatTile label="Push rate" value={r.handRates.push} format={(v) => formatRate(v)} sub="of hands played" countDelay={null} />
        <StatTile label="Blackjack rate" value={r.roundRates.blackjack} format={(v) => formatRate(v, 2)} sub="of rounds" countDelay={null} />
        <StatTile
          label="Total wagered"
          value={r.totalWagered}
          format={(v) => `${formatNumber(v, 1)} ${unitWord(v)}`}
          sub={`${formatNumber(r.totalInitialBet, 1)} in initial bets`}
          info="Everything put on the table, including doubles, splits and insurance."
          countDelay={null}
        />
        <StatTile
          label="Net result"
          value={r.netUnits}
          format={(v) => `${formatSigned(v, 1)} ${unitWord(v)}`}
          sub="won or lost over the whole run"
          countDelay={null}
        />
        {r.capHits !== undefined && (
          <StatTile
            label="Cap hits"
            value={r.capHits}
            format={(v) => formatHands(v)}
            sub="times the doubled bet passed the cap and reset"
            info="Martingale doubles after every loss. When the doubled bet would pass the table maximum or your bankroll, the progression breaks and the bet goes back to the table minimum."
            countDelay={null}
          />
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {betting && (
          <Note icon="info" title={betting.title}>
            {betting.body.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p className="mt-1">{copy.bettingSystemsNote}</p>
          </Note>
        )}
        {showLuck(r) && <Note icon="info">{copy.luckNote}</Note>}
      </div>

      <Glass level={2} className="mt-6 p-4 md:p-6">
        <h2 className="text-lg font-semibold text-fg">Bankroll over hands (units)</h2>
        <div className="mt-3 rounded-lg bg-chart-surface p-2 md:p-4">
          <ErrorBoundary fallback={<p className="p-4 text-sm text-fg">{copy.errorChart}</p>}>
            <BankrollChart key={selected.id} result={r} colorIndex={selected.colorIndex} />
          </ErrorBoundary>
        </div>
        <p className="mt-3 text-sm text-fg-secondary">
          This is one possible path. The shaded area shows where 95% of paths would end up. {riskLine(r)}
          {r.bankroll.ruinRound !== null && ` A real ${formatNumber(r.bankroll.start, 0)}-unit bankroll would have run out after ${formatHands(r.bankroll.ruinRound)} hands.`}
        </p>
        <p className="sr-only">
          Started at {formatNumber(r.bankroll.start, 1)} units, ended at {formatNumber(r.bankroll.final, 1)} units, lowest {formatNumber(r.bankroll.min, 1)} units, biggest drawdown{" "}
          {formatNumber(r.bankroll.maxDrawdown, 1)} units.
        </p>
        <div className="mt-6">
          <OutcomeRatesBar rates={r.handRates} />
          <p className="mt-2 text-sm tabular-nums text-fg-secondary">
            Dealer bust <span className="font-semibold text-fg">{formatRate(r.roundRates.dealerBust)}</span> of rounds where the dealer drew · Player bust{" "}
            <span className="font-semibold text-fg">{formatRate(r.handRates.playerBust)}</span> of hands
          </p>
        </div>
      </Glass>

      <Compare runs={runs} />

      <section className="mt-8">
        <h2 className="text-xs font-medium tracking-label text-fg-secondary uppercase">This session</h2>
        <ul className="mt-3 space-y-2">
          {runs.map((run) => {
            const rr = run.result;
            const active = run.id === selected.id;
            return (
              <li key={run.id} className={`glass-0 flex h-14 items-center gap-3 rounded-md px-4 ${active ? "border-accent" : ""}`}>
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: seriesColor(run.colorIndex) }} />
                <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => selectRun(run.id)} aria-current={active || undefined}>
                  <span className="truncate text-sm font-medium text-fg">
                    {runLabel(rr)} · {formatHands(rr.rounds)} hands
                  </span>
                  <span className="hidden text-sm tabular-nums text-fg-secondary sm:inline">
                    {formatSigned(rr.evPer100.value, ev100Decimals(rr.evPer100))} ± {formatNumber(half(rr.evPer100), ev100Decimals(rr.evPer100))} /100
                  </span>
                  {rr.stopReason === "cancelled" && <Badge>Partial</Badge>}
                </button>
                <span className="text-xs text-fg-muted">{new Date(run.finishedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                <Button variant="ghost" size="iconSm" aria-label={`Remove ${runLabel(rr)}`} onClick={() => removeRun(run.id)}>
                  <X aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      </section>
      <p className="mt-6 text-center text-xs text-fg-secondary">{copy.resultsEducational}</p>
    </div>
  );
}

type Metric = "ev100" | "unitBet";

function Compare({ runs }: { runs: readonly SessionRun[] }) {
  const anyNonFlat = runs.some((r) => !isFlat(r.result));
  const [metric, setMetric] = useState<Metric | null>(null);
  const m: Metric = metric ?? (anyNonFlat ? "unitBet" : "ev100");
  const rows = useMemo<CompareRow[]>(
    () =>
      runs.map((run) => {
        const est = m === "ev100" ? run.result.evPer100 : run.result.evPerUnitBet;
        const k = m === "ev100" ? 1 : 100;
        return { id: run.id, name: runLabel(run.result), value: est.value * k, err: half(est) * k, colorIndex: run.colorIndex };
      }),
    [runs, m],
  );
  if (runs.length < 2) {
    return (
      <div className="mt-6">
        <Note icon="info">Run another setup to compare runs side by side. The comparison uses every run in this session (up to 6).</Note>
      </div>
    );
  }
  const overlap = rows.length >= 2 && rows.every((a) => rows.every((b) => a.value - a.err <= b.value + b.err && b.value - b.err <= a.value + a.err));
  const unit = m === "ev100" ? "units per 100 hands" : "% per unit bet";
  return (
    <Glass level={0} className="mt-6 rounded-xl p-4 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-lg font-semibold text-fg">Compare runs: {m === "ev100" ? "EV per 100 hands" : "EV per unit bet (%)"} (95% CI)</h2>
        <SegmentedControl<Metric>
          aria-label="Comparison metric"
          value={m}
          onValueChange={setMetric}
          options={[
            { value: "unitBet", label: "Per unit bet" },
            { value: "ev100", label: "Per 100 hands" },
          ]}
        />
      </div>
      {anyNonFlat && m === "ev100" && <p className="mt-2 text-sm text-fg-secondary">Betting systems are compared fairly on EV per unit bet, not per 100 hands.</p>}
      {overlap && (
        <div className="mt-3">
          <Note icon="info">These ranges overlap. The difference may be noise. Try more hands.</Note>
        </div>
      )}
      {rows.length > 3 && <p className="mt-2 text-sm text-fg-secondary">With this many comparisons, some apparent differences are just chance.</p>}
      <div className="mt-3 rounded-lg bg-chart-surface p-2 md:p-4">
        <ErrorBoundary fallback={<p className="p-4 text-sm text-fg">{copy.errorChart}</p>}>
          <EvCompareChart rows={rows} unit={unit} />
        </ErrorBoundary>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[56rem] text-sm tabular-nums">
          <thead>
            <tr className="border-b border-glass-border text-xs font-medium tracking-label text-fg-muted uppercase">
              <th className="py-2 text-left font-medium">Run</th>
              <th className="py-2 text-right font-medium">EV/100 ± CI</th>
              <th className="py-2 text-right font-medium">EV per unit bet</th>
              <th className="py-2 text-right font-medium">Win / loss / push</th>
              <th className="py-2 text-right font-medium">Blackjack</th>
              <th className="py-2 text-right font-medium">Hands</th>
              <th className="py-2 text-right font-medium">Wagered</th>
              <th className="py-2 text-right font-medium">Net units</th>
              <th className="py-2 text-right font-medium">Cap hits</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => {
              const r = run.result;
              const d = ev100Decimals(r.evPer100);
              return (
                <tr key={run.id} className="h-12 border-b border-glass-border last:border-0">
                  <td className="py-2 text-left">
                    <span className="inline-flex items-center gap-2 text-fg">
                      <span aria-hidden="true" className="size-2 rounded-full" style={{ background: seriesColor(run.colorIndex) }} />
                      {runLabel(r)}
                      {r.stopReason === "cancelled" && <Badge>Partial</Badge>}
                    </span>
                  </td>
                  <td className="py-2 text-right text-fg">
                    {formatSigned(r.evPer100.value, d)} ± {formatNumber(half(r.evPer100), d)}
                  </td>
                  <td className="py-2 text-right text-fg">
                    {formatSigned(r.evPerUnitBet.value * 100, 2)}% ± {formatNumber(half(r.evPerUnitBet) * 100, 2)}
                  </td>
                  <td className="py-2 text-right text-fg-secondary">
                    {formatRate(r.handRates.win)} / {formatRate(r.handRates.loss)} / {formatRate(r.handRates.push)}
                  </td>
                  <td className="py-2 text-right text-fg-secondary">{formatRate(r.roundRates.blackjack, 2)}</td>
                  <td className="py-2 text-right text-fg-secondary">{formatHands(r.rounds)}</td>
                  <td className="py-2 text-right text-fg-secondary">{formatNumber(r.totalWagered, 1)}</td>
                  <td className="py-2 text-right text-fg">{formatSigned(r.netUnits, 1)}</td>
                  <td className="py-2 text-right text-fg-secondary">{r.capHits !== undefined ? formatHands(r.capHits) : <span aria-label="Not applicable">—</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Glass>
  );
}
