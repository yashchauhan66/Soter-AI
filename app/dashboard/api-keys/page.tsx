import dynamicImport from "next/dynamic";
import Link from "next/link";
import { Play, Puzzle } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const ApiKeyManager = dynamicImport(() =>
  import("@/components/dashboard/ApiKeyManager").then((mod) => mod.ApiKeyManager),
);

export default async function ApiKeysPage() {
  const user = await getCurrentUser();
  const [projects, keys] = await Promise.all([
    db.project.findMany({
      where: { userId: user.id },
      select: { id: true, name: true },
      orderBy: { createdAt: "asc" },
      take: 50,
    }),
    db.apiKey.findMany({
      where: { project: { userId: user.id } },
      select: {
        id: true,
        name: true,
        prefix: true,
        projectId: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
        project: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Credentials & access"
        title="API keys"
        description="Project-scoped bearer credentials for runtime guards, gateways, and SDKs. Keys are pepper-hashed at rest and displayed once at creation."
        docsHref="/docs/quickstart"
        actions={
          <>
            <Link href="/dashboard/integrations" className="button-secondary button-sm">
              <Puzzle size={13} aria-hidden="true" />
              Integrations
            </Link>
            <Link href="/playground" className="button-secondary button-sm">
              <Play size={13} aria-hidden="true" />
              Playground
            </Link>
          </>
        }
      />
      <ApiKeyManager projects={projects} keys={keys} />
    </div>
  );
}
