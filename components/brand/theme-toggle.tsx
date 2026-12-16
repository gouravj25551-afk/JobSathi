"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

// Deliberately has no React state mirroring the current theme — that would
// either mismatch the server-rendered HTML during hydration (SSR can't know
// the user's localStorage choice) or need an effect-based sync, which
// cascades a re-render. Instead both icons always render and Tailwind's
// `dark:` variant (see the custom-variant in globals.css) shows/hides the
// right one via CSS, matching whatever class app/layout.tsx's inline script
// already put on <html> before paint.
export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("jobsathi-theme", next ? "dark" : "light");
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={className}
      onClick={toggle}
      aria-label="Toggle dark mode"
    >
      <Sun className="size-4 dark:hidden" />
      <Moon className="hidden size-4 dark:block" />
    </Button>
  );
}
