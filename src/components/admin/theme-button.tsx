"use client";

import { Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";

// The theme lives in a cookie so the server renders the right one and the page never flashes.
function flipTheme() {
  const root = document.querySelector<HTMLElement>(".ad");
  if (!root) return;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  document.cookie = `admin-theme=${theme}; path=/admin; max-age=31536000; samesite=lax`;
}

export function ThemeButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={flipTheme}>
      <Moon className="theme-light" size={18} strokeWidth={1.8} aria-hidden="true" />
      <Sun className="theme-dark" size={18} strokeWidth={1.8} aria-hidden="true" />
      {children}
    </button>
  );
}
