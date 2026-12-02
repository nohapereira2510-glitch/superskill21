import * as RSel from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/ui/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

/** Radix Select: glass-0 trigger, surface-solid menu (never blurred). */
export function Select({ value, onValueChange, options, id, disabled, className, ...rest }: SelectProps) {
  return (
    <RSel.Root value={value} onValueChange={onValueChange} {...(disabled !== undefined ? { disabled } : {})}>
      <RSel.Trigger
        {...(id !== undefined ? { id } : {})}
        {...(rest["aria-label"] !== undefined ? { "aria-label": rest["aria-label"] } : {})}
        className={cn(
          "glass-0 inline-flex h-11 min-w-40 items-center justify-between gap-2 rounded-md px-3 text-sm text-fg",
          "data-disabled:opacity-70",
          className,
        )}
      >
        <RSel.Value />
        <RSel.Icon>
          <ChevronDown className="size-4 text-fg-secondary" aria-hidden="true" />
        </RSel.Icon>
      </RSel.Trigger>
      <RSel.Portal>
        <RSel.Content position="popper" sideOffset={6} className="surface-solid z-(--z-overlay) min-w-(--radix-select-trigger-width) rounded-md p-1 shadow-glass-2">
          <RSel.Viewport>
            {options.map((o) => (
              <RSel.Item
                key={o.value}
                value={o.value}
                className="relative flex h-9 cursor-default select-none items-center rounded-sm pl-2 pr-8 text-sm text-fg outline-none data-highlighted:bg-glass-pill"
              >
                <RSel.ItemText>{o.label}</RSel.ItemText>
                <RSel.ItemIndicator className="absolute right-2">
                  <Check className="size-4 text-accent" aria-hidden="true" />
                </RSel.ItemIndicator>
              </RSel.Item>
            ))}
          </RSel.Viewport>
        </RSel.Content>
      </RSel.Portal>
    </RSel.Root>
  );
}
