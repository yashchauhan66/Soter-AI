import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  createAuthorizationCode,
  isValidRedirectUri,
  verifyDynamicClientId,
} from "@/lib/oauth/mcpOAuth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  const email = session?.user?.email;

  if (!userId || !email) {
    return NextResponse.json({ error: "unauthorized", message: "Sign in to SoterAI first." }, { status: 401 });
  }

  const form = await request.formData();
  const decision = String(form.get("decision") ?? "");
  const clientId = String(form.get("client_id") ?? "");
  const redirectUri = String(form.get("redirect_uri") ?? "");
  const state = String(form.get("state") ?? "");
  const codeChallenge = String(form.get("code_challenge") ?? "");
  const scope = String(form.get("scope") ?? "mcp:read mcp:guard mcp:audit");

  if (!isValidRedirectUri(redirectUri)) {
    return NextResponse.json({ error: "invalid_redirect_uri" }, { status: 400 });
  }

  const registered = verifyDynamicClientId(clientId);
  if (registered && !registered.redirectUris.includes(redirectUri)) {
    return NextResponse.json({ error: "invalid_redirect_uri", message: "redirect_uri not registered for client_id." }, { status: 400 });
  }

  const target = new URL(redirectUri);

  if (decision !== "approve") {
    target.searchParams.set("error", "access_denied");
    if (state) target.searchParams.set("state", state);
    return NextResponse.redirect(target.toString(), 302);
  }

  if (!codeChallenge) {
    return NextResponse.json({ error: "invalid_request", message: "PKCE code_challenge is required." }, { status: 400 });
  }

  // Resolve user's default project if they have one
  let projectId: string | null = null;
  try {
    const membership = await db.organizationMember.findFirst({
      where: { userId },
      select: { organizationId: true },
    });
    if (membership) {
      const project = await db.project.findFirst({
        where: { organizationId: membership.organizationId },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      projectId = project?.id ?? null;
    }
  } catch {
    projectId = null;
  }

  const code = createAuthorizationCode({
    sub: userId,
    email,
    projectId,
    clientId,
    redirectUri,
    codeChallenge,
    scope,
  });

  target.searchParams.set("code", code);
  if (state) target.searchParams.set("state", state);
  return NextResponse.redirect(target.toString(), 302);
}
