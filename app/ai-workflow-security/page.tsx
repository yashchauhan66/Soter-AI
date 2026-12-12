import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { FeatureLanding, type FeatureLandingData } from "@/components/marketing/FeatureLanding";
import { LATENCY_SENTENCE } from "@/lib/sa/claims";

export const metadata: Metadata = buildMetadata({
  title: "AI Workflow Security for n8n, Zapier and Make",
  description:
    "Secure AI workflows in n8n, Zapier, Make.com and custom agent pipelines. SoterAI Guard prevents prompt injection, data leakage and tool abuse.",
  path: "/ai-workflow-security",
  keywords: [
    "ai workflow security",
    "ai automation security",
    "n8n ai security",
    "zapier ai security",
    "make.com ai security",
    "ai agent workflow security",
    "secure ai automations",
    "llm workflow security",
  ],
});

const data: FeatureLandingData = {
  path: "/ai-workflow-security",
  eyebrow: "AI Workflow Security",
  h1: "Secure automations and workflows that call an AI model",
  productName: "SoterAI Workflow Security",
  intro:
    "Workflows that call an AI model connect LLMs, tools, and data sources into automated pipelines — creating new attack surfaces. A single compromised step can exfiltrate data, execute unauthorized actions, or cascade failures. SoterAI Guard secures every node in your AI workflow: scanning inputs, authorizing tool calls, monitoring data flow, and providing audit trails for n8n, Zapier, Make.com, and custom agent pipelines.",
  features: [
    {
      title: "Workflow input scanning",
      body: "Scan data entering any workflow step for prompt injection, PII, and malicious content before processing.",
    },
    {
      title: "Tool call authorization",
      body: "Authorize every tool call in your workflow. Block unauthorized API calls, database queries, and file operations.",
    },
    {
      title: "Data flow monitoring",
      body: "Track data as it moves between workflow steps. Detect and block unauthorized data exfiltration.",
    },
    {
      title: "Cascade failure prevention",
      body: "Isolate compromised workflow nodes to prevent attacks from propagating through your pipeline.",
    },
    {
      title: "Workflow audit trail",
      body: "Complete audit log of every workflow execution: inputs, outputs, tool calls, and security decisions.",
    },
  ],
  how: [
    {
      step: "Add SoterAI to your workflow",
      body: "Integrate SoterAI Guard via API or SDK at key decision points in your n8n, Zapier, Make, or custom workflow.",
    },
    {
      step: "Configure per-step policies",
      body: "Set security policies for each workflow node: what data can enter, what tools can be called, what output is allowed.",
    },
    {
      step: "Runtime enforcement",
      body: "Each workflow step is evaluated against policy. Threats are blocked before they propagate to downstream steps.",
    },
    {
      step: "Monitor and audit",
      body: "Review workflow execution logs, identify security events, and tune policies for your automation patterns.",
    },
  ],
  limitations: [
    "Workflow security covers steps routed through SoterAI. Steps operating outside the security boundary are not inspected.",
    "Cascade failure prevention limits propagation but cannot reverse data already exfiltrated before detection.",
    "Per-step policies require initial configuration effort. Pre-built templates are available for common workflow patterns.",
  ],
  faqs: [
    {
      q: "Does SoterAI work with n8n AI nodes?",
      a: "Yes. Install the official n8n-nodes-soterai community node directly from n8n Node Creator for Safe/Flagged branching with either the zero-key local detection engine or SoterAI Cloud API, or call the REST API via HTTP Request nodes.",
    },
    {
      q: "Can it secure Zapier AI actions?",
      a: "Yes. Zapier AI actions can be routed through SoterAI's API for input scanning and output inspection before and after each action.",
    },
    {
      q: "Does it work with Make.com?",
      a: "Yes. Make.com (formerly Integromat) scenarios can integrate SoterAI via webhook or HTTP module for data inspection.",
    },
    {
      q: "Will it slow down my workflows?",
      a: `Each inspection step is one API call, so it adds that call's time. ${LATENCY_SENTENCE} Measure your own workflow before you rely on any figure.`,
    },
  ],
  related: [
    { label: "AI Agent Security", href: "/ai-agent-security" },
    { label: "MCP Security", href: "/mcp-security" },
    { label: "Enterprise AI Security", href: "/enterprise-ai-security" },
    { label: "AI Data Leakage Prevention", href: "/ai-data-leakage-prevention" },
  ],
};

export default function Page() {
  return <FeatureLanding data={data} />;
}
