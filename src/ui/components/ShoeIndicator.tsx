import type { GameState } from "@/engine/types";
import { usePlaySession } from "@/ui/hooks/usePlaySession";
import { CardBack } from "./CardBack";
import { Tooltip } from "./ui/tooltip";

/** Shoe chip: mini card back (the card-flight origin), source label and penetration bar. */
export function ShoeIndicator({ shoe }: { shoe: GameState["shoe"] | null }) {
  const { shoeOriginRef } = usePlaySession();
  const dealt = shoe ? (shoe.total - shoe.remaining) / shoe.total : 0;
  const pct = Math.round(dealt * 100);
  return (
    <Tooltip content={`${pct}% of the shoe dealt`}>
      <div tabIndex={0} className="glass-0 inline-flex h-8 items-center gap-2 rounded-full pr-3 pl-2" aria-label={`${shoe?.source === "api" ? "Online deck" : "Offline deck"}, ${pct}% of the shoe dealt`}>
        <span
          ref={(el) => {
            shoeOriginRef.current = el;
          }}
          className="block h-[17px] w-3 overflow-hidden rounded-[2px]"
        >
          <CardBack label={null} />
        </span>
        <span className="text-sm whitespace-nowrap text-fg">{shoe === null ? "Shuffling…" : shoe.source === "api" ? "Online deck" : "Offline deck"}</span>
        <span className="h-1 w-12 overflow-hidden rounded-full bg-glass-pill" aria-hidden="true">
          <span className="block h-full w-full origin-left bg-fg-secondary motion-safe:transition-transform motion-safe:duration-400" style={{ transform: `scaleX(${1 - dealt})` }} />
        </span>
      </div>
    </Tooltip>
  );
}
