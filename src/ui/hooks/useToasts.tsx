import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Info } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/ui/lib/utils";
import { duration, ease } from "@/ui/theme/motion";

interface ToastItem {
  id: number;
  message: string;
}
type Toast = (message: string) => void;
const ToastContext = createContext<Toast>(() => {});

/** Sonner-style toasts (Juno row 20). Max 2; only the first is blurred (one blurred overlay at a time). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);
  const toast = useCallback<Toast>((message) => {
    const id = nextId.current++;
    setItems((prev) => [...prev.filter((p) => p.message !== message), { id, message }].slice(-2));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setItems((prev) => prev.filter((p) => p.id !== id));
    }, 2500);
    timers.current.add(timer);
  }, []);
  const reduce = useReducedMotion();
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--header-h)+12px)] z-(--z-toast) flex flex-col items-center gap-2 px-4">
        <AnimatePresence initial={false}>
          {items.map((t, i) => (
            <motion.div
              key={t.id}
              role="status"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: reduce ? duration.fast : duration.enter, ease: ease.out } }}
              exit={{ opacity: 0, transition: { duration: duration.quick, ease: ease.in } }}
              className={cn("flex max-w-sm items-center gap-3 rounded-lg px-4 py-3", i === 0 ? "glass-3" : "surface-solid")}
            >
              <Info className="size-[18px] shrink-0 text-fg-secondary" aria-hidden="true" />
              <p className="text-sm font-medium text-fg">{t.message}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): Toast {
  return useContext(ToastContext);
}
