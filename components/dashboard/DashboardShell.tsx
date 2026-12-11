"use client";

import { useState } from "react";
import { Dialog, SheetContent } from "@/components/ui/Dialog";
import { DashboardTourProvider } from "@/components/onboarding/DashboardTourProvider";
import { TourOverlay } from "@/components/onboarding/TourOverlay";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopBar, type ConsoleUser } from "./DashboardTopBar";
import { CommandPalette } from "./CommandPalette";
import { AiAssistantLoader } from "./AiAssistantLoader";

export function DashboardShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: ConsoleUser | null;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <DashboardTourProvider>
      <div className="dashboard-console min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <DashboardTopBar
          user={user}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onOpenMobileNav={() => setSidebarOpen(true)}
        />

        {/* Mobile navigation drawer */}
        <Dialog open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent title="Console navigation" side="left">
            <DashboardSidebar onClose={() => setSidebarOpen(false)} />
          </SheetContent>
        </Dialog>

        <div className="mx-auto flex w-full max-w-[1680px]">
          {/* Desktop sticky left navigation rail */}
          <aside className="hidden w-[256px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)] lg:block">
            <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
              <DashboardSidebar />
            </div>
          </aside>

          {/* Main console workspace */}
          <section className="min-w-0 flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-8 lg:pb-24">
            <div className="mx-auto w-full max-w-[1360px]">{children}</div>
          </section>
        </div>
      </div>

      <TourOverlay />
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <AiAssistantLoader />
    </DashboardTourProvider>
  );
}
