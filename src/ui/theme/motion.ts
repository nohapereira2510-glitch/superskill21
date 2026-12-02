/**
 * Motion tokens (Juno: docs/specs/ux/micro-interactions.md, named by Iris in tokens.md).
 * Durations are in seconds for Motion. Multiply by the deal-speed scale where noted.
 */
export const spring = {
  card: { type: "spring", stiffness: 380, damping: 34, mass: 1 },
  chip: { type: "spring", stiffness: 420, damping: 30, mass: 0.8 },
  ui: { type: "spring", stiffness: 500, damping: 40 },
} as const;

export const ease = {
  out: [0.16, 1, 0.3, 1],
  in: [0.7, 0, 0.84, 0],
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const duration = {
  press: 0.08,
  fast: 0.12,
  quick: 0.15,
  enter: 0.2,
  base: 0.22,
  move: 0.25,
  card: 0.3,
  slow: 0.36,
  count: 0.6,
  chart: 0.7,
} as const;

/** Presentation-queue timings in milliseconds (Juno rows 4, 7, 9, 15). */
export const queueMs = {
  stagger: 100,
  dealerGap: 250,
  flip: 360,
  afterFlip: 150,
  beforeSettle: 300,
  settleStagger: 120,
  reducedStagger: 40,
  card: 300,
} as const;

export type DealSpeed = "normal" | "fast" | "instant";

export function speedScale(speed: DealSpeed): number {
  return speed === "normal" ? 1 : speed === "fast" ? 0.5 : 0;
}
