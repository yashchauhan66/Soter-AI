import { NextResponse } from "next/server";
import { getOAuthIssuer } from "@/lib/oauth/mcpOAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const issuer = getOAuthIssuer();
  return NextResponse.json(
    {
      resource: `${issuer}/api/mcp`,
      authorization_servers: [issuer],
      bearer_methods_supported: ["header"],
      scopes_supported: ["mcp:read", "mcp:guard", "mcp:audit"],
      resource_documentation: `${issuer}/mcp-security`,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300",
      },
    }
  );
}
