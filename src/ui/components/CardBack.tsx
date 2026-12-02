import { memo, useId } from "react";

/** Our card back (style-guide.md §10): ivory frame, indigo→teal field, diamond lattice. No logo. */
export const CardBack = memo(function CardBack({ label = "Face-down card" }: { label?: string | null }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 250 350" className="block size-full" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <defs>
        <linearGradient id={`g${id}`} gradientTransform="rotate(70 0.5 0.5)">
          <stop offset="0" stopColor="var(--card-back-1)" />
          <stop offset="1" stopColor="var(--card-back-2)" />
        </linearGradient>
        <pattern id={`p${id}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 L0 12 M0 0 L12 0" stroke="var(--card-back-line)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="250" height="350" fill="var(--card-back-frame)" />
      <rect x="17.5" y="17.5" width="215" height="315" rx="6" fill={`url(#g${id})`} />
      <rect x="17.5" y="17.5" width="215" height="315" rx="6" fill={`url(#p${id})`} />
      <rect x="87.5" y="140" width="75" height="70" rx="8" fill="none" stroke="var(--card-back-frame)" strokeOpacity="0.6" strokeWidth="1" />
    </svg>
  );
});
