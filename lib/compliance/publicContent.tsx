import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";

export const trustPrinciples = [
  "OWASP LLM Top 10 aligned controls for prompt injection, sensitive data exposure, insecure output handling, and RAG risks.",
  "Defense-in-depth through detection, blocking, redaction, monitoring, reporting, and human review workflows.",
  "Risk reduction language only: SoterAI does not claim complete protection or certification.",
];

export const owaspMappings = [
  ["LLM01 Prompt Injection", "Input/output guardrails, document scanning, red-team regression tests, and policy enforcement."],
  ["LLM02 Sensitive Information Disclosure", "PII and secret redaction, safe logs, webhook payload minimization, and audit exports."],
  ["LLM03 Supply Chain", "Self-hosted deployment guidance, dependency audit checks, and vendor-risk documentation."],
  ["LLM04 Data and Model Poisoning", "RAG quarantine, trust scoring, approved-source indexing, and feedback review."],
  ["LLM05 Improper Output Handling", "Unsafe output detection, rewrite/block decisions, and downstream webhook safety."],
  ["LLM06 Excessive Agency", "Policy controls, authorized red-team scope, and integration payload redaction."],
  ["LLM07 System Prompt Leakage", "System prompt leak detection and persistence safeguards."],
  ["LLM08 Vector and Embedding Weaknesses", "Tenant namespaces, ACL post-filtering, and retrieval audit logs."],
  ["LLM09 Misinformation", "Grounding guard, citation checks, and no-source fallback."],
  ["LLM10 Unbounded Consumption", "Rate limiting, quotas, billing controls, and admin overrides."],
];

export function ReadinessPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#F8F5EE] text-[#14110F]">
      <section className="border-b border-[#E4DDD0] bg-[#FFFDF9] py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

          <Link
            href="/trust"
            className="inline-flex items-center gap-2 rounded-full border border-[#B23B0B]/30 bg-[#FFF5EE] px-3 py-1 font-mono text-xs font-semibold text-[#B23B0B] transition hover:bg-[#FCE8DA]"
          >
            <ShieldCheck size={14} aria-hidden="true" />
            SoterAI Trust Center
          </Link>
          <h1 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-[#14110F] sm:text-5xl">
            {title}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-4xl space-y-5 rounded-xl border border-[#E4DDD0] bg-[#FFFDF9] p-7 text-[15px] leading-7 text-[#2D2926] shadow-sm sm:p-10 [&_a]:font-medium [&_a]:text-[#B23B0B] [&_a]:underline [&_h2]:mt-6 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#14110F] [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#14110F] [&_strong]:font-semibold [&_strong]:text-[#14110F] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DDD0] pt-6 text-sm text-[#5B5750]">
          <span>Part of the SoterAI Trust Center. Alignment and readiness only — no unissued certification is claimed.</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/compliance"
              className="inline-flex items-center gap-1.5 font-semibold text-[#14110F] hover:text-[#B23B0B]"
            >
              Compliance hub <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link
              href="/trust"
              className="inline-flex items-center gap-1.5 font-semibold text-[#B23B0B] hover:underline"
            >
              Back to Trust Center <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

