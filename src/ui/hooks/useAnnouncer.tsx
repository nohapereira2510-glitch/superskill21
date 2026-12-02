import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Announce = (message: string) => void;
const AnnouncerContext = createContext<Announce>(() => {});

/**
 * One polite aria-live region for the whole app (accessible-frontend skill).
 * Messages that arrive within 200ms are joined, so a burst of engine events reads as one sentence.
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState("");
  const pending = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const announce = useCallback<Announce>((message) => {
    if (!message) return;
    pending.current.push(message);
    if (timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      setText(pending.current.join(" "));
      pending.current = [];
    }, 200);
  }, []);
  return (
    <AnnouncerContext.Provider value={announce}>
      {children}
      <div aria-live="polite" aria-atomic="true" role="status" className="sr-only" data-testid="announcer">
        {text}
      </div>
    </AnnouncerContext.Provider>
  );
}

export function useAnnounce(): Announce {
  return useContext(AnnouncerContext);
}

/** Stable no-op-safe memo helper for consumers that need an object. */
export function useAnnouncerApi() {
  const announce = useAnnounce();
  return useMemo(() => ({ announce }), [announce]);
}
