import { Moon, Sun } from "lucide-react";
import { useState } from "react";
import { writePref } from "@/ui/lib/prefs";
import { Button } from "./ui/button";

/** Dark (default) / light toggle: swaps the class on <html> and stores prefs.theme. */
export function ThemeToggle() {
  const [dark, setDark] = useState(() => typeof document === "undefined" || document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    writePref("prefs.theme", next ? "dark" : "light");
    setDark(next);
  };
  return (
    <Button variant="ghost" size="iconSm" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}
