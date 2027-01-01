"use client";

import { Moon, Sun } from "lucide-react";
import { type MouseEvent, useRef } from "react";

function setDarkMode(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    /* Storage can be disabled by the browser. */
  }
}

export function ThemeToggle() {
  const active = useRef<ViewTransition | null>(null);
  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const apply = () => setDarkMode(!root.classList.contains("dark"));
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      apply();
      return;
    }
    active.current?.skipTransition();
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    root.style.setProperty("--reveal-origin", x + "px " + y + "px");
    root.classList.add("theme-reveal");
    const transition = document.startViewTransition(apply);
    active.current = transition;
    void transition.finished.then(() => {
      if (active.current !== transition) return;
      active.current = null;
      root.classList.remove("theme-reveal");
      root.style.removeProperty("--reveal-origin");
    });
  }

  return (
    <button
      className="theme-switch fixed top-4 right-4 z-50 inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 bg-stone-50/90 px-3 py-2 text-sm font-medium shadow-sm backdrop-blur hover:border-blue-500 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-950/90 dark:hover:border-blue-400 dark:hover:text-blue-300"
      onClick={toggleTheme}
      type="button"
    >
      <Moon aria-hidden="true" className="size-4 dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-4 dark:block" />
      <span className="dark:hidden">Dark</span>
      <span className="hidden dark:inline">Light</span>
    </button>
  );
}
