import { ChevronDown, Info } from "lucide-react";
import { useState } from "react";
import h17 from "@/strategies/data/6d-h17-das-ls.json";
import s17 from "@/strategies/data/6d-s17-das-ls.json";
import { Glass } from "@/ui/components/ui/glass";
import { SegmentedControl } from "@/ui/components/ui/segmented-control";
import { useLab } from "@/ui/hooks/useLab";
import { copy } from "@/ui/lib/copy";
import { rulesSummary } from "@/ui/lib/rules";
import { cn } from "@/ui/lib/utils";

type Table = "hard" | "soft" | "pairs";
type Code = "H" | "S" | "D" | "Ds" | "P" | "Rh" | "Rs" | "Rp";

interface ChartJson {
  dealer: readonly string[];
  hard: Record<string, readonly string[]>;
  soft: Record<string, readonly string[]>;
  pairs: Record<string, readonly string[]>;
}

const CELL: Record<Code, { fill: string; main: string; alt: string; words: string }> = {
  H: { fill: "bg-act-hit", main: "H", alt: "", words: "hit" },
  S: { fill: "bg-act-stand", main: "S", alt: "", words: "stand" },
  D: { fill: "bg-act-double", main: "D", alt: "h", words: "double, otherwise hit" },
  Ds: { fill: "bg-act-double", main: "D", alt: "s", words: "double, otherwise stand" },
  P: { fill: "bg-act-split", main: "P", alt: "", words: "split" },
  Rh: { fill: "bg-act-surrender", main: "R", alt: "h", words: "surrender, otherwise hit" },
  Rs: { fill: "bg-act-surrender", main: "R", alt: "s", words: "surrender, otherwise stand" },
  Rp: { fill: "bg-act-surrender", main: "R", alt: "p", words: "surrender, otherwise split" },
};

function rowsFor(json: ChartJson, table: Table): { key: string; label: string; spoken: string; cells: readonly string[] }[] {
  if (table === "hard") {
    const keys = ["17", "16", "15", "14", "13", "12", "11", "10", "9", "8"];
    return keys.map((k) => ({ key: k, label: k === "17" ? "17+" : k === "8" ? "8−" : k, spoken: `Hard ${k === "17" ? "17 or more" : k === "8" ? "8 or less" : k}`, cells: json.hard[k] ?? [] }));
  }
  if (table === "soft") {
    return ["A9", "A8", "A7", "A6", "A5", "A4", "A3", "A2"].map((k) => ({ key: k, label: `A,${k.slice(1)}`, spoken: `Soft ${Number(k.slice(1)) + 11}`, cells: json.soft[k] ?? [] }));
  }
  return ["AA", "TT", "99", "88", "77", "66", "55", "44", "33", "22"].map((k) => {
    const c = k === "TT" ? "10" : k[0] === "A" ? "A" : (k[0] ?? "");
    return { key: k, label: `${c},${c}`, spoken: `Pair of ${c === "A" ? "aces" : `${c}s`}`, cells: json.pairs[k] ?? [] };
  });
}

const GLOSSARY: { id: string; term: string; text: string }[] = [
  { id: "ci", term: "95% confidence interval", text: "The range the true EV very likely falls in, given the hands played. More hands means a narrower range." },
  { id: "das", term: "DAS", text: "Double after split, meaning you may double on a hand created by splitting." },
  { id: "ev", term: "EV (expected value)", text: "The average result per hand over the long run, in units. −0.005 means you'd expect to lose about half a unit every 100 one-unit hands." },
  { id: "houseEdge", term: "House edge", text: "The casino's average advantage, as a percentage of each bet. An edge of 0.5% means losing about 0.5 units per 100 units bet, on average." },
  { id: "insurance", term: "Insurance", text: "A side bet that the dealer has blackjack, offered when they show an Ace. Basic strategy declines it." },
  { id: "surrender", term: "Late surrender", text: "Give up half your bet after the dealer checks for blackjack." },
  { id: "penetration", term: "Penetration", text: "How much of the shoe is dealt before reshuffling. Deeper penetration helps counting." },
  { id: "riskOfRuin", term: "Risk of ruin", text: "The chance of losing the whole starting bankroll with this strategy and bet size." },
  { id: "runningCount", term: "Running count", text: "A tally of cards seen. In Hi-Lo, 2–6 add 1, 7–9 add 0, and tens and aces subtract 1." },
  { id: "s17h17", term: "S17 / H17", text: "Whether the dealer stands or hits on soft 17. H17 is slightly worse for the player." },
  { id: "softHand", term: "Soft hand", text: "A hand where an Ace counts as 11 without busting, like Ace-6 (soft 17)." },
  { id: "stdev", term: "Standard deviation", text: "How much results swing from hand to hand. Bigger swings need a bigger bankroll." },
  { id: "trueCount", term: "True count", text: "The running count divided by the number of decks left. A higher true count means more tens and aces remain, which slightly favours the player." },
];

