import type { ReactNode } from "react";
import { cn } from "@/ui/lib/utils";

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-5 items-center rounded-full bg-glass-pill-strong px-2 text-xs font-medium text-fg", className)}>{children}</span>;
}
