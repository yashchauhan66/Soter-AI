import { SkeletonDashboard } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="dashboard-console min-h-screen bg-[var(--bg)]">
      <div className="h-14 border-b border-[var(--border)] bg-[var(--surface)]" />
      <div className="mx-auto flex w-full max-w-[1680px]">
        <aside className="hidden w-[256px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)] p-3 lg:block">
          <div className="mb-4 h-8 rounded-lg bg-[var(--surface-2)]" />
          <div className="space-y-5">
            {[1, 2, 3].map((group) => (
              <div key={group} className="space-y-1.5">
                <div className="h-2.5 w-16 rounded bg-[var(--surface-2)]" />
                {Array.from({ length: 4 }).map((_, item) => (
                  <div key={item} className="h-8 rounded-md bg-[var(--surface-2)]" />
                ))}
              </div>
            ))}
          </div>
        </aside>
        <section className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1360px]">
            <SkeletonDashboard />
          </div>
        </section>
      </div>
    </div>
  );
}
