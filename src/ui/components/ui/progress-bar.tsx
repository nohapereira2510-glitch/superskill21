import { cn } from "@/ui/lib/utils";

export interface ProgressBarProps {
  /** 0..1 */
  value: number;
  label: string;
  tone?: "accent" | "neutral";
  className?: string;
  indeterminate?: boolean;
}

/** Track clips an unrounded scaleX fill, so the end cap never squashes (components.md). */
export function ProgressBar({ value, label, tone = "accent", className, indeterminate = false }: ProgressBarProps) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      {...(indeterminate ? {} : { "aria-valuenow": pct })}
      className={cn("h-2 overflow-hidden rounded-full bg-glass-pill", className)}
    >
      <div
        className={cn(
          "h-full w-full origin-left",
          tone === "accent" ? "bg-accent" : "bg-fg-secondary",
          !indeterminate && "motion-safe:transition-transform motion-safe:duration-(--duration-fast) motion-safe:ease-linear",
        )}
        style={{ transform: `scaleX(${indeterminate ? 0.3 : value})` }}
      />
    </div>
  );
}
