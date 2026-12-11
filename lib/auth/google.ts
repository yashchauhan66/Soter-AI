import { db } from "../db";

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret: string;
}

function readEnvValue(...keys: string[]): string {
  for (const key of keys) {
    const raw = process.env[key]?.trim();
    if (raw && !raw.startsWith("replace-with-")) {
      return raw;
    }
  }
  return "";
}

export function getGoogleOAuthConfig(): GoogleOAuthConfig | null {
  const clientId = readEnvValue("AUTH_GOOGLE_ID", "GOOGLE_CLIENT_ID");
  const clientSecret = readEnvValue("AUTH_GOOGLE_SECRET", "GOOGLE_CLIENT_SECRET");
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function isGoogleOAuthConfigured(): boolean {
  return getGoogleOAuthConfig() !== null;
}

export type ProvisionGoogleResult =
  | {
      ok: true;
      user: {
        id: string;
        email: string;
        name: string | null;
        isAdmin: boolean;
      };
    }
  | {
      ok: false;
      code: "GoogleEmailUnverified" | "GoogleSsoOnly" | "GoogleAuthFailed";
    };

export async function provisionGoogleUser(input: {
  email?: string | null;
  name?: string | null;
  emailVerified?: boolean | null;
}): Promise<ProvisionGoogleResult> {
  const normalizedEmail = input.email?.trim().toLowerCase() ?? "";
  if (!normalizedEmail || input.emailVerified !== true) {
    return { ok: false, code: "GoogleEmailUnverified" };
  }

  const cleanName = input.name?.trim().slice(0, 120) || null;

  try {
    const existing = await db.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        email: true,
        name: true,
        isAdmin: true,
        ssoOnly: true,
        emailVerifiedAt: true,
      },
    });

    if (existing) {
      if (existing.ssoOnly) {
        return { ok: false, code: "GoogleSsoOnly" };
      }

      const updated =
        !existing.emailVerifiedAt || (!existing.name && cleanName)
          ? await db.user.update({
              where: { id: existing.id },
              data: {
                emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
                name: existing.name ?? cleanName,
                ...(!existing.emailVerifiedAt
                  ? { passwordHash: null, passwordChangedAt: new Date() }
                  : {}),
              },
              select: { id: true, email: true, name: true, isAdmin: true },
            })
          : {
              id: existing.id,
              email: existing.email,
              name: existing.name,
              isAdmin: existing.isAdmin,
            };

      const membership = await db.organizationMember.findFirst({
        where: { userId: updated.id },
        select: { id: true },
      });

      if (!membership) {
        const slug = `org-${updated.id.slice(-12).toLowerCase()}`;
        const orgName = updated.name
          ? `${updated.name} workspace`
          : `${updated.email.split("@")[0]} workspace`;
        const org = await db.organization.create({
          data: {
            name: orgName,
            slug,
            type: "DIRECT_BUSINESS",
            plan: "FREE",
            contactEmail: updated.email,
          },
        });
        await db.organizationMember.create({
          data: { organizationId: org.id, userId: updated.id, role: "OWNER" },
        });
      }

      return { ok: true, user: updated };
    }

    const created = await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          name: cleanName,
          passwordHash: null,
          emailVerifiedAt: new Date(),
          jitProvisionedFrom: "google",
        },
        select: { id: true, email: true, name: true, isAdmin: true },
      });

      const slug = `org-${user.id.slice(-12).toLowerCase()}`;
      const orgName = user.name
        ? `${user.name} workspace`
        : `${user.email.split("@")[0]} workspace`;

      const org = await tx.organization.create({
        data: {
          name: orgName,
          slug,
          type: "DIRECT_BUSINESS",
          plan: "FREE",
          contactEmail: user.email,
        },
      });

      await tx.organizationMember.create({
        data: { organizationId: org.id, userId: user.id, role: "OWNER" },
      });

      return user;
    });

    return { ok: true, user: created };
  } catch {
    return { ok: false, code: "GoogleAuthFailed" };
  }
}
