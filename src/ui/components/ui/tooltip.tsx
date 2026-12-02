import * as RT from "@radix-ui/react-tooltip";
import type { ReactNode } from "react";
import { cn } from "@/ui/lib/utils";

export const TooltipProvider = RT.Provider;

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  open?: boolean | undefined;
  className?: string;
}

/** surface-solid tooltip (no blur), 8px arrow. Used for disabled reasons and shortcut hints. */
export function Tooltip({ content, children, side = "top", open, className }: TooltipProps) {
  return (
    <RT.Root delayDuration={300} {...(open !== undefined ? { open } : {})}>
      <RT.Trigger asChild>{children}</RT.Trigger>
      <RT.Portal>
        <RT.Content
          side={side}
          sideOffset={8}
          className={cn(
            "surface-solid z-(--z-tooltip) max-w-60 rounded-sm px-2.5 py-1.5 text-sm text-fg",
            "data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
            className,
          )}
        >
          {content}
          <RT.Arrow className="fill-surface-3" width={12} height={6} />
        </RT.Content>
      </RT.Portal>
    </RT.Root>
  );
}
