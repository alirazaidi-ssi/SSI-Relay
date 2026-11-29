# Architecture (v0.1)

```mermaid
flowchart LR
  subgraph fe [Next.js]
    UI[Landing + Demo UI]
  end
  subgraph be [FastAPI]
    API[REST API]
    ORCH[Orchestrator]
    A1[Cartographer]
    A2[Gap Hunter]
    A3[Resilience Auditor]
    A4[Handover Author]
    SC[Scenario files]
  end
  UI --> API
  API --> ORCH
  ORCH --> A1 --> A2 --> A3 --> A4
  SC --> A1
  A1 & A2 & A3 & A4 -.->|M3+| LLM[LiteLLM / Claude]
```

**Current (M4):** When `LITELLM_API_KEY` is set and `USE_STUB_AGENTS=false`, all four agents call **Claude Sonnet 5.5** via `backend/app/llm/client.py`. **Resilience Auditor** merges LLM output with rule-based checks in `backend/app/agents/rules.py` (SPOF / gap severity). **Handover Author** emits structured sections + residual risks. Stubs in `backend/app/orchestrator/stub.py` remain for offline demo mode.