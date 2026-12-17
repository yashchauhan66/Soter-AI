import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const ISSUER = (process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "https://soterai.in").replace(/\/+$/, "");

function getSigningKey(): Buffer {
  const secret =
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.REPORT_SIGNING_SECRET ||
    "soterai-dev-oauth-fallback-key-change-in-prod";
  return createHmac("sha256", secret).update("soterai-mcp-oauth-2.1-v1").digest();
}

function b64urlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function b64urlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signToken(prefix: string, payload: Record<string, unknown>): string {
  const body = b64urlEncode(JSON.stringify(payload));
  const sig = createHmac("sha256", getSigningKey()).update(`${prefix}.${body}`).digest("base64url");
  return `${prefix}_${body}.${sig}`;
}

function verifyToken<T extends Record<string, unknown>>(token: string, expectedPrefix: string): T | null {
  if (!token.startsWith(`${expectedPrefix}_`)) return null;
  const rest = token.slice(expectedPrefix.length + 1);
  const dot = rest.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = rest.slice(0, dot);
  const sig = rest.slice(dot + 1);
  const expectedSig = createHmac("sha256", getSigningKey()).update(`${expectedPrefix}.${body}`).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(b64urlDecode(body)) as T;
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp * 1000) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getOAuthIssuer(): string {
  return ISSUER;
}

export function isValidRedirectUri(uri: string): boolean {
  try {
    const u = new URL(uri);
    if (u.protocol === "https:") return true;
    if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) return true;
    if (["cursor:", "vscode:", "windsurf:", "claude:"].includes(u.protocol)) return true;
    return false;
  } catch {
    return false;
  }
}

export interface RegisteredOAuthClient {
  typ: "dcr";
  name: string;
  redirectUris: string[];
  iat: number;
}

export function createDynamicClientId(name: string, redirectUris: string[]): string {
  const payload: RegisteredOAuthClient = {
    typ: "dcr",
    name: name.slice(0, 120),
    redirectUris: redirectUris.slice(0, 10),
    iat: Math.floor(Date.now() / 1000),
  };
  return signToken("soter_cli", payload as unknown as Record<string, unknown>);
}

export function verifyDynamicClientId(clientId: string): RegisteredOAuthClient | null {
  const parsed = verifyToken<RegisteredOAuthClient & Record<string, unknown>>(clientId, "soter_cli");
  if (!parsed || parsed.typ !== "dcr" || !Array.isArray(parsed.redirectUris)) return null;
  return parsed;
}

export interface AuthorizationCodePayload {
  typ: "code";
  sub: string;
  email: string;
  projectId: string | null;
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  scope: string;
  iat: number;
  exp: number;
}

export function createAuthorizationCode(input: Omit<AuthorizationCodePayload, "typ" | "iat" | "exp">): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: AuthorizationCodePayload = {
    typ: "code",
    ...input,
    iat: now,
    exp: now + 300, // 5 minutes
  };
  return signToken("soter_code", payload as unknown as Record<string, unknown>);
}

export function verifyAuthorizationCode(code: string): AuthorizationCodePayload | null {
  const parsed = verifyToken<AuthorizationCodePayload & Record<string, unknown>>(code, "soter_code");
  if (!parsed || parsed.typ !== "code") return null;
  return parsed;
}

export function verifyPkceS256(codeVerifier: string, codeChallenge: string): boolean {
  if (!codeVerifier || codeVerifier.length < 43 || codeVerifier.length > 128) return false;
  const computed = createHash("sha256").update(codeVerifier).digest("base64url");
  const a = Buffer.from(computed);
  const b = Buffer.from(codeChallenge);
  return a.length === b.length && timingSafeEqual(a, b);
}

export interface OAuthAccessTokenPayload {
  typ: "at";
  sub: string;
  email: string;
  projectId: string | null;
  clientId: string;
  scope: string;
  iat: number;
  exp: number;
}

export function createOAuthAccessToken(input: Omit<OAuthAccessTokenPayload, "typ" | "iat" | "exp">): {
  accessToken: string;
  expiresIn: number;
} {
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = 86400; // 24 hours
  const payload: OAuthAccessTokenPayload = {
    typ: "at",
    ...input,
    iat: now,
    exp: now + expiresIn,
  };
  return {
    accessToken: signToken("soter_at", payload as unknown as Record<string, unknown>),
    expiresIn,
  };
}

export function verifyOAuthAccessToken(token: string): OAuthAccessTokenPayload | null {
  const parsed = verifyToken<OAuthAccessTokenPayload & Record<string, unknown>>(token, "soter_at");
  if (!parsed || parsed.typ !== "at") return null;
  return parsed;
}
