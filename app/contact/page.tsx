import type { Metadata } from "next";
import Link from "next/link";
import { ContactSalesForm } from "@/components/ops/ContactSalesForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: "Contact SoterAI: Security & Architecture Review",
  description:
    "Contact SoterAI to discuss your AI security workflow. Share architecture and scale requirements for chatbot, RAG, IDE, and agent protection.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#F8F5EE] text-[#14110F]">
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <section className="border-b border-[#E4DDD0] bg-[#FFFDF9] py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C84B17]">Contact SoterAI</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#14110F] sm:text-5xl">
            Discuss your AI security workflow
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4A453E]">
            Share your architecture, deployment model (cloud or self-hosted), and scale requirements. Please do not paste
            live credentials, raw secrets, or unredacted customer conversations.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-[#4A453E]">
            <span>Direct email: <a className="font-semibold text-[#C84B17] hover:underline" href="mailto:support@soterai.in">support@soterai.in</a></span>
            <span>·</span>
            <Link className="font-semibold text-[#14110F] hover:text-[#C84B17] hover:underline" href="/playground">Try the live playground first</Link>
            <span>·</span>
            <Link className="font-semibold text-[#14110F] hover:text-[#C84B17] hover:underline" href="/extensions/ide">Install IDE Guard v1.3.1</Link>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl rounded-xl border border-[#E4DDD0] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
            <ContactSalesForm />
          </div>
        </div>
      </section>
    </main>
  );
}
