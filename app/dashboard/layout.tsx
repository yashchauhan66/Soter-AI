import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (session?.user?.isAdmin) redirect("/admin");
  const user = session?.user
    ? {
        name: session.user.name ?? null,
        email: session.user.email ?? null,
        isAdmin: Boolean(session.user.isAdmin),
      }
    : null;
  return (
    <main>
      <DashboardShell user={user}>{children}</DashboardShell>
    </main>
  );
}
