import { cn } from "@/ui/lib/utils";

const BODY: Record<number, string> = { 1: "bg-chip-1", 5: "bg-chip-5", 25: "bg-chip-25", 100: "bg-chip-100" };

/** Solid bet chip (style-guide.md §11): denomination body, 6 inlay dashes, inlay disc with the value. Never glass. */
export function Chip({ value, size = 48, className }: { value: number; size?: 40 | 48; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative inline-flex shrink-0 items-center justify-center rounded-full shadow-card", BODY[value] ?? "bg-chip-1", className)}
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "repeating-conic-gradient(from -8deg, var(--chip-inlay) 0deg 16deg, transparent 16deg 60deg)",
          mask: "radial-gradient(circle, transparent 62%, black 63%, black 88%, transparent 89%)",
          WebkitMask: "radial-gradient(circle, transparent 62%, black 63%, black 88%, transparent 89%)",
        }}
      />
      <span className="relative inline-flex size-[62%] items-center justify-center rounded-full bg-chip-inlay text-xs font-semibold tabular-nums text-chip-ink">
        {value}
      </span>
    </span>
  );
}

/** Break a bet into chip denominations, largest first (display only). */
export function chipBreakdown(bet: number): number[] {
  const out: number[] = [];
  let rest = bet;
  for (const v of [100, 25, 5, 1]) {
    while (rest >= v && out.length < 40) {
      out.push(v);
      rest -= v;
    }
  }
  if (rest > 0) out.push(1);
  return out;
}
