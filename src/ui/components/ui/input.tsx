import { CircleAlert } from "lucide-react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/ui/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string | undefined;
  errorId?: string;
}

/** glass-0 field; errors use border-danger + icon + text (never color alone). */
export function Input({ error, errorId, className, ...rest }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <input
        aria-invalid={error ? true : undefined}
        aria-describedby={error && errorId ? errorId : undefined}
        className={cn(
          "glass-0 h-11 w-full rounded-md px-3 text-sm tabular-nums text-fg placeholder:text-fg-muted read-only:opacity-70",
          error && "border-danger",
          className,
        )}
        {...rest}
      />
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs text-danger">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="text-fg">{error}</span>
        </p>
      )}
    </div>
  );
}
