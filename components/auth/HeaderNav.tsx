"use client";

import Link from "next/link";
import { PLAYGROUND_CTA_LABEL } from "@/lib/marketing/cta";
import { useSession } from "next-auth/react";
import { LayoutDashboard } from "lucide-react";
import { DesktopNav } from "@/components/layout/DesktopNav";
import { MobileNav } from "@/components/layout/MobileNav";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SignOutButton } from "./SignOutButton";

/**
 * Header navigation + right account rail.
 *
 * Keeps one primary conversion action ("Try it live") plus a quiet "Sign in"
 * link for returning users. Signed-in users see their dashboard instead.
 */
export function HeaderNav() {
  const { data: session, status } = useSession();
  const signedIn = status === "authenticated" && Boolean(session?.user);
  const isAdmin = Boolean(session?.user?.isAdmin);

  return (
    <div className="flex flex-1 items-center justify-end gap-3 lg:justify-between">
      <div className="hidden flex-1 justify-center lg:flex">
        <DesktopNav />
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        {signedIn ? (
          <>
            <Link href={isAdmin ? "/admin" : "/dashboard"} className="button-primary button-sm min-h-12">
              <LayoutDashboard size={15} aria-hidden="true" />
              {isAdmin ? "Admin" : "Dashboard"}
            </Link>
            {session?.user?.email && (
              <span className="hidden max-w-40 truncate text-xs text-[var(--text-muted)] xl:inline">{session.user.email}</span>
            )}
            <span className="hidden lg:block">
              <SignOutButton />
            </span>
          </>
        ) : (
          <>
            <Link
              href="/signin"
              className="hidden items-center rounded-md px-3 py-2 font-sans text-[13.5px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)] lg:inline-flex"
            >
              Sign in
            </Link>
            <Link href="/playground" className="button-primary button-sm min-h-12">
              {PLAYGROUND_CTA_LABEL}
            </Link>
          </>
        )}

        <MobileNav />
      </div>
    </div>
  );
}
