import Link from "next/link";
import { Activity, ArrowUpRight, Home, Mail, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { FooterNavGroup } from "@/components/layout/FooterNavGroup";
import { FOOTER_NAV, LEGAL_NAV } from "@/lib/navigation";

const CAPABILITY_PILLS = [
  "Prompt & Agent Guard",
  "PII & DPDP Redaction",
  "Zero-Secret IDE Guard",
] as const;

/**
 * Server-rendered footer: navigation data and link markup stay on the server.
 * A small client wrapper enhances native disclosures on mobile; all links are
 * present and usable in the first HTML response, including without JavaScript.
 *
 * Link data comes from `lib/navigation.ts`, so the header, the mobile drawer and
 * this footer cannot disagree about what the site contains.
 *
 * The status indicator links to /status instead of asserting a state. A hard-coded
 * "All systems operational" badge would have kept saying "operational" through the
 * 2026-08-21 outage.
 *
 * The honest-claims line stays in the footer so the disclaimer travels with every
 * page that makes a claim, and it links to the pages that hold the detail.
 *
 * The support link keeps its aria-label ("Email SoterAI support"): an e2e test
 * relies on it to tell it apart from the sign-in form's own email field.
 */
export function SiteFooter({ currentYear }: { currentYear: number }) {
  return (
    <footer className="relative overflow-hidden border-t border-[#2E2E34] bg-[#18181B] text-sm text-[#A1A1AA]">

      <div className="container-page relative py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,21rem)_1fr] lg:gap-16">
          <div className="flex flex-col">
            <Link href="/" aria-label="SoterAI home" className="inline-flex w-fit items-center">
              <Logo size={30} className="[&_.soter-wordmark]:!text-[#FAFAFA]" />
            </Link>

            <p className="mt-5 max-w-xs font-display text-lg font-semibold leading-snug tracking-[-0.025em] text-[#FAFAFA]">
              Decide what your AI can see, say and do.
            </p>
            <p className="mt-3 max-w-xs text-[13.5px] leading-6 text-[#A1A1AA]">
              The AI security command layer. It checks prompts and replies, redacts secrets and personal data, and holds
              risky agent actions for approval.
            </p>

            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Core protection layers">
              {CAPABILITY_PILLS.map((label) => (
                <li
                  key={label}
                  className="rounded border border-[#2E2E34] bg-[#222226] px-2.5 py-1 font-mono text-[11px] font-medium text-[#D4D4D8]"
                >
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-md border border-[#2E2E34] bg-[#222226] px-3 py-1.5 font-mono text-xs font-medium text-[#F4F4F5] transition-colors hover:border-[#3F3F46] hover:bg-[#2E2E34]"
              >
                <Home size={13} aria-hidden="true" className="text-[#F29A6F]" />
                Home
              </Link>

              <Link
                href="/status"
                className="inline-flex items-center gap-2 rounded-md border border-[#2E2E34] bg-[#222226] px-3 py-1.5 font-mono text-xs font-medium text-[#F4F4F5] transition-colors hover:border-[#3F3F46] hover:bg-[#2E2E34]"
              >
                <Activity size={13} aria-hidden="true" className="text-[#F29A6F]" />
                System status
                <ArrowUpRight size={12} aria-hidden="true" className="text-[#64748B]" />
              </Link>

              <a
                href="mailto:support@soterai.in"
                aria-label="Email SoterAI support"
                className="inline-flex items-center gap-2 rounded-md border border-[#2E2E34] bg-[#222226] px-3 py-1.5 font-mono text-xs font-medium text-[#D4D4D8] transition-colors hover:border-[#3F3F46] hover:bg-[#2E2E34] hover:text-[#FAFAFA]"
              >
                <Mail size={13} aria-hidden="true" className="text-[#F29A6F]" />
                <span>support@soterai.in</span>
              </a>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid gap-0 border-t border-[#2E2E34] md:grid-cols-2 md:gap-x-8 md:gap-y-10 md:border-0 lg:grid-cols-4"
          >
            {FOOTER_NAV.map((group) => (
              <FooterNavGroup key={group.label} title={group.label}>
                <ul className="space-y-1 pb-4 md:mt-4 md:space-y-2.5 md:pb-0">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 w-full items-center text-[13.5px] text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA] md:min-h-0"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </FooterNavGroup>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-[#2E2E34] pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#A1A1AA]">
            &copy; {currentYear} SoterAI. All rights reserved.
          </p>

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            {LEGAL_NAV.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#2E2E34] bg-[#222226]/80 px-4 py-3.5">
          <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[#F29A6F]" />
          <p className="max-w-4xl text-xs leading-5 text-[#A1A1AA]">
            SoterAI lowers risk and misses things. It does not provide complete security, and the published benchmarks
            are self-maintained, not independently audited. See{" "}
            <Link
              href="/limitations"
              className="font-medium text-[#E4E4E7] underline decoration-[#52525B] underline-offset-2 transition-colors hover:text-[#FAFAFA] hover:decoration-[#F29A6F]"
            >
              known limitations
            </Link>{" "}
            and{" "}
            <Link
              href="/benchmarks"
              className="font-medium text-[#E4E4E7] underline decoration-[#52525B] underline-offset-2 transition-colors hover:text-[#FAFAFA] hover:decoration-[#F29A6F]"
            >
              the benchmark method
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}