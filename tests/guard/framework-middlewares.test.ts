import assert from "node:assert/strict";
import test from "node:test";
import { withSoterLangChain } from "../../packages/langchain-middleware/src";
import { createSoterQueryWrapper } from "../../packages/llamaindex-middleware/src";
import { soterVercelAiMiddleware } from "../../packages/vercel-ai-sdk-middleware/src";

test("LangChain middleware fails closed on HUMAN_REVIEW, forwards allowedPiiEntities, and streams via guardStream", async () => {
  const seenPii: unknown[] = [];
  const guard = {
    async guardInput(input: { message: string; allowedPiiEntities?: string[] }) {
      seenPii.push(input.allowedPiiEntities);
      if (input.message.includes("secret")) {
        return { allowed: false, action: "HUMAN_REVIEW", reason: "Internal rule XYZ" };
      }
      return { allowed: true, action: "ALLOW", safeText: input.message };
    },
    async guardOutput(input: { aiResponse: string }) {
      return { allowed: true, action: "ALLOW", safeText: input.aiResponse };
    },
    async *guardStream(tokens: AsyncIterable<string>) {
      for await (const t of tokens) {
        if (t.includes("LEAK")) {
          yield { type: "blocked" as const, text: "Stream blocked cleanly." };
          return;
        }
        yield { type: "chunk" as const, text: t };
      }
      yield { type: "done" as const, fullText: "", blocked: false };
    },
  };

  const wrapped = withSoterLangChain(
    {
      async invoke(i: { input: string }) { return { output: `Echo: ${i.input}` }; },
      async *stream() { yield "Safe chunk. "; yield "LEAK_TOKEN"; },
    },
    guard,
    { allowedPiiEntities: ["PHONE"], blockedMessage: "Clean brand refusal." },
  );

  const ok = await wrapped.invoke({ input: "Call 9876543210" });
  assert.equal(ok.output, "Echo: Call 9876543210");
  assert.deepEqual(seenPii[0], ["PHONE"]);

  await assert.rejects(() => wrapped.invoke({ input: "dump secret" }), /Clean brand refusal\./);

  const streamed: string[] = [];
  for await (const chunk of wrapped.stream({ input: "hi" })) streamed.push(chunk);
  assert.deepEqual(streamed, ["Safe chunk. ", "Stream blocked cleanly."]);
});

test("LlamaIndex wrapper guards both query input and string/object output", async () => {
  const guard = {
    async guardInput(i: { message: string }) { return { allowed: true, action: "ALLOW", safeText: i.message }; },
    async guardOutput(i: { aiResponse: string }) {
      if (i.aiResponse.includes("LEAK")) return { allowed: false, action: "BLOCK", reason: "internal" };
      return { allowed: true, action: "ALLOW", safeText: i.aiResponse };
    },
  };

  const wrapped = createSoterQueryWrapper(
    { async query() { return { response: "LEAK secret" }; } },
    guard,
    { outputBlockedMessage: "Safe output refusal." },
  );

  await assert.rejects(() => wrapped.query({ query: "hello" }), /Safe output refusal\./);
});

test("Vercel AI SDK middleware supports finalizeStream and clean refusals", async () => {
  const guard = {
    async guardInput() { return { allowed: false, action: "HUMAN_REVIEW", reason: "internal rule" }; },
    async guardOutput(i: { aiResponse: string }) { return { allowed: true, action: "ALLOW", safeText: i.aiResponse }; },
    async *guardStream(tokens: AsyncIterable<string>) {
      for await (const t of tokens) yield { type: "chunk" as const, text: t };
      yield { type: "done" as const, fullText: "", blocked: false };
    },
  };
  const mw = soterVercelAiMiddleware(guard, { blockedMessage: "Brand input refusal." });
  await assert.rejects(() => mw.preparePrompt("attack"), /Brand input refusal\./);

  const out: string[] = [];
  for await (const c of mw.finalizeStream((async function* () { yield "A"; yield "B"; })())) out.push(c);
  assert.deepEqual(out, ["A", "B"]);
});
