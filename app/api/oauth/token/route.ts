import { NextResponse } from "next/server";
import { createOAuthAccessToken, verifyAuthorizationCode, verifyPkceS256 } from "@/lib/oauth/mcpOAuth";

export const dynamic = "force-dynamic";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Cache-Control": "no-store",
  Pragma: "no-cache",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(request: Request) {
  const ct = request.headers.get("content-type") || "";
  const params: Record<string, string> = {};
  try {
    if (ct.includes("application/x-www-form-urlencoded")) {
      const form = await request.formData();
      form.forEach((v, k) => {
        params[k] = String(v);
      });
    } else {
      const json = (await request.json()) as Record<string, unknown>;
      for (const [k, v] of Object.entries(json)) {
        if (v !== undefined && v !== null) params[k] = String(v);
      }
    }
  } catch {
    return NextResponse.json({ error: "invalid_request", error_description: "Could not parse token request body." }, { status: 400, headers: CORS });
  }

  if (params.grant_type !== "authorization_code") {
    return NextResponse.json({ error: "unsupported_grant_type", error_description: "Only authorization_code is supported." }, { status: 400, headers: CORS });
  }

  const codePayload = verifyAuthorizationCode(params.code || "");
  if (!codePayload) {
    return NextResponse.json({ error: "invalid_grant", error_description: "Invalid or expired authorization code." }, { status: 400, headers: CORS });
  }

  if (params.client_id && params.client_id !== codePayload.clientId) {
    return NextResponse.json({ error: "invalid_client", error_description: "client_id mismatch." }, { status: 400, headers: CORS });
  }

  if (params.redirect_uri && params.redirect_uri !== codePayload.redirectUri) {
    return NextResponse.json({ error: "invalid_grant", error_description: "redirect_uri mismatch." }, { status: 400, headers: CORS });
  }

  if (!verifyPkceS256(params.code_verifier || "", codePayload.codeChallenge)) {
    return NextResponse.json({ error: "invalid_grant", error_description: "PKCE code_verifier validation failed." }, { status: 400, headers: CORS });
  }

  const { accessToken, expiresIn } = createOAuthAccessToken({
    sub: codePayload.sub,
    email: codePayload.email,
    projectId: codePayload.projectId,
    clientId: codePayload.clientId,
    scope: codePayload.scope,
  });

  return NextResponse.json(
    {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: expiresIn,
      scope: codePayload.scope,
    },
    { headers: CORS }
  );
}
