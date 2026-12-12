/** Streamlined enterprise onboarding tour steps (zero emojis, 6 focused steps). */

export interface TourStep {
  id: string;
  title: string;
  description: string;
  selector?: string;
  group: string;
  href?: string;
  icon: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to SoterAI Command Center",
    description:
      "Take a 60-second walkthrough of your AI security workspace. Configure API keys, inspect live guard verdicts, tune redaction policies, and connect IDE, Edge, or n8n integrations.",
    group: "Getting started",
    icon: "01",
  },
  {
    id: "overview",
    title: "Security posture overview",
    description:
      "Monitor total requests scanned, blocked prompt injections, secret & India PII redactions, and average risk score in one place.",
    selector: '[href="/dashboard"]',
    group: "Operate",
    href: "/dashboard",
    icon: "02",
  },
  {
    id: "api-keys",
    title: "API keys & quickstart",
    description:
      "Create scoped project API keys to connect the REST API, JavaScript/Python SDKs, Next.js middleware, or n8n workflows in under two minutes.",
    selector: '[href="/dashboard/api-keys"]',
    group: "Connect",
    href: "/dashboard/api-keys",
    icon: "03",
  },
  {
    id: "guard-logs",
    title: "Guard logs & redacted evidence",
    description:
      "Inspect every allow, redact, and block verdict with matched detectors, risk scores, and redacted previews—without storing raw secrets.",
    selector: '[href="/dashboard/logs"]',
    group: "Operate",
    href: "/dashboard/logs",
    icon: "04",
  },
  {
    id: "policies",
    title: "Guard policies & thresholds",
    description:
      "Customize block vs. redact behavior for prompt injection, API keys, PAN, Aadhaar, UPI, and risky agent tool calls per project.",
    selector: '[href="/dashboard/policies"]',
    group: "Govern",
    href: "/dashboard/policies",
    icon: "05",
  },
  {
    id: "integrations",
    title: "Integrations & extensions",
    description:
      "Extend protection beyond the API with IDE Guard v1.3.1 (VS Code & Open VSX), Browser Guard for Microsoft Edge, and n8n-nodes-soterai.",
    selector: '[href="/dashboard/integrations"]',
    group: "Connect",
    href: "/dashboard/integrations",
    icon: "06",
  },
];

export const TOUR_GROUPS = Array.from(new Set(TOUR_STEPS.map((s) => s.group)));
