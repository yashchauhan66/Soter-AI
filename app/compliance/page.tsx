import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, FileCheck2, Scale, ShieldAlert, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { owaspMappings } from "@/lib/compliance/publicContent";
import { buildMetadata, faqPageLd } from "@/lib/seo/metadata";
import { breadcrumbList } from "@/lib/seo/schema";

export const metadata: Metadata = buildMetadata({
  title: "OWASP LLM Top 10, SOC 2 & ISO 27001 Readiness",
  description:
    "See how SoterAI controls map to the OWASP LLM Top 10, plus honest SOC 2 and ISO 27001 readiness documentation. Alignment guidance, not certification.",
  path: "/compliance",
  keywords: [
    "AI compliance",
    "OWASP LLM Top 10 mapping",
    "LLM security compliance",
    "SOC 2 readiness AI",
    "ISO 27001 readiness AI",
    "AI governance controls",
  ],
});

const frameworks = [
  {
    href: "/compliance/owasp-llm-top-10",
    icon: BadgeCheck,
    title: "OWASP LLM Top 10",
    copy: "Per-risk mapping from LLM01 prompt injection through LLM10 unbounded consumption, with the specific SoterAI control that addresses each risk.",
    state: "Mapped",
  },
  {
    href: "/compliance/soc2-readiness",
    icon: FileCheck2,
    title: "SOC 2 readiness",
    copy: "Which Trust Services criteria the platform is built toward, and what remains outstanding before an independent audit opinion exists.",
    state: "Readiness only",
  },
  {
    href: "/compliance/iso27001-readiness",
    icon: Scale,
    title: "ISO 27001 readiness",
    copy: "Information-security management controls in place today, stated clearly and separately from formal certification status.",
    state: "Readiness only",
  },
];

const complianceFaqs = [
  {
    q: "Does SoterAI map to the OWASP Top 10 for LLM Applications?",
    a: "Yes. SoterAI maps runtime controls across all ten OWASP LLM Top 10 categories (LLM01 through LLM10), including prompt injection defense, sensitive data redaction, RAG poisoning quarantine, tool-call authorization, and rate limiting.",
  },
  {
    q: "Is SoterAI SOC 2 Type II or ISO 27001 certified today?",
    a: "No. SoterAI publishes honest readiness mappings showing implemented controls and outstanding audit steps. No external SOC 2 or ISO 27001 certification is claimed until an independent report is issued.",
  },
  {
    q: "Can security teams export audit evidence for compliance reviews?",
    a: "Yes. SoterAI generates redacted decision logs and HMAC-signed JSONL and CSV audit exports for SIEM ingestion and internal security reviews.",
  },
];

export default function CompliancePage() {
  return (
    <main className="min-h-screen bg-[#F8F5EE] text-[#14110F]">
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Compliance", path: "/compliance" },
        ])}
      />
      <JsonLd data={faqPageLd(complianceFaqs)} />

      <section className="border-b border-[#E4DDD0] bg-[#FFFDF9] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

          <Link
            href="/trust"
            className="inline-flex items-center gap-2 rounded-full border border-[#B23B0B]/30 bg-[#FFF5EE] px-3 py-1 font-mono text-xs font-semibold text-[#B23B0B] transition hover:bg-[#FCE8DA]"
          >
            <ShieldCheck size={14} aria-hidden="true" />
            Trust Center
          </Link>

          <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-[#14110F] sm:text-5xl">
            Compliance &amp; framework mapping
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#4A453E]">
            SoterAI maps its runtime AI security controls to the OWASP LLM Top 10, SOC 2 Trust Services criteria, and
            ISO 27001 readiness practices so security teams can evaluate coverage quickly. These pages describe control
            alignment and readiness — not third-party certifications.
          </p>

          <div className="mt-7 rounded-xl border border-[#E4DDD0] bg-[#F8F5EE] p-5 text-sm leading-6 text-[#2D2926]">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B23B0B]">Summary for security reviewers</p>
            <p className="mt-1.5">
              <strong>Mapped today:</strong> OWASP LLM Top 10 (LLM01–LLM10), DPDP-aligned Indian PII redaction (PAN, GSTIN, Aadhaar-like, UPI, IFSC), tenant isolation, RBAC, and HMAC-signed audit exports.{" "}
              <strong>Not claimed:</strong> SOC 2 Type II certification, ISO 27001 certification, or third-party pentest attestation.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {frameworks.map((framework) => (
              <Link
                key={framework.href}
                href={framework.href}
                className="group flex flex-col rounded-xl border border-[#E4DDD0] bg-[#FFFDF9] p-6 shadow-sm transition hover:border-[#B23B0B]/50 hover:shadow-md"
              >
                <span className="inline-flex w-fit rounded-lg border border-[#B23B0B]/20 bg-[#FFF5EE] p-2.5 text-[#B23B0B]">
                  <framework.icon size={20} aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-xl font-semibold text-[#14110F]">{framework.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-[#4A453E]">{framework.copy}</p>
                <span className="mt-4 inline-flex w-fit rounded-full border border-[#E4DDD0] bg-[#F4EFE6] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#4A453E]">
                  {framework.state}
                </span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B23B0B]">
                  Read the mapping
                  <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#E6C7B2] bg-[#FFF5EE] p-5 text-sm leading-6 text-[#3D2618]">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-[#B23B0B]" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-[#14110F]">Honest boundary disclosure:</strong> No page on soterai.in claims SOC 2
              certification, ISO 27001 certification, or completed third-party penetration testing. Where independent
              evidence does not exist yet, it is explicitly marked as outstanding.
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E4DDD0] bg-[#FFFDF9] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B23B0B]">Control matrix</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#14110F]">OWASP LLM Top 10 at a glance</h2>
            </div>
            <Link
              href="/compliance/owasp-llm-top-10"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B23B0B] hover:underline"
            >
              View full OWASP mapping <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {owaspMappings.map(([risk, control]) => (
              <div key={risk} className="rounded-xl border border-[#E4DDD0] bg-[#F8F5EE] p-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wide text-[#14110F]">{risk}</h3>
                <p className="mt-2 text-sm leading-6 text-[#4A453E]">{control}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#E4DDD0] bg-[#F8F5EE] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl font-semibold text-[#14110F]">Compliance FAQ</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {complianceFaqs.map((item) => (
              <div key={item.q} className="rounded-xl border border-[#E4DDD0] bg-[#FFFDF9] p-5">
                <h3 className="text-sm font-semibold text-[#14110F]">{item.q}</h3>
                <p className="mt-2 text-sm leading-6 text-[#4A453E]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

