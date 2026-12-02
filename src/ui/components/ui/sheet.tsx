import * as RD from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/ui/lib/utils";
import { Button } from "./button";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Sheet on Radix Dialog (focus trap, Esc closes, focus returns to the trigger).
 * Desktop: right side. Mobile: bottom sheet. Scrim is never blurred.
 */
export function Sheet({ open, onOpenChange, title, description, children, footer }: SheetProps) {
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-(--z-overlay) bg-scrim data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <RD.Content
          className={cn(
            "glass-3 fixed z-(--z-overlay) flex flex-col text-fg",
            "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[26rem] md:rounded-none md:rounded-l-xl",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:duration-300 data-[state=closed]:duration-200",
            "data-[state=open]:slide-in-from-bottom md:data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-bottom md:data-[state=closed]:slide-out-to-right",
            "motion-reduce:data-[state=open]:slide-in-from-bottom-0 motion-reduce:md:data-[state=open]:slide-in-from-right-0",
          )}
        >
          <div aria-hidden="true" className="mx-auto mt-2 h-1 w-9 rounded-full bg-glass-pill-strong md:hidden" />
          <div className="flex items-center justify-between gap-4 px-6 pt-4 pb-2">
            <RD.Title className="text-lg font-semibold">{title}</RD.Title>
            <RD.Close asChild>
              <Button variant="ghost" size="iconSm" aria-label="Close">
                <X aria-hidden="true" />
              </Button>
            </RD.Close>
          </div>
          {description !== undefined ? (
            <RD.Description className="px-6 text-sm text-fg-secondary">{description}</RD.Description>
          ) : (
            <RD.Description className="sr-only">{title}</RD.Description>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-glass-border px-6 py-4 pb-[calc(1rem+var(--safe-bottom))]">{footer}</div>}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}
