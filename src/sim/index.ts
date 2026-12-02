/** Public simulator API. The UI starts runs through src/sim/worker.ts; tests call runSimulation directly. */
export { runSimulation, validateSimConfig, DEFAULT_CHUNK_SIZE, DEFAULT_SERIES_POINTS, TC_BUCKET_MIN, TC_BUCKET_MAX } from "./run-simulation";
export { Accumulator, CurveSampler, estimate, meanEstimate, ratioEstimate } from "./stats";
