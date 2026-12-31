import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/lib/theme-script";

// Day or evening colours. The choice is a "dark" class on <html>; it follows
// the device until the visitor picks one with the button in the header.

const CHANGE_EVENT = "theme-change";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

export function useIsDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

export function toggleTheme(): void {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // Storage unavailable: the choice lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
