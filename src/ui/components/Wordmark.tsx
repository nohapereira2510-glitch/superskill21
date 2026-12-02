/** Original mark: two overlapping rounded squares, the second rotated 12° (shell.md). */
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true" className="text-accent">
        <rect x="1.5" y="3" width="12" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1.75" />
        <rect x="7.5" y="4" width="12" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1.75" transform="rotate(12 13.5 10)" />
      </svg>
      <span className="text-base font-semibold tracking-tight text-fg">Strategy Lab</span>
    </span>
  );
}
