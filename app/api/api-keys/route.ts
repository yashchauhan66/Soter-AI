import { z } from "zod";
import { apiError, jsonResponse, readJson } from "@/lib/apiResponse";
import { generateApiKey } from "@/lib/apiKey";
import { getActiveOrganization, requireProjectPermission, requireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { deleteLocalCache } from "@/lib/localCache";
import { apiKeySchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

const patchApiKeySchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

const deleteApiKeySchema = z.object({
  id: z.string().min(1),
});

/**
 * SECURITY (H-2 IDOR fix): perform a single organization-scoped lookup so
 * non-existent and unauthorized key IDs both resolve to 404.
 */
async function findAuthorizedApiKey(id: string, userId: string, isAdmin: boolean) {
  const scoped = await db.apiKey.findFirst({
    where: {
      id,
      project: {
        organization: {
          members: { some: { userId } },
        },
      },
    },
    select: { id: true, projectId: true, keyHash: true },
  });
  if (scoped) return scoped;
  if (!isAdmin) return null;
  return db.apiKey.findUnique({
    where: { id },
    select: { id: true, projectId: true, keyHash: true },
  });
}

export async function GET() {
  try {
    // requireUser() provides defense-in-depth — the session check also happens
    // in middleware, but an explicit guard here ensures this can never be exposed
    // accidentally if the route is ever moved or the middleware config changes.
    await requireUser();
    const active = await getActiveOrganization();
    if (!active) return jsonResponse([]);
    const keys = await db.apiKey.findMany({
      where: { project: { organizationId: active.org.id } },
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
    });
    return jsonResponse(keys);
  } catch (error) {
    return apiError(error, "API keys could not be loaded.");
  }
}

export async function POST(request: Request) {
  try {
    const body = apiKeySchema.parse(await readJson(request));
    const access = await requireProjectPermission(body.projectId, "api_key:create");
    const generated = generateApiKey(body.environment);
    const key = await db.apiKey.create({
      data: {
        name: body.name,
        projectId: access.project.id,
        prefix: generated.prefix,
        keyHash: generated.keyHash,
      },
    });
    await db.onboardingProgress.upsert({
      where: { userId: access.user.id },
      create: { userId: access.user.id, apiKeyGenerated: true },
      update: { apiKeyGenerated: true },
    });
    return jsonResponse(
      { id: key.id, name: key.name, prefix: key.prefix, apiKey: generated.rawKey },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error, "API key could not be generated.");
  }
}

export async function PATCH(request: Request) {
  try {
    const body = patchApiKeySchema.parse(await readJson(request));
    const permission = body.isActive ? "api_key:create" : "api_key:revoke";
    const user = await requireUser();
    const target = await findAuthorizedApiKey(body.id, user.id, user.isAdmin);
    if (!target) {
      return jsonResponse({ error: true, message: "API key not found." }, { status: 404 });
    }
    await requireProjectPermission(target.projectId, permission);
    const key = await db.apiKey.update({
      where: { id: target.id },
      data: { isActive: body.isActive },
      select: {
        id: true,
        name: true,
        prefix: true,
        projectId: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
      },
    });
    if (!body.isActive) {
      deleteLocalCache(`api-key:${target.keyHash}`);
    }
    return jsonResponse(key);
  } catch (error) {
    return apiError(error, "API key could not be updated.");
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const queryId = url.searchParams.get("id");
    const rawBody = queryId ? { id: queryId } : await readJson(request);
    const body = deleteApiKeySchema.parse(rawBody);

    const user = await requireUser();
    const target = await findAuthorizedApiKey(body.id, user.id, user.isAdmin);
    if (!target) {
      return jsonResponse({ error: true, message: "API key not found." }, { status: 404 });
    }
    await requireProjectPermission(target.projectId, "api_key:revoke");
    await db.apiKey.delete({ where: { id: target.id } });
    deleteLocalCache(`api-key:${target.keyHash}`);
    return jsonResponse({ deleted: true, id: target.id });
  } catch (error) {
    return apiError(error, "API key could not be deleted.");
  }
}
