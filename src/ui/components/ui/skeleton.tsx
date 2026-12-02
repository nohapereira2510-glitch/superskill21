import { cn } from "@/ui/lib/utils";

/** Static placeholder (no shimmer, no pulse). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-md bg-glass-pill", className)} />;
}
