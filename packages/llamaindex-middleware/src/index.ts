export interface SoterLlamaGuardVerdict {
  allowed?: boolean;
  action: string;
  safeText?: string;
  redactedText?: string;
  reason?: string;
}

export interface SoterLlamaGuardClient {
  guardInput(input: {
    message: string;
    metadata?: Record<string, unknown>;
    allowedPiiEntities?: string[];
  }): Promise<SoterLlamaGuardVerdict>;
  guardOutput?: (input: {
    aiResponse: string;
    metadata?: Record<string, unknown>;
    allowedPiiEntities?: string[];
  }) => Promise<SoterLlamaGuardVerdict>;
  getUserMessage?: (result: SoterLlamaGuardVerdict, direction?: "INPUT" | "OUTPUT") => string;
}

export interface SoterLlamaOptions {
  allowedPiiEntities?: string[];
  blockedMessage?: string;
  outputBlockedMessage?: string;
  metadata?: Record<string, unknown>;
}

const DEFAULT_INPUT_REFUSAL = "I can't help with that request. Please rephrase your question and try again.";
const DEFAULT_OUTPUT_REFUSAL = "I'm unable to share this response right now. Please try asking in a different way.";

function isDenied(verdict: SoterLlamaGuardVerdict): boolean {
  return verdict.allowed === false || verdict.action === "BLOCK" || verdict.action === "HUMAN_REVIEW";
}

export function createSoterQueryWrapper<TResponse>(
  queryEngine: { query(input: { query: string }): Promise<TResponse> },
  guard: SoterLlamaGuardClient,
  options: SoterLlamaOptions = {},
) {
  return {
    async query(input: { query: string }): Promise<TResponse> {
      const decision = await guard.guardInput({
        message: input.query,
        metadata: options.metadata,
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (isDenied(decision)) {
        const msg =
          options.blockedMessage ??
          guard.getUserMessage?.(decision, "INPUT") ??
          DEFAULT_INPUT_REFUSAL;
        throw new Error(msg);
      }
      const response = await queryEngine.query({
        query: decision.safeText ?? decision.redactedText ?? input.query,
      });

      if (typeof guard.guardOutput === "function") {
        if (typeof response === "string") {
          const out = await guard.guardOutput({
            aiResponse: response,
            metadata: options.metadata,
            ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
          });
          if (isDenied(out)) {
            throw new Error(
              options.outputBlockedMessage ??
                guard.getUserMessage?.(out, "OUTPUT") ??
                DEFAULT_OUTPUT_REFUSAL,
            );
          }
          return (out.safeText ?? out.redactedText ?? response) as TResponse;
        }
        if (response && typeof response === "object" && "response" in response && typeof (response as { response?: unknown }).response === "string") {
          const text = (response as { response: string }).response;
          const out = await guard.guardOutput({
            aiResponse: text,
            metadata: options.metadata,
            ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
          });
          if (isDenied(out)) {
            throw new Error(
              options.outputBlockedMessage ??
                guard.getUserMessage?.(out, "OUTPUT") ??
                DEFAULT_OUTPUT_REFUSAL,
            );
          }
          return { ...(response as Record<string, unknown>), response: out.safeText ?? out.redactedText ?? text } as TResponse;
        }
      }
      return response;
    },
  };
}

/** @deprecated Use createSoterQueryWrapper for new integrations. */
export const createCyberRakshakQueryWrapper = createSoterQueryWrapper;
