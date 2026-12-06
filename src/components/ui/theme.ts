import { useSyncExternalStore } from "react";

export type ThemeChoice = "system" | "light" | "dark";

/**
 * Session-only theme override. AppSettings has no theme field yet, and storage APIs are off-limits,
 * so the choice lives in memory and resets to "system" on reload.
 */
let choice: ThemeChoice = "system";
const listeners = new Set<() => void>();
const media = typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function emit() { listeners.forEach((l) => l()); }
media?.addEventListener("change", emit);

export function setTheme(next: ThemeChoice) {
  choice = next;
  const root = document.documentElement;
  if (next === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", next);
  emit();
}

function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, () => choice, () => "system");
}

/** Resolved theme, changes when either the system or the manual choice changes. */
export function useResolvedTheme(): "light" | "dark" {
  return useSyncExternalStore(
    subscribe,
    () => (choice === "system" ? (media?.matches ? "dark" : "light") : choice),
    () => "light"
  );
}
