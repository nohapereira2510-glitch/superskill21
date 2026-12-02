import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { ease } from "@/ui/theme/motion";

export interface CountUpProps {
  value: number;
  format: (v: number) => string;
  /** Seconds. */
  duration?: number;
  delay?: number;
  /** Start value on first mount (defaults to `value`, so no count on mount). */
  from?: number;
  className?: string;
}

/**
 * Count-up number (React Bits "CountUp" behavior, built with Motion). Fixed decimals via `format`,
 * width reserved in ch so nothing shifts, aria-hidden while counting with an sr-only final value.
 */
export function CountUp({ value, format, duration = 0.6, delay = 0, from, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from ?? value);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce || shown.current === value) {
      el.textContent = format(value);
      shown.current = value;
      return;
    }
    const controls = animate(shown.current, value, {
      duration,
      delay,
      ease: ease.out,
      onUpdate: (v) => {
        shown.current = v;
        el.textContent = format(v);
      },
      onComplete: () => {
        shown.current = value;
        el.textContent = format(value);
      },
    });
    return () => controls.stop();
  }, [value, format, duration, delay, reduce]);
  const final = format(value);
  return (
    <span className={className} style={{ display: "inline-block", minWidth: `${final.length}ch` }}>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {format(shown.current)}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