/** Learn (screens/learn.md): color-coded basic strategy grid from Lou's JSON, plus a glossary. */
export function LearnScreen() {
  const { rules } = useLab();
  const [table, setTable] = useState<Table>("hard");
  const json = (rules.dealerHitsSoft17 ? h17 : s17) as ChartJson;
  const exact = rules.decks >= 4 && rules.surrender === "late" && rules.doubleAfterSplit && rules.doubleOn === "any2";
  const rows = rowsFor(json, table);
  return (
    <div className="mx-auto w-full max-w-app px-4 pt-6 md:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-fg">Learn</h1>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Glass level={2} className="space-y-4 p-4 md:p-6 lg:col-span-8" id="chart">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-fg">
              Basic strategy for <span className="tabular-nums">{rulesSummary(rules)}</span>
            </h2>
            <SegmentedControl<Table>
              aria-label="Strategy table"
              value={table}
              onValueChange={setTable}
              options={[
                { value: "hard", label: "Hard" },
                { value: "soft", label: "Soft" },
                { value: "pairs", label: "Pairs" },
              ]}
            />
          </div>
          {!exact && (
            <div className="glass-0 flex items-center gap-3 rounded-lg px-4 py-3">
              <Info className="size-[18px] shrink-0 text-fg-secondary" aria-hidden="true" />
              <p className="text-sm text-fg">No chart for these exact rules yet. Showing the closest default (4–8 decks, DAS, late surrender).</p>
            </div>
          )}
          <div className="overflow-x-auto rounded-lg bg-chart-surface p-3">
            <table className="w-full border-separate border-spacing-0.5" data-testid="strategy-grid">
              <caption className="sr-only">
                {table} totals against the dealer up-card. H hit, S stand, D double, P split, R surrender.
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 bg-chart-surface pr-2 text-right text-xs font-medium tracking-label text-fg-muted uppercase">
                    You
                  </th>
                  {json.dealer.map((u) => (
                    <th key={u} scope="col" className="h-7 text-center text-xs font-semibold tabular-nums text-fg-secondary">
                      {u}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <th scope="row" className="sticky left-0 w-10 bg-chart-surface pr-2 text-right text-xs font-semibold whitespace-nowrap tabular-nums text-fg">
                      {row.label}
                    </th>
                    {row.cells.map((c, i) => {
                      const cell = CELL[c as Code] ?? CELL.H;
                      const up = json.dealer[i] ?? "";
                      return (
                        <td
                          key={i}
                          aria-label={`${row.spoken} against dealer ${up === "A" ? "Ace" : up}: ${cell.words}`}
                          className={cn("h-7 min-w-6 rounded-xs text-center text-sm font-semibold tabular-nums text-fg md:h-9 md:min-w-9", cell.fill)}
                        >
                          <span aria-hidden="true">
                            {cell.main}
                            {cell.alt && <span className="text-xs font-medium">{cell.alt}</span>}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs font-medium tracking-label text-fg-muted uppercase">Dealer up-card across the top</p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-fg-secondary">
            {(
              [
                ["H", "Hit", "bg-act-hit"],
                ["S", "Stand", "bg-act-stand"],
                ["D", "Double", "bg-act-double"],
                ["P", "Split", "bg-act-split"],
                ["R", "Surrender", "bg-act-surrender"],
              ] as const
            ).map(([l, w, f]) => (
              <span key={l} className="inline-flex items-center gap-1.5">
                <span className={cn("inline-flex size-4 items-center justify-center rounded-xs text-[10px] font-semibold text-fg", f)} aria-hidden="true">
                  {l}
                </span>
                {w}
              </span>
            ))}
            <span>Small letter = what to do if the first move isn't allowed (Ds = double, otherwise stand).</span>
          </div>
        </Glass>
      </div>

      <h2 id="glossary" className="mt-10 scroll-mt-20 text-lg font-semibold text-fg">
        Glossary
      </h2>
      <div className="glass-0 mt-3 max-w-reading divide-y divide-glass-border rounded-lg">
        {GLOSSARY.map((g) => (
          <details key={g.id} id={`glossary-${g.id}`} className="group">
            <summary className="focus-ring-inset flex h-12 cursor-pointer list-none items-center justify-between rounded-lg px-4 text-base font-medium text-fg hover:bg-glass-pill [&::-webkit-details-marker]:hidden">
              {g.term}
              <ChevronDown className="size-4 text-fg-secondary motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="px-4 pb-4 text-base leading-relaxed text-fg-secondary">{g.text}</p>
          </details>
        ))}
      </div>

      <section id="about" className="mt-10 max-w-reading scroll-mt-20 space-y-2">
        <h2 className="text-lg font-semibold text-fg">About this lab</h2>
        <p className="text-sm text-fg-secondary">{copy.disclaimerLong}</p>
        <p className="text-sm text-fg-secondary">{copy.aboutData}</p>
      </section>
    </div>
  );
}
