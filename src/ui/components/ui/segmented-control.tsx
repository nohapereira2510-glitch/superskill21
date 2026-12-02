import { motion } from "motion/react";
import { useId, useRef, type KeyboardEvent } from "react";
import { spring } from "@/ui/theme/motion";
import { cn } from "@/ui/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly SegmentedOption<T>[];
  "aria-label": string;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}

/** Radiogroup with a sliding pill (components.md: SegmentedControl). Arrow keys move the selection. */
export function SegmentedControl<T extends string>({ value, onValueChange, options, size = "sm", disabled = false, className, ...rest }: SegmentedControlProps<T>) {
  const layoutId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const i = options.findIndex((o) => o.value === value);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % options.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + options.length) % options.length;
    if (next < 0) return;
    e.preventDefault();
    const o = options[next];
    if (o) {
      onValueChange(o.value);
      refs.current[next]?.focus();
    }
  };
  return (
    <div role="radiogroup" aria-label={rest["aria-label"]} aria-disabled={disabled || undefined} onKeyDown={onKey} className={cn("glass-0 inline-flex rounded-full p-0.5", className)}>
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => !disabled && onValueChange(o.value)}
            className={cn(
              "focus-ring-inset relative rounded-full font-medium tabular-nums",
              size === "sm" ? "h-7 px-3 text-xs" : "h-9 px-4 text-sm",
              selected ? "text-fg" : "text-fg-secondary hover:text-fg",
              disabled && "cursor-default",
            )}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={spring.ui}
                className="absolute inset-0 rounded-full bg-glass-pill-strong shadow-[inset_0_1px_0_var(--glass-highlight)]"
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
