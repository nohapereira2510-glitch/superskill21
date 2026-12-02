import { cn } from "@/ui/lib/utils";

/** Shortcut keycap inside buttons. Hidden below md (no keyboard on touch). */
export function Kbd({ children, onAccent = false, className }: { children: string; onAccent?: boolean; className?: string }) {
  return (
    <kbd
      aria-hidden="true"
      className={cn(
        "hidden h-5 items-center rounded-xs px-1.5 font-sans text-xs font-medium tabular-nums md:inline-flex",
        onAccent ? "bg-accent-pressed text-fg-on-accent" : "bg-glass-pill text-fg-secondary",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
