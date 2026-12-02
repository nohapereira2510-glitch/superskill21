import * as RS from "@radix-ui/react-switch";
import { cn } from "@/ui/lib/utils";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

/** Radix Switch (components.md: Switch). Knob carries the state contrast. */
export function Switch({ checked, onCheckedChange, id, disabled, ...rest }: SwitchProps) {
  return (
    <RS.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      {...(id !== undefined ? { id } : {})}
      {...(disabled !== undefined ? { disabled } : {})}
      {...(rest["aria-label"] !== undefined ? { "aria-label": rest["aria-label"] } : {})}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-glass-border",
        "bg-glass-pill-strong data-[state=checked]:bg-accent disabled:opacity-60",
        "after:absolute after:-inset-2.5 after:content-['']",
      )}
    >
      <RS.Thumb
        className={cn(
          "block size-5 translate-x-px rounded-full bg-fg-secondary shadow-glass-1",
          "motion-safe:transition-transform motion-safe:duration-(--duration-quick) motion-safe:ease-out",
          "data-[state=checked]:translate-x-[21px] data-[state=checked]:bg-fg-on-accent",
        )}
      />
    </RS.Root>
  );
}
