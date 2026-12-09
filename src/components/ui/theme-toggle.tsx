"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/** Switches between the light (orange & white) and dark themes. */
export function ThemeToggle({ className }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="تغییر پوسته روشن / تیره"
      title="تغییر پوسته روشن / تیره"
      onClick={() => {
        const root = document.documentElement;
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        try {
          localStorage.setItem("theme", next);
        } catch {
          // Storage can be unavailable (private mode); the switch still works.
        }
      }}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-xl border border-zinc-200 bg-surface text-zinc-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700",
        className,
      )}
    >
      {/* Both icons are rendered; CSS shows the one for the active theme. */}
      <Moon className="size-4.5 dark:hidden" />
      <Sun className="hidden size-4.5 dark:block" />
    </button>
  );
}
