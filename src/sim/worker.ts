/**
 * Web Worker adapter (ADR 0003): SimWorkerRequest in, SimWorkerResponse out. All logic
 * lives in runSimulation; this file only routes messages. Create it from the UI with
 *   new Worker(new URL("../../sim/worker.ts", import.meta.url), { type: "module" })
 */
import type { SimWorkerRequest, SimWorkerResponse } from "@/engine/types";
import { runSimulation, validateSimConfig } from "./run-simulation";

interface WorkerScope {
  postMessage(message: SimWorkerResponse): void;
  onmessage: ((event: MessageEvent<SimWorkerRequest>) => void) | null;
}

const scope = self as unknown as WorkerScope;
const runs = new Map<string, AbortController>();

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

async function run(runId: string, request: Extract<SimWorkerRequest, { type: "run" }>): Promise<void> {
  const invalid = validateSimConfig(request.config);
  if (invalid) {
    scope.postMessage({ type: "error", runId, message: invalid });
    return;
  }
  const controller = new AbortController();
  runs.set(runId, controller);
  try {
    const result = await runSimulation(request.config, {
      signal: controller.signal,
      // One progress message per chunk (50k rounds, about every 50 ms at full speed).
      onProgress: (progress) => scope.postMessage({ type: "progress", runId, progress }),
    });
    scope.postMessage({ type: "result", runId, result });
  } catch (e) {
    scope.postMessage({ type: "error", runId, message: message(e) });
  } finally {
    runs.delete(runId);
  }
}

scope.onmessage = (event) => {
  const msg = event.data;
  switch (msg.type) {
    case "run":
      void run(msg.runId, msg);
      break;
    case "cancel":
      runs.get(msg.runId)?.abort();
      break;
    default: {
      const never: never = msg;
      scope.postMessage({ type: "error", runId: "", message: `Unknown message ${JSON.stringify(never)}` });
    }
  }
};
