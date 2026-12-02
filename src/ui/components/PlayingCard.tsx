import { motion, useAnimate, useReducedMotion } from "motion/react";
import { memo, useLayoutEffect, useState } from "react";
import type { Card } from "@/engine/types";
import { usePlaySession } from "@/ui/hooks/usePlaySession";
import { cardAlt, decodedImages } from "@/ui/lib/cards";
import { cn } from "@/ui/lib/utils";
import { duration, ease, speedScale, spring } from "@/ui/theme/motion";
import { CardBack } from "./CardBack";
import { CardFace } from "./CardFace";

export interface PlayingCardProps {
  /** Null while face-down (the hole card's identity never reaches the DOM before the reveal). */
  card: Card | null;
  /** Use the API image when it's already decoded (online deck). */
  useImage: boolean;
  /** Mount without the flight (fast-forward, or a card already on the table). */
  instant: boolean;
  /** Lands rotated 90° (doubled card). */
  doubled?: boolean;
  dimmed?: boolean;
}

/**
 * One card on the table (Juno rows 4, 7, 13). It grows out of the shoe indicator's mini back
 * at 0.4 scale (Iris), tilts −6° → 0, and flips on Y when the hole card is revealed.
 * Transform and opacity only; never blurred.
 */
export const PlayingCard = memo(function PlayingCard({ card, useImage, instant, doubled = false, dimmed = false }: PlayingCardProps) {
  const { shoeOriginRef, speed } = usePlaySession();
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  // Decide once per card: a face never swaps after it's visible.
  const [showImage, setShowImage] = useState(() => useImage && card !== null && decodedImages.has(card.image));
  const [everFaceDown] = useState(card === null);
  const rot = doubled ? 90 : 0;

  useLayoutEffect(() => {
    const el = scope.current;
    if (!el) return;
    const scale = speedScale(speed);
    if (instant || scale === 0) {
      el.style.opacity = "1";
      return;
    }
    if (reduce) {
      void animate(el, { opacity: [0, 1] }, { duration: duration.fast, ease: ease.out });
      return;
    }
    const origin = shoeOriginRef.current?.getBoundingClientRect();
    const self = el.getBoundingClientRect();
    const dx = origin ? origin.left + origin.width / 2 - (self.left + self.width / 2) : 0;
    const dy = origin ? origin.top + origin.height / 2 - (self.top + self.height / 2) : -120;
    void animate(
      el,
      { x: [dx, 0], y: [dy, 0], scale: [0.4, 1], rotate: [rot - 6, rot], opacity: [0, 1] },
      {
        ...spring.card,
        stiffness: spring.card.stiffness / (scale * scale),
        damping: spring.card.damping / scale,
        opacity: { duration: 0.08 * scale, ease: "linear" },
      },
    );
    // Mount-only: the flight plays once when the card lands.
  }, []);

  const faceUp = card !== null;
  const flip = everFaceDown && !instant && !reduce && speedScale(speed) > 0;
  return (
    <div
      ref={scope}
      style={{ opacity: instant ? 1 : 0, rotate: `${rot}deg` }}
      className={cn("relative h-(--card-h) w-(--card-w) shrink-0 rounded-card shadow-card", dimmed && "opacity-50")}
    >
      <div className="relative size-full perspective-[800px]">
        <motion.div
          className="relative size-full transform-3d"
          initial={false}
          animate={{ rotateY: faceUp ? 0 : 180, y: 0 }}
          transition={flip ? { duration: duration.slow, ease: ease.inOut } : { duration: 0 }}
        >
          <div className="absolute inset-0 overflow-hidden rounded-card border border-card-edge bg-card-face backface-hidden">
            {card &&
              (showImage ? (
                <img
                  src={card.image}
                  alt={cardAlt(card)}
                  draggable={false}
                  decoding="async"
                  className="size-full object-contain"
                  onError={() => setShowImage(false)}
                />
              ) : (
                <CardFace card={card} />
              ))}
          </div>
          <div className="absolute inset-0 overflow-hidden rounded-card border border-card-edge backface-hidden rotate-y-180">
            <CardBack label={faceUp ? null : "Face-down card"} />
          </div>
        </motion.div>
      </div>
    </div>
  );
});
