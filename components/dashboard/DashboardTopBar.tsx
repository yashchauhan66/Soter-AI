"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { BookOpen, Compass, Home, LogOut, Menu, Search, Settings } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useTour } from "@/components/onboarding/DashboardTourProvider";
import { FeedbackWidget } from "./FeedbackWidget";

export interface ConsoleUser {
  name: string | null;
  email: string | null;
  isAdmin?: boolean;
}

export function DashboardTopBar({
  user,
  onOpenCommandPalette,
  onOpenMobileNav,
}: {
  user?: ConsoleUser | null;
  onOpenCommandPalette: () => void;
  onOpenMobileNav: () => void;
}) {
  const { data: session } = useSession();
  const { startTour } = useTour();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const effectiveEmail = user?.email ?? session?.user?.email ?? null;
  const effectiveName = user?.name ?? session?.user?.name ?? null;
  const displayLabel = effectiveName?.trim() || effectiveEmail?.split("@")[0] || "Workspace";
  const initials = displayLabel
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "S";

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-header h-14 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
      <div className="flex h-full items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Mobile Drawer Trigger + Workspace Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-2)] lg:hidden"
          >
            <Menu size={17} aria-hidden="true" />
          </button>

          <Link
            href="/dashboard"
            aria-label="SoterAI Console Home"
            className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Logo size={25} priority />
          </Link>

          <span className="hidden h-4 w-px bg-[var(--border)] sm:inline-block" aria-hidden="true" />
          <span className="hidden rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] sm:inline-flex">
            Security Console
          </span>

          <Link
            href="/"
            aria-label="Back to SoterAI Home"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            <Home size={13} aria-hidden="true" />
            <span>Home</span>
          </Link>
        </div>

        {/* Center: Global Command Launcher */}
        <div className="hidden max-w-md flex-1 md:block">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex h-9 w-full items-center justify-between gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3 text-left text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--ec-border-hover)] hover:text-[var(--text)]"
            aria-label="Search controls and pages (Ctrl+K)"
          >
            <span className="flex min-w-0 items-center gap-2 truncate">
              <Search size={14} className="shrink-0" aria-hidden="true" />
              <span className="truncate">Search controls, guard logs, API keys, policies...</span>
            </span>
            <kbd className="shrink-0 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--text-muted)]">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right: Console Utilities + Account */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Search controls (Ctrl+K)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)] md:hidden"
          >
            <Search size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={startTour}
            title="Start guided console tour"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            <Compass size={14} aria-hidden="true" />
            <span className="hidden xl:inline">Tour</span>
          </button>

          <FeedbackWidget variant="topbar" />

          <Link
            href="/docs"
            title="Read documentation"
            className="hidden min-h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)] sm:inline-flex"
          >
            <BookOpen size={14} aria-hidden="true" />
            <span className="hidden xl:inline">Docs</span>
          </Link>

          <ThemeToggle />

          {/* Account Menu */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] pl-1.5 pr-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent-soft-text)]">
                {initials}
              </span>
              <span className="hidden max-w-32 truncate sm:inline">{displayLabel}</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-11 z-overlay w-60 rounded-panel border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--text)] shadow-elevation-4">
                {effectiveEmail && (
                  <div className="border-b border-[var(--border)] px-3 py-2">
                    <p className="truncate text-xs font-semibold text-[var(--text)]">{displayLabel}</p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">{effectiveEmail}</p>
                  </div>
                )}
                <div className="py-1">
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                  >
                    <Settings size={14} className="text-[var(--text-muted)]" aria-hidden="true" />
                    Workspace settings
                  </Link>
                  <Link
                    href="/dashboard/billing"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                  >
                    <BookOpen size={14} className="text-[var(--text-muted)]" aria-hidden="true" />
                    Plan &amp; billing
                  </Link>
                </div>
                <div className="border-t border-[var(--border)] pt-1">
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--danger)] transition-colors hover:bg-[var(--surface-2)]"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
