import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_RULES, type RuleSet, type SimResult } from "@/engine/types";

export type TabId = "play" | "simulate" | "results" | "learn";

export interface SessionRun {
  readonly id: string;
  readonly result: SimResult;
  readonly finishedAt: number;
  /** Index into the chart palette (chart-1..6), fixed for the run's lifetime. */
  readonly colorIndex: number;
}

export const MAX_RUNS = 6;

interface LabValue {
  tab: TabId;
  setTab: (tab: TabId) => void;
  rules: RuleSet;
  setRules: (rules: RuleSet) => void;
  runs: readonly SessionRun[];
  addRun: (result: SimResult) => SessionRun;
  removeRun: (id: string) => void;
  selectedRunId: string | null;
  selectRun: (id: string) => void;
  resultsUnseen: boolean;
}

const LabContext = createContext<LabValue | null>(null);

/** Session state shared by every screen: tab, the one rule set, and up to 6 finished runs (newest first). */
export function LabProvider({ children, initialTab = "play" }: { children: ReactNode; initialTab?: TabId }) {
  const [tab, setTabState] = useState<TabId>(initialTab);
  const [rules, setRules] = useState<RuleSet>(DEFAULT_RULES);
  const [runs, setRuns] = useState<readonly SessionRun[]>([]);
  const [selectedRunId, setSelected] = useState<string | null>(null);
  const [resultsUnseen, setUnseen] = useState(false);

  const setTab = useCallback((t: TabId) => {
    setTabState(t);
    if (t === "results") setUnseen(false);
  }, []);

  const addRun = useCallback((result: SimResult) => {
    const id = `run-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
    let created: SessionRun | null = null;
    setRuns((prev) => {
      const used = new Set(prev.slice(0, MAX_RUNS - 1).map((r) => r.colorIndex));
      let colorIndex = 0;
      while (used.has(colorIndex) && colorIndex < MAX_RUNS - 1) colorIndex++;
      created = { id, result, finishedAt: Date.now(), colorIndex };
      return [created, ...prev].slice(0, MAX_RUNS);
    });
    setSelected(id);
    setUnseen(true);
    return created ?? { id, result, finishedAt: Date.now(), colorIndex: 0 };
  }, []);

  const removeRun = useCallback((id: string) => {
    setRuns((prev) => prev.filter((r) => r.id !== id));
    setSelected((cur) => (cur === id ? null : cur));
  }, []);

  const value = useMemo<LabValue>(
    () => ({ tab, setTab, rules, setRules, runs, addRun, removeRun, selectedRunId, selectRun: setSelected, resultsUnseen }),
    [tab, setTab, rules, runs, addRun, removeRun, selectedRunId, resultsUnseen],
  );
  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab(): LabValue {
  const v = useContext(LabContext);
  if (!v) throw new Error("useLab must be used inside <LabProvider>");
  return v;
}
