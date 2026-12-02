import * as RT from "@radix-ui/react-tabs";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { ErrorBoundary } from "@/ui/components/ErrorBoundary";
import { NavTabsDesktop, NavTabsMobile, type TabBadges } from "@/ui/components/NavTabs";
import { ThemeToggle } from "@/ui/components/ThemeToggle";
import { Skeleton } from "@/ui/components/ui/skeleton";
import { TooltipProvider } from "@/ui/components/ui/tooltip";
import { Wordmark } from "@/ui/components/Wordmark";
import { AnnouncerProvider } from "@/ui/hooks/useAnnouncer";
import { DockSlotContext } from "@/ui/hooks/useDockSlot";
import { LabProvider, useLab, type TabId } from "@/ui/hooks/useLab";
import { PlaySessionProvider } from "@/ui/hooks/usePlaySession";
import { SimulationProvider, useSimulation } from "@/ui/hooks/useSimulation";
import { ToastProvider } from "@/ui/hooks/useToasts";
import { copy } from "@/ui/lib/copy";
import { cn } from "@/ui/lib/utils";
import { ease } from "@/ui/theme/motion";
import { PlayScreen } from "./PlayScreen";

// Simulate (Radix Select), Results (Recharts) and Learn (strategy JSON) load on demand.
const SimulateScreen = lazy(() => import("./SimulateScreen").then((m) => ({ default: m.SimulateScreen })));
const ResultsScreen = lazy(() => import("./ResultsScreen").then((m) => ({ default: m.ResultsScreen })));
const LearnScreen = lazy(() => import("./LearnScreen").then((m) => ({ default: m.LearnScreen })));

function ScreenFallback() {
  return (
    <div className="mx-auto w-full max-w-app space-y-4 px-4 pt-6 md:px-8" aria-busy="true">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}

/** Two stacked backdrop layers cross-fade with opacity (never background-image). */
function Backdrop({ felt }: { felt: boolean }) {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10">
      <div className="backdrop-midnight absolute inset-0" />
      <div className={cn("backdrop-felt absolute inset-0 motion-safe:transition-opacity motion-safe:duration-(--duration-slow)", felt ? "opacity-100" : "opacity-0")} />
    </div>
  );
}

function Footer({ onAbout }: { onAbout: () => void }) {
  return (
    <footer className="px-4 py-6 text-center text-xs text-fg-secondary">
      {copy.disclaimerShort} ·{" "}
      <button type="button" className="underline underline-offset-2 hover:text-fg" onClick={onAbout}>
        About
      </button>
    </footer>
  );
}

function Screen({ id, children }: { id: TabId; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <RT.Content value={id} forceMount asChild>
      <motion.main
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1, ease: ease.in } }}
        transition={{ duration: 0.18, ease: ease.out }}
        className="outline-none"
        tabIndex={-1}
      >
        <ErrorBoundary>{children}</ErrorBoundary>
      </motion.main>
    </RT.Content>
  );
}

function Shell() {
  const { tab, setTab, resultsUnseen } = useLab();
  const { status } = useSimulation();
  const [dockSlot, setDockSlot] = useState<HTMLElement | null>(null);
  const badges: TabBadges = {
    simPercent: status.kind === "running" ? Math.floor(((status.progress?.roundsDone ?? 0) / status.config.rounds) * 100) : null,
    resultsDot: resultsUnseen && tab !== "results",
    simError: status.kind === "error",
  };
  const goAbout = () => {
    setTab("learn");
    setTimeout(() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" }), 300);
  };
  return (
    <RT.Root value={tab} onValueChange={(v) => setTab(v as TabId)} activationMode="manual" className="flex min-h-dvh flex-col">
      <Backdrop felt={tab === "play"} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-(--z-tooltip) focus:rounded-md focus:bg-surface-3 focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="glass-1 sticky top-0 z-(--z-header) rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex h-12 max-w-app items-center gap-6 px-4 md:h-14 md:px-6 lg:px-8">
          <button type="button" onClick={() => setTab("play")} aria-label="Strategy Lab, go to Play" className="rounded-md">
            <Wordmark />
          </button>
          <div className="flex flex-1 justify-center">
            <NavTabsDesktop badges={badges} />
          </div>
          <button type="button" onClick={goAbout} className="hidden text-sm text-fg-secondary hover:text-fg hover:underline md:inline">
            About
          </button>
          <ThemeToggle />
        </div>
      </header>

      <DockSlotContext.Provider value={dockSlot}>
        <div id="main" className="flex-1 pb-[calc(var(--tabbar-h)+var(--safe-bottom)+16px)] md:pb-0">
          <AnimatePresence mode="wait" initial={false}>
            {tab === "play" && (
              <Screen key="play" id="play">
                <PlayScreen />
              </Screen>
            )}
            {tab === "simulate" && (
              <Screen key="simulate" id="simulate">
                <Suspense fallback={<ScreenFallback />}>
                  <SimulateScreen />
                </Suspense>
              </Screen>
            )}
            {tab === "results" && (
              <Screen key="results" id="results">
                <Suspense fallback={<ScreenFallback />}>
                  <ResultsScreen />
                </Suspense>
              </Screen>
            )}
            {tab === "learn" && (
              <Screen key="learn" id="learn">
                <Suspense fallback={<ScreenFallback />}>
                  <LearnScreen />
                </Suspense>
              </Screen>
            )}
          </AnimatePresence>
          <Footer onAbout={goAbout} />
        </div>
      </DockSlotContext.Provider>

      {/* Mobile: ONE glass-1 bottom dock holds Play's actions (portal slot) and the tab bar. */}
      <div className="glass-1 fixed inset-x-0 bottom-0 z-(--z-dock) rounded-none rounded-t-lg border-x-0 border-b-0 pb-(--safe-bottom) md:hidden">
        <div ref={setDockSlot} className={cn(tab === "play" && "border-b border-glass-border pb-2")} />
        <NavTabsMobile badges={badges} />
      </div>
    </RT.Root>
  );
}

/** App root: providers (announcer, toasts, lab session, play engine, simulator) around the shell. */
export function App({ initialTab }: { initialTab?: TabId }) {
  return (
    <TooltipProvider delayDuration={300}>
      <AnnouncerProvider>
        <ToastProvider>
          <LabProvider {...(initialTab ? { initialTab } : {})}>
            <SimulationProvider>
              <PlaySessionProvider>
                <Shell />
              </PlaySessionProvider>
            </SimulationProvider>
          </LabProvider>
        </ToastProvider>
      </AnnouncerProvider>
    </TooltipProvider>
  );
}
