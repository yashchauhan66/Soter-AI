export interface SoterVercelVerdict {
  allowed?: boolean;
  action: string;
  safeText?: string;
  redactedText?: string;
  reason?: string;
}

export interface SoterVercelGuardClient {
  guardInput(input: {
    message: string;
    metadata?: Record<string, unknown>;
    allowedPiiEntities?: string[];
  }): Promise<SoterVercelVerdict>;
  guardOutput(input: {
    aiResponse: string;
    metadata?: Record<string, unknown>;
    allowedPiiEntities?: string[];
  }): Promise<SoterVercelVerdict>;
  getUserMessage?: (result: SoterVercelVerdict, direction?: "INPUT" | "OUTPUT") => string;
  guardStream?: (
    tokens: AsyncIterable<string> | Iterable<string>,
    options?: { chunkSize?: number; overlapChars?: number; metadata?: Record<string, unknown>; allowedPiiEntities?: string[] },
  ) => AsyncIterable<{ type: "chunk" | "blocked" | "done"; text?: string; fullText?: string; blocked?: boolean }>;
}

export interface SoterVercelOptions {
  allowedPiiEntities?: string[];
  blockedMessage?: string;
  outputBlockedMessage?: string;
  metadata?: Record<string, unknown>;
}

const DEFAULT_INPUT_REFUSAL = "I can't help with that request. Please rephrase your question and try again.";
const DEFAULT_OUTPUT_REFUSAL = "I'm unable to share this response right now. Please try asking in a different way.";

function isDenied(verdict: SoterVercelVerdict): boolean {
  return verdict.allowed === false || verdict.action === "BLOCK" || verdict.action === "HUMAN_REVIEW";
}

export function soterVercelAiMiddleware(
  guard: SoterVercelGuardClient,
  options: SoterVercelOptions = {},
) {
  return {
    async preparePrompt(prompt: string) {
      const decision = await guard.guardInput({
        message: prompt,
        metadata: options.metadata,
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (isDenied(decision)) {
        throw new Error(
          options.blockedMessage ??
            guard.getUserMessage?.(decision, "INPUT") ??
            DEFAULT_INPUT_REFUSAL,
        );
      }
      return decision.safeText ?? decision.redactedText ?? prompt;
    },
    async finalizeText(text: string) {
      const decision = await guard.guardOutput({
        aiResponse: text,
        metadata: options.metadata,
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (isDenied(decision)) {
        throw new Error(
          options.outputBlockedMessage ??
            guard.getUserMessage?.(decision, "OUTPUT") ??
            DEFAULT_OUTPUT_REFUSAL,
        );
      }
      return decision.safeText ?? decision.redactedText ?? text;
    },
    async *finalizeStream(tokens: AsyncIterable<string> | Iterable<string>) {
      if (typeof guard.guardStream === "function") {
        for await (const ev of guard.guardStream(tokens, {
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
      for await (const tok of tokens) collected += tok;
      yield await this.finalizeText(collected);
    },
  };
}

/** @deprecated Use soterVercelAiMiddleware for new integrations. */
export const cyberRakshakVercelAiMiddleware = soterVercelAiMiddleware;

export interface VercelAgentActionGuard {
  checkAgentAction(input: {
    sessionId?: string;
    agentName?: string;
    tool: string;
    action: string;
    target?: string;
    content?: string;
    destination?: "external" | "internal" | "local" | "unknown";
  }): Promise<{
    decision: "ALLOW" | "BLOCK" | "REDACT" | "ASK_APPROVAL" | "SANDBOX_ONLY" | "READ_ONLY";
    safeContent?: string;
    reason?: string;
  }>;
}

/** Pre-execution wrapper for Vercel AI SDK tool execute functions. */
export function soterVercelTool<TArgs, TResult>(
  toolName: string,
  execute: (args: TArgs) => TResult | Promise<TResult>,
  guard: VercelAgentActionGuard,
  context: {
    sessionId?: string;
    agentName?: string;
    action?: string;
    target?: string;
    destination?: "external" | "internal" | "local" | "unknown";
  } = {},
) {
  return {
    async execute(args: TArgs): Promise<{ executed: boolean; decision: Awaited<ReturnType<VercelAgentActionGuard["checkAgentAction"]>>; result?: TResult }> {
      let content: string;
      try { content = JSON.stringify(args); } catch { content = "[unserializable tool arguments]"; }
      const decision = await guard.checkAgentAction({
        sessionId: context.sessionId,
        agentName: context.agentName ?? "vercel-ai-sdk",
        tool: `vercel-ai.${toolName}`,
        action: context.action ?? "tool_call",
        target: context.target,
        content,
        destination: context.destination,
      });
      if (!["ALLOW", "READ_ONLY", "REDACT"].includes(decision.decision)) {
        return { executed: false, decision };
      }
      const effectiveArgs = decision.decision === "REDACT" && typeof args === "string" && decision.safeContent
        ? decision.safeContent as TArgs
        : args;
      return { executed: true, decision, result: await execute(effectiveArgs) };
    },
  };
}
