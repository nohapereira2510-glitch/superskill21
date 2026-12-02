import * as RT from "@radix-ui/react-tabs";
import { BookOpen, ChartLine, FlaskConical, Spade, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import type { TabId } from "@/ui/hooks/useLab";
import { cn } from "@/ui/lib/utils";
import { spring } from "@/ui/theme/motion";

export const TABS: readonly { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "play", label: "Play", icon: Spade },
  { id: "simulate", label: "Simulate", icon: FlaskConical },
  { id: "results", label: "Results", icon: ChartLine },
  { id: "learn", label: "Learn", icon: BookOpen },
];

export interface TabBadges {
  simPercent: number | null;
  resultsDot: boolean;
  simError: boolean;
}

function Badge({ id, badges }: { id: TabId; badges: TabBadges }) {
  if (id === "simulate" && badges.simPercent !== null)
    return (
      <span className="glass-0 ml-1.5 inline-flex h-5 items-center rounded-full px-1.5 text-xs font-medium tabular-nums" aria-label={`Simulation running, ${badges.simPercent}%`}>
        {badges.simPercent}%
      </span>
    );
  if (id === "simulate" && badges.simError) return <span className="absolute top-1 right-1 size-1.5 rounded-full bg-push" aria-label="Simulation stopped with an error" />;
  if (id === "results" && badges.resultsDot) return <span className="absolute top-1 right-1 size-1.5 rounded-full bg-accent" aria-label="New results" />;
  return null;
}

/** Desktop header tabs: shared layoutId pill (Juno row 28). */
export function NavTabsDesktop({ badges }: { badges: TabBadges }) {
  return (
    <RT.List aria-label="Main" className="hidden items-center gap-1 md:flex">
      {TABS.map((t) => (
        <RT.Trigger
          key={t.id}
          value={t.id}
          className="focus-ring-inset group relative inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-fg-secondary hover:text-fg data-[state=active]:text-fg"
        >
          <TabPill id="nav-pill" />
          <span className="relative">{t.label}</span>
          <Badge id={t.id} badges={badges} />
        </RT.Trigger>
      ))}
    </RT.List>
  );
}

function TabPill({ id }: { id: string }) {
  return (
    <span className="absolute inset-0 hidden group-data-[state=active]:block">
      <motion.span layoutId={id} transition={spring.ui} className="absolute inset-0 rounded-full bg-glass-pill-strong shadow-[inset_0_1px_0_var(--glass-highlight)]" />
    </span>
  );
}

/** Mobile bottom tab bar items (inside the shared glass-1 bottom dock). */
export function NavTabsMobile({ badges }: { badges: TabBadges }) {
  return (
    <RT.List aria-label="Main" className="grid grid-cols-4 md:hidden">
      {TABS.map((t) => {
        const Icon = t.icon;
        return (
          <RT.Trigger
            key={t.id}
            value={t.id}
            className={cn("focus-ring-inset group relative flex h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium text-fg-secondary data-[state=active]:text-fg")}
          >
            <span className="relative flex h-8 w-14 items-center justify-center">
              <span className="absolute inset-0 hidden group-data-[state=active]:block">
                <motion.span layoutId="nav-pill-mobile" transition={spring.ui} className="absolute inset-0 rounded-full bg-glass-pill-strong" />
              </span>
              <Icon className="relative size-5" aria-hidden="true" />
              <Badge id={t.id} badges={badges} />
            </span>
            {t.label}
          </RT.Trigger>
        );
      })}
    </RT.List>
  );
}
