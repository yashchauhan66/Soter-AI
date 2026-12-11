"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export type SoterTheme = "light" | "dark";

const STORAGE_KEY = "soter-theme";
const THEME_EVENT = "soter-theme-change";

function readDocumentTheme(): SoterTheme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribeTheme(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && (event.newValue === "light" || event.newValue === "dark")) {
      document.documentElement.dataset.theme = event.newValue;
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, onStoreChange);
  };
}

function applyTheme(next: SoterTheme) {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage may be unavailable in private browsing contexts.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function ThemeToggle({
  showLabel = false,
  className = "",
}: {
  showLabel?: boolean;
  className?: string;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const theme = useSyncExternalStore<SoterTheme>(
    subscribeTheme,
    readDocumentTheme,
    () => "light",
  );

  const label = mounted
    ? theme === "dark"
      ? "Switch to light theme"
      : "Switch to dark theme"
    : "Toggle color theme";

  const handleToggle = () => {
    const target: SoterTheme = readDocumentTheme() === "dark" ? "light" : "dark";
    applyTheme(target);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={mounted ? theme === "dark" : undefined}
      title={label}
      className={
        showLabel
          ? `inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)] ${className}`
          : `inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)] lg:min-h-9 lg:min-w-9 ${className}`
      }
    >
      {mounted && theme === "dark" ? (
        <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
      )}
      {showLabel ? <span>{mounted ? (theme === "dark" ? "Dark mode" : "Light mode") : "Theme"}</span> : null}
    </button>
  );
}
