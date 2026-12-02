import type { Action } from "@/engine/types";
import { ACTION_KEY, ACTION_LABEL } from "@/ui/lib/actionReasons";
import { cn } from "@/ui/lib/utils";
import { Button } from "./ui/button";
import { Kbd } from "./ui/kbd";
import { Tooltip } from "./ui/tooltip";

export interface ActionButtonProps {
  action: Action;
  enabled: boolean;
  reason: string;
  hinted: boolean;
  pressed: boolean;
  onAct: (action: Action) => void;
}

/** One of the five table actions: label + keycap, aria-disabled with a reason tooltip, static hint ring. */
export function ActionButton({ action, enabled, reason, hinted, pressed, onAct }: ActionButtonProps) {
  const label = ACTION_LABEL[action];
  const key = ACTION_KEY[action];
  return (
    <Tooltip content={enabled ? `${label} (${key})` : reason}>
      <Button
        variant="action"
        size="lg"
        softDisabled={!enabled}
        pressed={pressed}
        aria-keyshortcuts={key}
        aria-describedby={undefined}
        onClick={() => onAct(action)}
        className={cn("min-w-0 flex-1 px-2 max-sm:gap-1 max-sm:px-1 max-sm:text-sm max-[399px]:[&_kbd]:hidden", hinted && "shadow-[inset_0_0_0_2px_var(--accent)]")}
        data-action={action}
      >
        {hinted && (
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-accent px-1.5 text-xs font-medium text-fg-on-accent">Hint</span>
        )}
        <span className={cn(action === "surrender" && "max-sm:text-xs")}>{label}</span>
        <Kbd>{key}</Kbd>
      </Button>
    </Tooltip>
  );
}
