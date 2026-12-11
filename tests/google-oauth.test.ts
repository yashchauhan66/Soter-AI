import assert from "node:assert/strict";
import test from "node:test";
import { getGoogleOAuthConfig, isGoogleOAuthConfigured, provisionGoogleUser } from "../lib/auth/google";

test("getGoogleOAuthConfig ignores empty and placeholder credentials", () => {
  const prev = {
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  };
  try {
    delete process.env.AUTH_GOOGLE_ID;
    delete process.env.AUTH_GOOGLE_SECRET;
    process.env.GOOGLE_CLIENT_ID = "replace-with-google-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "replace-with-google-client-secret";
    assert.equal(getGoogleOAuthConfig(), null);
    assert.equal(isGoogleOAuthConfigured(), false);

    process.env.GOOGLE_CLIENT_ID = "123456.apps.googleusercontent.com";
    process.env.GOOGLE_CLIENT_SECRET = "GOCSPX-test-secret";
    assert.deepEqual(getGoogleOAuthConfig(), {
      clientId: "123456.apps.googleusercontent.com",
      clientSecret: "GOCSPX-test-secret",
    });
    assert.equal(isGoogleOAuthConfigured(), true);
  } finally {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test("provisionGoogleUser rejects unverified or empty Google email addresses", async () => {
  const unverified = await provisionGoogleUser({
    email: "user@example.com",
    name: "Test User",
    emailVerified: false,
  });
  assert.deepEqual(unverified, { ok: false, code: "GoogleEmailUnverified" });

  const missingEmail = await provisionGoogleUser({
    email: "   ",
    name: "Test User",
    emailVerified: true,
  });
  assert.deepEqual(missingEmail, { ok: false, code: "GoogleEmailUnverified" });
});
