import * as RD from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  footer: ReactNode;
}

/** Confirmation dialog on Radix Dialog: glass-3, scrim never blurred. */
export function Dialog({ open, onOpenChange, title, description, footer }: DialogProps) {
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-(--z-overlay) bg-scrim data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <RD.Content className="glass-3 fixed top-1/2 left-1/2 z-(--z-overlay) w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl p-6 text-fg data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98">
          <RD.Title className="text-lg font-semibold">{title}</RD.Title>
          <RD.Description className="mt-2 text-sm text-fg-secondary">{description}</RD.Description>
          <div className="mt-6 flex justify-end gap-2">{footer}</div>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}
