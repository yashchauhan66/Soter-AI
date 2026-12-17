import { NextResponse } from "next/server";
import { createDynamicClientId, isValidRedirectUri } from "@/lib/oauth/mcpOAuth";
import { enforcePublicRateLimit } from "@/lib/publicRateLimit";

export const dynamic = "force-dynamic";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit({
    request,
    scope: "oauth-dcr",
    limit: 20,
    windowMs: 60_000,
    message: "Too many OAuth client registrations. Please try again shortly.",
  });
  if (limited) return limited;

  let body: { client_name?: unknown; redirect_uris?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "invalid_client_metadata", error_description: "Invalid JSON body." }, { status: 400, headers: CORS });
  }

  const clientName = typeof body.client_name === "string" && body.client_name.trim() ? body.client_name.trim() : "MCP Client";
  const rawUris = Array.isArray(body.redirect_uris) ? body.redirect_uris.filter((u): u is string => typeof u === "string") : [];

  if (rawUris.length === 0 || rawUris.some((u) => !isValidRedirectUri(u))) {
    return NextResponse.json(
      { error: "invalid_redirect_uri", error_description: "At least one valid https://, localhost, or IDE custom-scheme redirect_uri is required." },
      { status: 400, headers: CORS }
    );
  }

  const clientId = createDynamicClientId(clientName, rawUris);
  return NextResponse.json(
    {
      client_id: clientId,
      client_name: clientName,
      redirect_uris: rawUris,
      grant_types: ["authorization_code"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
      client_id_issued_at: Math.floor(Date.now() / 1000),
    },
    { status: 201, headers: CORS }
  );
}
