import { NextResponse } from "next/server";
import { getOAuthIssuer } from "@/lib/oauth/mcpOAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const issuer = getOAuthIssuer();
  return NextResponse.json(
    {
      issuer,
      authorization_endpoint: `${issuer}/oauth/authorize`,
      token_endpoint: `${issuer}/api/oauth/token`,
      registration_endpoint: `${issuer}/api/oauth/register`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
      scopes_supported: ["mcp:read", "mcp:guard", "mcp:audit"],
      service_documentation: `${issuer}/mcp-security`,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300",
      },
    }
  );
}
