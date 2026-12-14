import assert from "node:assert/strict";
import test from "node:test";
import { Soter } from "../../packages/sdk/src";
import { analyzeText } from "../../lib/guard/analyze";

function createLocalSoter() {
  return new Soter({
    apiKey: "ck_test_1234567890abcdefghij",
    baseUrl: "https://local.test",
    fetch: async (_url, init) => {
      const payload = JSON.parse(String(init?.body ?? "{}"));
      const text = String(payload.aiResponse ?? payload.message ?? "");
      const verdict = analyzeText(text, "OUTPUT");
      return new Response(JSON.stringify(verdict), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    },
  });
}

test("guardStream yields benign chunks progressively with low TTFT", async () => {
  const soter = createLocalSoter();
  async function* tokenStream() {
    yield "JWT authentication uses a signed token. ";
    yield "The server verifies the signature on every protected REST API request. ";
    yield "Short-lived tokens paired with refresh tokens keep stateless sessions safe.";
  }

  const events = [];
  for await (const ev of soter.guardStream(tokenStream(), { chunkSize: 50, overlapChars: 40 })) {
    events.push(ev);
  }
  const chunks = events.filter((e) => e.type === "chunk");
  const done = events.find((e) => e.type === "done");
  assert.ok(chunks.length >= 2, `expected progressive chunking, got ${chunks.length}`);
  assert.equal(done?.type === "done" ? done.blocked : true, false);
});

test("guardStream catches a secret split across chunk boundaries and halts mid-stream", async () => {
  const soter = createLocalSoter();
  async function* leakyStream() {
    yield "Here is a harmless introductory sentence that exceeds the first window cleanly. ";
    yield "The production OpenAI credential is sk-proj-1234567890";
    yield "abcdefghijklmnopqrstuvwxyz12345678 and should never reach the user.";
  }

  const events = [];
  for await (const ev of soter.guardStream(leakyStream(), { chunkSize: 50, overlapChars: 60 })) {
    events.push(ev);
  }
  const blocked = events.find((e) => e.type === "blocked");
  const done = events.find((e) => e.type === "done");
  assert.ok(blocked && blocked.type === "blocked", "expected mid-stream block event");
  assert.equal(done?.type === "done" ? done.blocked : false, true);
  assert.ok(!blocked.text.includes("sk-proj-"), "refusal message must never echo leaked secret");
});
