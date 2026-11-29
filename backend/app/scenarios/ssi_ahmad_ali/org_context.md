# SSI — CoE AI/ML Platform (synthetic)

**SSI Center of Excellence for AI/ML** supports internal agentic platforms and client delivery. This document is **fictional demo data** for SSI Relay.

## CoE AI/ML team

| Name | Role | Notes |
|------|------|--------|
| Ahmad Ali | Principal Engineer, CoE AI/ML | 8 years; leaving in 3 weeks |
| Priya Nair | Engineering Manager | Owns roadmap, not day-to-day runbooks |
| Sam Ortiz | Senior ML Engineer | Feature work; light on-call |
| Alex Kim | DevOps | k8s, CI, not prompt logic |

## Core systems

- **LiteLLM gateway** — model routing for agent workloads  
- **eval-harness** — nightly + pre-release golden sets  
- **vector-db** + **embeddings-pipeline** — RAG for internal copilots  
- **orchestrator-v2** — shadow multi-agent runtime (limited production traffic)  
- **tenant-config** — per-engagement tool allowlists (incomplete for some accounts)

## Known pain

Leadership has asked for a **formal handoff** before Ahmad’s last day; Confluence pages are stale and contradict Slack.