"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Film, Play, ShieldCheck } from "lucide-react";
import { PLAYGROUND_CTA_LABEL } from "@/lib/marketing/cta";
import { DemoVideo } from "@/components/marketing/DemoVideo";
import { VideoPlayer } from "@/components/marketing/VideoPlayer";

const demos = [
  {
    title: "2-minute guided flow",
    copy: "Prompt injection detection, risky tool block, human approval queue, and HMAC-signed SIEM audit trace.",
    href: "/demo/guided",
    tag: "Guided",
  },
  {
    title: "Sample guarded chatbot",
    copy: "Inspect defensive input and output decisions on realistic chatbot messages before they reach an LLM.",
    href: "/demo-chatbot",
    tag: "Chatbot",
  },
  {
    title: "Sample RAG workflow",
    copy: "See retrieved-document scanning, quarantine, tenant ACL filtering, and grounding checks stage by stage.",
    href: "/demo/rag",
    tag: "RAG",
  },
  {
    title: "Red-team demo mode",
    copy: "Run safe defensive regression scenarios against an owned demo project with full verdict explanations.",
    href: "/demo/red-team",
    tag: "Regression",
  },
  {
    title: "Live public playground",
    copy: "Test your own non-sensitive examples directly against the production detection engine with zero signup.",
    href: "/playground",
    tag: "Live Engine",
  },
];

export default function DemoPage() {
  useEffect(() => {
    document.title = "Interactive AI Security & RAG Demos | SoterAI";
  }, []);

  return (
    <main className="min-h-screen bg-[#F8F5EE] text-[#14110F]">
      <section className="border-b border-[#E4DDD0] bg-[#FFFDF9] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C84B17]/30 bg-[#FFF5EE] px-3 py-1 font-mono text-xs font-semibold text-[#C84B17]">
            <ShieldCheck size={14} aria-hidden="true" />
            Interactive Walkthroughs
          </span>
          <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-[#14110F] sm:text-5xl">
            Explore guarded AI workflows
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#4A453E]">
            See how SoterAI inspects prompts, redacts secrets and Indian PII, quarantines poisoned RAG documents, and
            gates risky agent tool calls. These demos illustrate defense-in-depth risk reduction, not guaranteed complete
            detection.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {demos.map((demo) => (
              <Link
                key={demo.href}
                href={demo.href}
                className="group flex flex-col rounded-xl border border-[#E4DDD0] bg-[#F8F5EE] p-6 transition hover:border-[#C84B17]/50 hover:bg-[#FFFDF9] hover:shadow-md"
              >
                <span className="w-fit rounded-full border border-[#E4DDD0] bg-[#FFFDF9] px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#C84B17]">
                  {demo.tag}
                </span>
                <h2 className="mt-3 font-serif text-xl font-semibold text-[#14110F]">{demo.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-[#4A453E]">{demo.copy}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C84B17]">
                  Open demo
                  <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="video" className="scroll-mt-20 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#C84B17]">Live Walkthrough</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#14110F] sm:text-4xl">See SoterAI in action</h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#4A453E]">
              Watch how SoterAI flags prompt injection, redacts Indian identifiers such as Aadhaar-like numbers and PAN,
              and catches leaked secrets. The animation is a scripted illustration; use the playground to test the live engine.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => document.getElementById("demo-animated")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="inline-flex items-center gap-2 rounded-lg bg-[#14110F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2D2926]"
              >
                <Play size={14} aria-hidden="true" />
                Animated walkthrough
              </button>
              <button
                type="button"
                onClick={() => document.getElementById("demo-video")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4CBBF] bg-[#FFFDF9] px-4 py-2.5 text-sm font-semibold text-[#14110F] transition hover:border-[#C84B17]"
              >
                <Film size={14} aria-hidden="true" />
                Recorded walkthrough
              </button>
            </div>
          </div>

          <div id="demo-animated" className="mx-auto mt-10 max-w-5xl scroll-mt-20">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="rounded-md bg-[#FFF5EE] px-2.5 py-1 font-mono text-xs font-bold text-[#C84B17]">01</span>
              <span className="text-sm font-semibold text-[#14110F]">Interactive scripted walkthrough</span>
            </div>
            <DemoVideo />
          </div>

          <div id="demo-video" className="mx-auto mt-16 max-w-4xl scroll-mt-20">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="rounded-md bg-[#FFF5EE] px-2.5 py-1 font-mono text-xs font-bold text-[#C84B17]">02</span>
              <span className="text-sm font-semibold text-[#14110F]">Try the live engine directly</span>
            </div>
            {process.env.NEXT_PUBLIC_DEMO_VIDEO_ID ? (
              <VideoPlayer
                source={
                  process.env.NEXT_PUBLIC_DEMO_VIDEO_SRC
                    ? { type: "local", src: process.env.NEXT_PUBLIC_DEMO_VIDEO_SRC }
                    : { type: "youtube", videoId: process.env.NEXT_PUBLIC_DEMO_VIDEO_ID! }
                }
              />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E4DDD0] bg-[#FFFDF9] px-6 py-14 text-center shadow-sm">
                <div className="mb-4 rounded-full bg-[#FFF5EE] p-4 text-[#C84B17]">
                  <Film className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="font-serif text-2xl font-semibold text-[#14110F]">Prefer hands-on testing?</p>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#4A453E]">
                  Paste a sample prompt injection, API key, or Indian PII payload into the live playground to inspect the
                  verdict, matched rules, and latency yourself.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/playground"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#C84B17] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A73D11]"
                  >
                    {PLAYGROUND_CTA_LABEL}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/extensions/ide"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D4CBBF] bg-[#F8F5EE] px-5 py-2.5 text-sm font-semibold text-[#14110F] transition hover:border-[#C84B17]"
                  >
                    Install IDE Guard v1.3.1
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
