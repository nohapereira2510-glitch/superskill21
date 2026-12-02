import type { HTMLAttributes } from "react";
import { cn } from "@/ui/lib/utils";

const LEVEL_CLASS = {
  0: "glass-0 rounded-lg",
  1: "glass-1 rounded-lg",
  2: "glass-2 rounded-xl",
  3: "glass-3 rounded-xl",
} as const;

export interface GlassProps extends HTMLAttributes<HTMLDivElement> {
  level: 0 | 1 | 2 | 3;
  /** Use the solid surface (no blur), for extra overlays beyond the blur budget. */
  solid?: boolean;
}

/** The one way to make a glass surface (components.md: Glass). Never nest two blurred levels. */
export function Glass({ level, solid = false, className, ...rest }: GlassProps) {
  return <div className={cn(solid ? "surface-solid rounded-lg" : LEVEL_CLASS[level], className)} {...rest} />;
}
