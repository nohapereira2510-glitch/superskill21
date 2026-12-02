import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, MouseEvent, Ref } from "react";
import { cn } from "@/ui/lib/utils";

/**
 * Button (components.md: Button variants). Press = scale-96 + a tint pseudo-element,
 * never a background-color transition on glass. Disabled = aria-disabled (still focusable).
 */
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap",
    "font-medium",
    "motion-safe:transition-transform motion-safe:duration-(--duration-press) motion-safe:ease-out",
    "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:opacity-0",
    "motion-safe:before:transition-opacity before:duration-(--duration-press)",
    "[&_svg]:size-[18px] [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-fg-on-accent shadow-glass-1 hover:bg-accent-hover active:bg-accent-pressed data-[pressed=true]:bg-accent-pressed",
        glass: "glass-0 text-fg before:bg-glass-pill hover:before:opacity-100 active:before:bg-glass-pill-strong",
        action:
          "glass-0 text-fg before:bg-glass-pill hover:before:opacity-100 active:before:bg-glass-pill-strong data-[pressed=true]:before:bg-glass-pill-strong data-[pressed=true]:before:opacity-100",
        ghost: "text-fg-secondary hover:bg-glass-pill hover:text-fg active:bg-glass-pill-strong",
        link: "h-auto px-0 text-accent underline-offset-4 hover:text-accent-hover hover:underline",
      },
      size: {
        sm: "h-9 rounded-md px-3 text-sm",
        md: "h-11 rounded-md px-4 text-sm",
        lg: "h-12 rounded-md px-6 text-base",
        icon: "size-11 rounded-full",
        iconSm: "size-9 rounded-full",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "glass", size: "md" },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Soft-disable: stays focusable, ignores clicks, shows the disabled look. */
  softDisabled?: boolean;
  /** Visual press state for keyboard shortcuts (Juno row 5). */
  pressed?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ className, variant, size, asChild = false, softDisabled = false, pressed = false, onClick, ref, ...rest }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (softDisabled) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };
  return (
    <Comp
      ref={ref}
      aria-disabled={softDisabled || undefined}
      data-pressed={pressed || undefined}
      className={cn(
        buttonVariants({ variant, size }),
        !softDisabled && "motion-safe:active:scale-96 motion-safe:data-[pressed=true]:scale-96",
        softDisabled && "cursor-default text-fg-muted before:hidden hover:bg-transparent [&_kbd]:opacity-60",
        softDisabled && variant === "primary" && "bg-glass-pill-strong text-fg-muted shadow-none hover:bg-glass-pill-strong",
        className,
      )}
      onClick={handleClick}
      {...rest}
    />
  );
}
