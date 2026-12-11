---
title: "Redacting Indian PII (PAN, GSTIN, UPI, IFSC, Aadhaar-like) Before Prompts Hit External LLMs"
published: false
description: "Why US-centric LLM guardrails miss Indian financial and identity identifiers, and how to redact PAN, GSTIN, UPI IDs, and IFSC codes before calling an external model."
tags: dpdp, india, llm, security
---

If you are building a fintech, SaaS, healthcare, or customer-support LLM workflow in India, standard US-centric PII detectors leave a massive blind spot. They catch US Social Security Numbers and credit cards, while letting **PAN numbers, GSTINs, UPI IDs, IFSC codes, Indian mobile numbers, and 12-digit Aadhaar-like strings** pass straight into third-party LLM APIs.

Under India's Digital Personal Data Protection (DPDP) Act and enterprise vendor-risk reviews, sending raw customer identifiers to external model providers creates unnecessary compliance and breach exposure.

## Indian Identifiers You Should Redact at the Gateway Layer

| Identifier | Pattern Shape | Typical Risk in Prompts |
|---|---|---|
| **PAN** | `ABCDE1234F` (5 letters + 4 digits + 1 letter) | KYC docs, support tickets, loan chats |
| **GSTIN** | `27ABCDE1234F1Z5` (15-char state + PAN + checksum) | Invoice extraction, B2B ERP copilots |
| **UPI ID** | `name@okhdfcbank`, `merchant@ybl` | Payment reconciliation & dispute bots |
| **IFSC Code** | `HDFC0001234` (4 bank letters + `0` + 6 alphanumeric) | Payout & refund assistant prompts |
| **Aadhaar-like** | 12-digit spaced or continuous numeric string | Identity verification uploads |

## Enforcing Redaction Before the Model Call

Place a deterministic guard check in front of your LLM SDK call so sensitive strings are redacted before leaving your backend:

```ts
const guardRes = await fetch("https://api.soterai.in/api/v1/guard", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.SOTERAI_API_KEY!,
  },
  body: JSON.stringify({
    text: userPrompt,
    mode: "balanced",
  }),
});

const verdict = await guardRes.json();
if (verdict.action === "block") {
  return { error: "Request blocked by security policy." };
}
// Forward verdict.cleanedText (with PII redacted) to your LLM provider
```

## Honest Limitations Matter

Any security team evaluating a guardrail should ask **what it misses and where it false-positives**:
- In SoterAI today, the Aadhaar-like detector matches 12-digit identifier shapes and **does not yet run a Verhoeff checksum validation**, which means some 12-digit order IDs or card-like strings can trigger conservative redaction.
- Regex + classifier guardrails reduce exposure; they do not replace proper consent flows, retention limits, or legal review for DPDP compliance.

You can test Indian PII detection (using fake sample data, never real customer records) with zero signup in the [SoterAI live playground](https://soterai.in/playground), inspect our [India AI security guide](https://soterai.in/ai-security-india), or review our weakest results first on [soterai.in/benchmarks](https://soterai.in/benchmarks).
