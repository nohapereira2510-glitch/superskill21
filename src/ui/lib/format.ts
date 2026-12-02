/** Number formatting for units, percentages and hands (presentation-guide.md §2). True minus sign. */
const MINUS = "−";

function fmt(value: number, decimals: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(value));
}

/** Unsigned magnitude with a true minus for negatives: "−0.35", "1,000". */
export function formatNumber(value: number, decimals = 0): string {
  const rounded = Number(value.toFixed(decimals));
  return (rounded < 0 ? MINUS : "") + fmt(rounded, decimals);
}

/** Always signed: "+0.35", "−0.35", "0.00" for zero. */
export function formatSigned(value: number, decimals = 2): string {
  const rounded = Number(value.toFixed(decimals));
  if (rounded === 0) return fmt(0, decimals);
  return (rounded > 0 ? "+" : MINUS) + fmt(rounded, decimals);
}

/** Fraction 0..1 as a percent: 0.426 → "42.6%". */
export function formatRate(fraction: number, decimals = 1): string {
  return `${fmt(fraction * 100, decimals)}%`;
}

/** Signed percent from a fraction: −0.0035 → "−0.35%". */
export function formatSignedPercent(fraction: number, decimals = 2): string {
  return `${formatSigned(fraction * 100, decimals)}%`;
}

export function formatHands(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

/** Compact rate: 185000 → "185k". */
export function formatCompact(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n).toLowerCase();
}

/** Units without trailing zeros: 1.5 → "1.5", 2 → "2". */
export function formatUnits(n: number): string {
  const s = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Math.abs(n));
  return (n < 0 ? MINUS : "") + s;
}

export function formatSignedUnits(n: number): string {
  if (n === 0) return "0";
  return (n > 0 ? "+" : MINUS) + formatUnits(Math.abs(n));
}

/** "unit" when the magnitude is exactly 1 (also −1 and +1), otherwise "units" (0, 0.5, 1.5, 2…). */
export function unitWord(n: number): "unit" | "units" {
  return Math.abs(n) === 1 ? "unit" : "units";
}

/** "1 unit", "1.5 units", "−1 unit". */
export function formatUnitCount(n: number): string {
  return `${formatUnits(n)} ${unitWord(n)}`;
}

/** "+1 unit", "−1 unit", "0 units". */
export function formatSignedUnitCount(n: number): string {
  return `${formatSignedUnits(n)} ${unitWord(n)}`;
}

export { MINUS };
