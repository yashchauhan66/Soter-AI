import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import {
  createAuthorizationCode,
  isValidRedirectUri,
  verifyDynamicClientId,
} from "@/lib/oauth/mcpOAuth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let user: { id: string; email: string };
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "unauthorized", message: "Sign in to SoterAI first." }, { status: 401 });
  }
  const userId = user.id;
  const email = user.email;

  const ct = request.headers.get("content-type") || "";
  const wantsJson =
    ct.includes("application/json") || (request.headers.get("accept") || "").includes("application/json");

  let decision = "";
  let clientId = "";
  let redirectUri = "";
  let state = "";
  let codeChallenge = "";
  let scope = "mcp:read mcp:guard mcp:audit";

  if (ct.includes("application/json")) {
    const body = (await request.json()) as Record<string, unknown>;
    decision = String(body.decision ?? "");
    clientId = String(body.client_id ?? "");
    redirectUri = String(body.redirect_uri ?? "");
    state = String(body.state ?? "");
    codeChallenge = String(body.code_challenge ?? "");
    scope = String(body.scope ?? "mcp:read mcp:guard mcp:audit");
  } else {
    const form = await request.formData();
    decision = String(form.get("decision") ?? "");
    clientId = String(form.get("client_id") ?? "");
    redirectUri = String(form.get("redirect_uri") ?? "");
    state = String(form.get("state") ?? "");
    codeChallenge = String(form.get("code_challenge") ?? "");
    scope = String(form.get("scope") ?? "mcp:read mcp:guard mcp:audit");
  }

  if (!isValidRedirectUri(redirectUri)) {
    return NextResponse.json({ error: "invalid_redirect_uri", message: "Invalid redirect_uri." }, { status: 400 });
  }

  const registered = verifyDynamicClientId(clientId);
  if (registered && !registered.redirectUris.includes(redirectUri)) {
    return NextResponse.json({ error: "invalid_redirect_uri", message: "redirect_uri not registered for client_id." }, { status: 400 });
  }

  const target = new URL(redirectUri);

  if (decision !== "approve") {
    target.searchParams.set("error", "access_denied");
    if (state) target.searchParams.set("state", state);
    if (wantsJson) return NextResponse.json({ redirectUrl: target.toString() });
    return NextResponse.redirect(target.toString(), 302);
  }

  if (!codeChallenge) {
    return NextResponse.json({ error: "invalid_request", message: "PKCE code_challenge is required." }, { status: 400 });
  }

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

  if (wantsJson) {
    return NextResponse.json({ redirectUrl: target.toString() });
  }
  return NextResponse.redirect(target.toString(), 302);
}
