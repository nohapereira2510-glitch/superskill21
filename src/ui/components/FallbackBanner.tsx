import { CloudOff, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { copy } from "@/ui/lib/copy";
import { duration, ease } from "@/ui/theme/motion";
import { Button } from "./ui/button";

export interface FallbackBannerProps {
  retrying: boolean;
  canRetry: boolean;
  onRetry: () => void;
  onDismiss: () => void;
}

/** Card-service fallback banner (Juno row 21): neutral, persistent, role="status". */
export function FallbackBanner({ retrying, canRetry, onRetry, onDismiss }: FallbackBannerProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      role="status"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? duration.fast : duration.base, ease: ease.out }}
      className="glass-3 flex max-w-2xl flex-wrap items-center gap-x-3 gap-y-2 rounded-lg px-4 py-3"
    >
      <CloudOff className="size-[18px] shrink-0 text-fg-secondary" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-56 text-sm text-fg">{retrying ? copy.apiRetrying : copy.apiFallback}</p>
      <Button variant="glass" size="sm" softDisabled={!canRetry || retrying} onClick={onRetry} title={canRetry ? undefined : "Finish this hand first."}>
        {copy.apiRetry}
      </Button>
      <Button variant="ghost" size="iconSm" aria-label="Dismiss" onClick={onDismiss}>
        <X aria-hidden="true" />
      </Button>
    </motion.div>
  );
}
