import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SimConfig, SimProgress, SimResult, SimWorkerRequest, SimWorkerResponse } from "@/engine/types";
import { useAnnounce } from "./useAnnouncer";
import { useLab } from "./useLab";

export type SimStatus =
  | { readonly kind: "idle" }
  | { readonly kind: "running"; readonly runId: string; readonly config: SimConfig; readonly progress: SimProgress | null; readonly startedAt: number }
  | { readonly kind: "done"; readonly result: SimResult }
  | { readonly kind: "error"; readonly message: string; readonly config: SimConfig };

interface SimValue {
  status: SimStatus;
  run: (config: SimConfig) => void;
  cancel: () => void;
  reset: () => void;
}

const SimContext = createContext<SimValue | null>(null);

/**
 * Owns the simulator worker's lifetime (web-workers skill): created on run, terminated after
 * the result, on cancel timeout and on unmount. Lives at app level so a run survives tab switches.
 */
export function SimulationProvider({ children }: { children: ReactNode }) {
  const { addRun, setTab } = useLab();
  const announce = useAnnounce();
  const [status, setStatus] = useState<SimStatus>({ kind: "idle" });
  const worker = useRef<Worker | null>(null);
  const runIdRef = useRef<string | null>(null);
  const announced = useRef(0);
  const killTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const terminate = useCallback(() => {
    if (killTimer.current) clearTimeout(killTimer.current);
    killTimer.current = null;
    worker.current?.terminate();
    worker.current = null;
  }, []);

  useEffect(() => terminate, [terminate]);

  const run = useCallback(
    (config: SimConfig) => {
      terminate();
      const runId = `sim-${Date.now().toString(36)}`;
      runIdRef.current = runId;
      announced.current = 0;
      let w: Worker;
      try {
        w = new Worker(new URL("../../sim/worker.ts", import.meta.url), { type: "module" });
      } catch (e) {
        setStatus({ kind: "error", message: e instanceof Error ? e.message : String(e), config });
        return;
      }
      worker.current = w;
      w.onmessage = (ev: MessageEvent<SimWorkerResponse>) => {
        const msg = ev.data;
        if (msg.runId !== runIdRef.current) return;
        switch (msg.type) {
          case "progress": {
            const pct = Math.floor((msg.progress.roundsDone / msg.progress.roundsTotal) * 4);
            if (pct > announced.current && pct < 4) {
              announced.current = pct;
              announce(`Simulation ${pct * 25}% done.`);
            }
            setStatus((s) => (s.kind === "running" && s.runId === msg.runId ? { ...s, progress: msg.progress } : s));
            break;
          }
          case "result": {
            terminate();
            runIdRef.current = null;
            const r = msg.result;
            if (r.rounds === 0) {
              setStatus({ kind: "error", message: "The simulation stopped before any hands finished. Check the setup and try again.", config });
              break;
            }
            addRun(r);
            setStatus({ kind: "done", result: r });
            announce(r.stopReason === "cancelled" ? `Stopped at ${r.rounds.toLocaleString("en-US")} hands. Results are partial.` : `Done. ${r.rounds.toLocaleString("en-US")} hands in ${(r.durationMs / 1000).toFixed(1)}s.`);
            setTab("results");
            break;
          }
          case "error":
            terminate();
            runIdRef.current = null;
            setStatus({ kind: "error", message: msg.message, config });
            break;
          default: {
            const never: never = msg;
            void never;
          }
        }
      };
      w.onerror = (ev) => {
        ev.preventDefault();
        terminate();
        runIdRef.current = null;
        setStatus({ kind: "error", message: ev.message || "The simulator worker crashed.", config });
      };
      const req: SimWorkerRequest = { type: "run", runId, config };
      w.postMessage(req);
      setStatus({ kind: "running", runId, config, progress: null, startedAt: performance.now() });
    },
    [addRun, announce, setTab, terminate],
  );

  const cancel = useCallback(() => {
    const runId = runIdRef.current;
    const w = worker.current;
    if (!runId || !w) return;
    const req: SimWorkerRequest = { type: "cancel", runId };
    w.postMessage(req);
    // The worker resolves with a partial result at the next chunk; if it hangs, stop it within 1s.
    killTimer.current = setTimeout(() => {
      if (runIdRef.current !== runId) return;
      terminate();
      runIdRef.current = null;
      setStatus({ kind: "idle" });
    }, 1000);
  }, [terminate]);

  const reset = useCallback(() => setStatus({ kind: "idle" }), []);

  const value = useMemo(() => ({ status, run, cancel, reset }), [status, run, cancel, reset]);
  return <SimContext.Provider value={value}>{children}</SimContext.Provider>;
}

export function useSimulation(): SimValue {
  const v = useContext(SimContext);
  if (!v) throw new Error("useSimulation must be used inside <SimulationProvider>");
  return v;
}
