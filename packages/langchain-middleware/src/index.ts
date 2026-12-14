export interface SoterGuardVerdict {
  allowed?: boolean;
  action: string;
  safeText?: string;
  redactedText?: string;
  reason?: string;
}

export interface SoterGuardClient {
  guardInput(input: {
    message: string;
    metadata?: Record<string, unknown>;
    allowedPiiEntities?: string[];
  }): Promise<SoterGuardVerdict>;
  guardOutput(input: {
    aiResponse: string;
    metadata?: Record<string, unknown>;
    allowedPiiEntities?: string[];
  }): Promise<SoterGuardVerdict>;
  getUserMessage?: (result: SoterGuardVerdict, direction?: "INPUT" | "OUTPUT") => string;
  guardStream?: (
    tokens: AsyncIterable<string> | Iterable<string>,
    options?: { chunkSize?: number; overlapChars?: number; metadata?: Record<string, unknown>; allowedPiiEntities?: string[] },
  ) => AsyncIterable<{ type: "chunk" | "blocked" | "done"; text?: string; fullText?: string; blocked?: boolean }>;
}

/** @deprecated Use SoterGuardClient for new integrations. */
export type GuardClient = SoterGuardClient;

export interface SoterLangChainOptions {
  allowedPiiEntities?: string[];
  blockedMessage?: string;
  outputBlockedMessage?: string;
  metadata?: Record<string, unknown>;
}

const DEFAULT_INPUT_REFUSAL = "I can't help with that request. Please rephrase your question and try again.";
const DEFAULT_OUTPUT_REFUSAL = "I'm unable to share this response right now. Please try asking in a different way.";

function isDenied(verdict: SoterGuardVerdict): boolean {
  return verdict.allowed === false || verdict.action === "BLOCK" || verdict.action === "HUMAN_REVIEW";
}

function refusalMessage(
  guard: SoterGuardClient,
  verdict: SoterGuardVerdict,
  direction: "INPUT" | "OUTPUT",
  options: SoterLangChainOptions,
): string {
  if (direction === "OUTPUT" && options.outputBlockedMessage) return options.outputBlockedMessage;
  if (direction === "INPUT" && options.blockedMessage) return options.blockedMessage;
  if (typeof guard.getUserMessage === "function") return guard.getUserMessage(verdict, direction);
  return direction === "OUTPUT" ? DEFAULT_OUTPUT_REFUSAL : DEFAULT_INPUT_REFUSAL;
}

export interface SoterAgentActionGuard {
  checkAgentAction(input: {
    sessionId?: string;
    agentName?: string;
    tool: string;
    action: string;
    target?: string;
    content?: string;
    destination?: "external" | "internal" | "local" | "unknown";
    metadata?: Record<string, unknown>;
  }): Promise<{
    decision: "ALLOW" | "BLOCK" | "REDACT" | "ASK_APPROVAL" | "SANDBOX_ONLY" | "READ_ONLY";
    safeContent?: string;
    reason?: string;
  }>;
}

export interface LangChainToolContext {
  sessionId?: string;
  agentName?: string;
  action?: string;
  target?: string;
  destination?: "external" | "internal" | "local" | "unknown";
  metadata?: Record<string, unknown>;
}

/**
 * Wrap a LangChain-compatible tool executor with a mandatory pre-execution
 * action check. BLOCK/ASK_APPROVAL/SANDBOX_ONLY never reach the executor.
 */
export function withSoterLangChainTool<TArgs, TResult>(
  toolName: string,
  executor: (args: TArgs) => TResult | Promise<TResult>,
  guard: SoterAgentActionGuard,
  context: LangChainToolContext = {},
) {
  return async (args: TArgs): Promise<{ executed: boolean; decision: Awaited<ReturnType<SoterAgentActionGuard["checkAgentAction"]>>; result?: TResult }> => {
    let content: string;
    try { content = JSON.stringify(args); } catch { content = "[unserializable tool arguments]"; }
    const decision = await guard.checkAgentAction({
      sessionId: context.sessionId,
      agentName: context.agentName ?? "langchain",
      tool: `langchain.${toolName}`,
      action: context.action ?? "tool_call",
      target: context.target,
      content,
      destination: context.destination,
      metadata: context.metadata,
    });
    if (!["ALLOW", "READ_ONLY", "REDACT"].includes(decision.decision)) {
      return { executed: false, decision };
    }
    const effectiveArgs = decision.decision === "REDACT" && typeof args === "string" && decision.safeContent
      ? decision.safeContent as TArgs
      : args;
    return { executed: true, decision, result: await executor(effectiveArgs) };
  };
}

export function withSoterLangChain<TInput extends { input: string }, TOutput extends { output: string }>(
  chain: {
    invoke(input: TInput): Promise<TOutput>;
    stream?: (input: TInput) => AsyncIterable<string>;
  },
  guard: SoterGuardClient,
  options: SoterLangChainOptions = {},
) {
  return {
    async invoke(input: TInput) {
      const inputDecision = await guard.guardInput({
        message: input.input,
        metadata: options.metadata,
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (isDenied(inputDecision)) {
        throw new Error(refusalMessage(guard, inputDecision, "INPUT", options));
      }
      const result = await chain.invoke({ ...input, input: inputDecision.safeText ?? inputDecision.redactedText ?? input.input });
      const outputDecision = await guard.guardOutput({
        aiResponse: result.output,
        metadata: options.metadata,
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (isDenied(outputDecision)) {
        throw new Error(refusalMessage(guard, outputDecision, "OUTPUT", options));
      }
      return { ...result, output: outputDecision.safeText ?? outputDecision.redactedText ?? result.output };
    },
    async *stream(input: TInput) {
      if (!chain.stream) {
        const res = await this.invoke(input);
        yield res.output;
        return;
      }
      const inputDecision = await guard.guardInput({
        message: input.input,
        metadata: options.metadata,
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (isDenied(inputDecision)) {
        throw new Error(refusalMessage(guard, inputDecision, "INPUT", options));
      }
      const rawStream = chain.stream({ ...input, input: inputDecision.safeText ?? inputDecision.redactedText ?? input.input });
      if (typeof guard.guardStream === "function") {
        for await (const ev of guard.guardStream(rawStream, {
          metadata: options.metadata,
          allowedPiiEntities: options.allowedPiiEntities,
        })) {
          if (ev.type === "chunk" && ev.text) yield ev.text;
          if (ev.type === "blocked") {
            yield options.outputBlockedMessage ?? ev.text ?? DEFAULT_OUTPUT_REFUSAL;
            return;
          }
        }
        return;
      }
      let collected = "";
      for await (const tok of rawStream) collected += tok;
      const out = await guard.guardOutput({
        aiResponse: collected,
        metadata: options.metadata,
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (isDenied(out)) {
        yield refusalMessage(guard, out, "OUTPUT", options);
        return;
      }
      yield out.safeText ?? out.redactedText ?? collected;
    },
  };
}

/** @deprecated Use withSoterLangChain for new integrations. */
export const withCyberRakshakLangChain = withSoterLangChain;
