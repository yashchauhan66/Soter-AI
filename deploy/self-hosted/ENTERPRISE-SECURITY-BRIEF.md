# SoterAI Enterprise Security & VPC Procurement Brief

## 1. Zero-Data-Egress Architecture (Self-Hosted VPC Mode)
For regulated or data-sensitive organizations (FinTech, Healthcare, Legal, Enterprise SaaS), SoterAI Guard runs as a **stateless, air-gapped container** inside your own AWS, GCP, Azure, or on-premise Kubernetes cluster:

- **Zero Outbound Network Egress:** Enforced via Kubernetes `NetworkPolicy` (`egress: []` in `deploy/self-hosted/k8s-deployment.yaml`). Prompts, RAG documents, PII, and LLM responses never leave your VPC.
- **No External Database Required:** Policy configuration (`soterai.policy.json`) mounts read-only; container runs as non-root (`USER soter`) with `readOnlyRootFilesystem: true` and `allowPrivilegeEscalation: false`.
- **Drop-In SDK Compatibility:** Switch `@soterai/core`, `soter` (Python), Go SDK, LangChain, LlamaIndex, or Vercel AI SDK with a single environment variable (`SOTER_BASE_URL=http://soterai-guard.internal:8080`).

## 2. Measured Performance & Detection Guarantees
- **Core Engine Latency (200 mixed INPUT + OUTPUT calls):** `avg = 3.93ms`, `p50 = 2.00ms`, `p95 = 10.51ms`.
- **Technical Output False-Positive Rate:** `0 / 50 (0%)` on developer/technical LLM output benchmark (`tests/guard/technical-output-fp.test.ts`).
- **Adversarial Recall:** `20 / 20 (100%)` on secret leaks, real JWT leaks, DB URLs, zero-click markdown/HTML exfiltration beacons, and system-prompt leakage; `>= 95%` data-exfiltration recall across Phase 3 corpus.
- **Native Streaming Protection:** `guardStream()` inspects token streams in sliding windows with an 80-character overlap tail to catch secrets split across chunk boundaries while keeping Time-To-First-Token low.

## 3. Data Privacy & Secret Hygiene
- API keys are compared in constant time (`crypto.timingSafeEqual`) and stored only as peppered SHA-256 hashes in SaaS mode.
- Raw secrets and system prompt leakage are redacted before persistence; public API verdicts never echo original unredacted input.
- Entity-level PII allowlists (`STRICT`, `ECOMMERCE`, `EDTECH`, `B2B`) default to `allowPiiOnOutput: false` to prevent cross-customer data leaks in model outputs.

## 4. Compliance & Audit Posture (Transparent)
- **Available Today:** Self-Hosted / VPC zero-egress deployment (eliminates third-party data processor scope for prompt/RAG payloads), Prometheus `/metrics`, deterministic audit trail.
- **Certification Roadmap:** Formal third-party VAPT, ISO 27001, and SOC 2 Type I/II audits are scheduled as enterprise SaaS demand scales. Organizations requiring immediate data residency should deploy **Self-Hosted VPC Mode**.
