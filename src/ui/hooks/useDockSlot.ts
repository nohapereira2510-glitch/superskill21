import { createContext, useContext } from "react";

/** The mobile bottom dock's action slot (Play renders its ActionBar into it: one blurred surface). */
export const DockSlotContext = createContext<HTMLElement | null>(null);

export function useDockSlot(): HTMLElement | null {
  return useContext(DockSlotContext);
}
