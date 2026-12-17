import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isValidRedirectUri, verifyDynamicClientId } from "@/lib/oauth/mcpOAuth";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default async function OAuthAuthorizePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const clientId = pick(sp.client_id);
  const redirectUri = pick(sp.redirect_uri);
  const state = pick(sp.state);
  const codeChallenge = pick(sp.code_challenge);
  const codeChallengeMethod = pick(sp.code_challenge_method) || "S256";
  const scope = pick(sp.scope) || "mcp:read mcp:guard mcp:audit";

  const session = await auth();
  if (!session?.user?.email) {
    const qs = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      state,
      code_challenge: codeChallenge,
      code_challenge_method: codeChallengeMethod,
      scope,
    }).toString();
    redirect(`/signin?callbackUrl=${encodeURIComponent(`/oauth/authorize?${qs}`)}`);
  }

  const validRedirect = isValidRedirectUri(redirectUri);
  const registered = verifyDynamicClientId(clientId);
  const clientName = registered?.name || (clientId ? "External AI Connector" : "AI Agent");
  const redirectAllowed = validRedirect && (!registered || registered.redirectUris.includes(redirectUri));

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FBFAF7] px-4 py-12 text-[#14110F]">
      <div className="w-full max-w-md rounded-2xl border border-[#E5DDD0] bg-white p-7 shadow-lg">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B23B0B]">
          SoterAI OAuth 2.1 · MCP Connector
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#14110F]">
          Authorize {clientName}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4A443D]">
          Signed in as <strong className="text-[#14110F]">{session.user.email}</strong>. Allow this AI assistant to connect to your SoterAI security guardrails?
        </p>

        {!redirectAllowed || !codeChallenge || codeChallengeMethod !== "S256" ? (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            Invalid OAuth 2.1 request parameters. Ensure a valid <code className="font-mono">redirect_uri</code> and PKCE <code className="font-mono">S256</code> <code className="font-mono">code_challenge</code> are provided.
          </div>
        ) : (
          <>
            <div className="mt-5 rounded-xl border border-[#EAE3D8] bg-[#F7F3EC] p-4 text-xs text-[#4A443D]">
              <p className="font-semibold text-[#14110F]">Requested permissions ({scope}):</p>
              <ul className="mt-2 space-y-1">
                <li>• Scan prompts &amp; RAG chunks for prompt injection / PII</li>
                <li>• Validate LLM outputs for secret &amp; PII leaks</li>
                <li>• Audit MCP server tool schemas &amp; local mcp.json configs</li>
              </ul>
              <p className="mt-3 text-[11px] text-[#6B6359]">
                Read-only security analysis. Does not expose your password or billing settings.
              </p>
            </div>

            <form action="/api/oauth/approve" method="POST" className="mt-6 flex flex-col gap-2.5">
              <input type="hidden" name="client_id" value={clientId} />
              <input type="hidden" name="redirect_uri" value={redirectUri} />
              <input type="hidden" name="state" value={state} />
              <input type="hidden" name="code_challenge" value={codeChallenge} />
              <input type="hidden" name="scope" value={scope} />

              <button
                type="submit"
                name="decision"
                value="approve"
                className="w-full rounded-full bg-[#B23B0B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#993209]"
              >
                Approve &amp; Connect
              </button>
              <button
                type="submit"
                name="decision"
                value="deny"
                className="w-full rounded-full border border-[#D4C9B8] bg-white px-5 py-2.5 text-sm font-semibold text-[#4A443D] transition-colors hover:border-[#14110F] hover:text-[#14110F]"
              >
                Cancel
              </button>
            </form>
          </>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-[#EAE3D8] pt-4 text-xs text-[#6B6359]">
          <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link href="/mcp-security" className="hover:underline">MCP Security Docs</Link>
        </div>
      </div>
    </main>
  );
}
