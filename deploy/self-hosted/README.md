# SoterAI Self-Hosted / VPC Guard Engine (Zero-Data-Egress)

Deploy SoterAI Guard inside your own AWS/GCP/Azure VPC or air-gapped Kubernetes cluster so customer prompts, RAG documents, and LLM outputs **never leave your network**.

## Quick Start (Docker Compose)

```bash
export SOTER_API_KEY="ck_live_your_internal_vpc_key"
docker compose -f deploy/self-hosted/docker-compose.vpc.yml up -d
curl http://localhost:8080/health
```

## Zero-Code SDK Switch

Point any existing SoterAI SDK (`@soterai/core`, `soter` Python, or Go SDK) at your internal VPC service:

```bash
SOTER_BASE_URL=http://soterai-guard.internal:8080
SOTER_API_KEY=ck_live_your_internal_vpc_key
```

## Endpoints
- `GET /health` & `GET /ready` — Liveness/readiness probes
- `POST /api/guard/input` — Input & RAG chunk guard (`< 15ms` in-VPC)
- `POST /api/guard/output` — LLM output guard & PII allowlist
- `POST /api/guard/streaming` — Streaming chunk guard
- `GET /metrics` — Prometheus metrics
