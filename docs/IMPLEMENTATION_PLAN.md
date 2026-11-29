# Process Memory — Implementation Plan

**Product:** Multi-agent institutional knowledge capture for a departing **Principal AI Engineer** (fictional demo).

**Stack:** Next.js (frontend, Vercel) · Python FastAPI (backend API + agents) · LiteLLM (Claude).

**Demo model:** Scripted scenario artifacts + **gap-driven Q&A** (no free-form “describe your company” as primary input).

---

## 1. Goals and non-goals

### Goals

- End-to-end flow: load scenario → agents run on shared state → user answers gap questions → reassess → **handover pack** + **residual risks**.
- **Four distinct agents** with clear handoffs and a persisted artifact graph (not four markdown blobs).
- **Visible orchestration** in the UI (timeline, per-agent deltas, optional architecture in README).
- Comply with Agent-A-Thon rules: public/fictional data only, API key in env, public GitHub + live URLs, Accept Edits in Cursor.

### Non-goals (v1)

- Real employee uploads, HR integrations, or client data.
- Multiple selectable scenarios (one gold scenario; structure allows more later).
- Auth / multi-tenant.
- Autonomous “full auto” agent loops without user visibility.
- RAG over the open web (all context is bundled scenario files).

---

## 2. Demo narrative and acceptance criteria

### Fictional scenario: **NexaLabs — Jordan Lee departure**

| Item | Value |
|------|--------|
| Company | **NexaLabs** — fictional B2B “agent copilots for logistics” |
| Departing expert | **Jordan Lee**, Principal AI Engineer (~8 years) |
| Risk theme | ML/platform knowledge concentrated in one person |

**Jordan’s tacit ownership (in demo artifacts):**

- LiteLLM routing, model tiers, rate-limit incident playbooks  
- Client **eval harness** (datasets, graders, release gates)  
- **RAG index** rebuild and embedding version pinning (two products)  
- **Production agent incidents** (hallucination / tool failures)  
- Shadow **v2 orchestrator** deploy (personal checklist, weak team docs)  
- **Change approval** for prompts/tools on named accounts (ambiguous)

**Planted gaps (must be detectable):**

1. No named backup for RAG index rebuilds  
2. Incident escalation after-hours undefined  
3. Client “Meridian Freight” only referenced in one email  
4. v2 deploy: contradictory email vs. notes  
5. Prompt-change approval: “Jordan usually…” with no formal rule  

### Acceptance scenarios (E2E)

| ID | Flow | Pass condition |
|----|------|----------------|
| AC-1 | New session → load `nexalabs-jordan-lee` → Run pipeline | `ProcessGraph` has ≥8 steps; timeline shows 4 agents |
| AC-2 | Initial run | ≥4 gaps; ≥3 risks including SPOF |
| AC-3 | Answer 2+ gap questions → Reassess | Gap count decreases or severity drops; handover updates |
| AC-4 | Handover pack | Sections with links/IDs to graph nodes; **residual risks** list non-empty |
| AC-5 | Judge path (5 min) | No login; no crash; key never in client bundle or repo |
| AC-6 | LiteLLM budget | Haiku on extract/classify; Sonnet on synthesis / questions |

---

## 3. Demo content pack (repo)

All synthetic. Version as static files consumed by the API.

```
backend/scenarios/nexalabs_jordan_lee/
  manifest.yaml           # title, description, learning objectives for judges
  org_context.md          # team structure, systems list
  artifact_01_slack_thread.md
  artifact_02_partial_runbook.md
  artifact_03_email_meridian.md
  artifact_04_v2_deploy_notes.md
  artifact_05_incident_retro_snippet.md
  golden_expectations.yaml  # optional: min gaps/risks for tests (not shown in UI)
```

**Authoring checklist**

- [ ] Every planted gap is **citable** (snippet ID in artifact) for agent “evidence” fields  
- [ ] Contradiction on v2 deploy is explicit between `artifact_03` and `artifact_04`  
- [ ] No real company names, emails, or API keys  

---

## 4. Shared state and schemas

Single session document (JSON), mutated only through orchestrator + agent steps.

### 4.1 Core types

**ProcessGraph**

```json
{
  "nodes": [
    {
      "id": "step_eval_harness",
      "type": "step|decision|system|role",
      "title": "string",
      "description": "string",
      "owner_role": "string|null",
      "systems": ["string"],
      "evidence_refs": ["artifact_02#section-3"]
    }
  ],
  "edges": [{ "from": "id", "to": "id", "label": "string|null" }]
}
```

**Gap**

```json
{
  "id": "gap_backup_rag",
  "category": "ownership|procedure|decision_rule|system|client",
  "severity": "low|medium|high",
  "title": "string",
  "description": "string",
  "suggested_questions": ["string"],
  "status": "open|answered|resolved",
  "answer": "string|null",
  "evidence_refs": ["string"]
}
```

**Risk**

```json
{
  "id": "risk_spof_jordan",
  "type": "single_person_dependency|unclear_decision|missing_documentation|bus_factor",
  "severity": "low|medium|high|critical",
  "title": "string",
  "description": "string",
  "mitigation_hint": "string|null",
  "related_node_ids": ["string"],
  "status": "open|mitigated|accepted"
}
```

**HandoverPack**

```json
{
  "summary": "string",
  "sections": [
    {
      "id": "sec_daily_ops",
      "title": "string",
      "body_md": "string",
      "related_node_ids": ["string"],
      "related_risk_ids": ["string"]
    }
  ],
  "residual_risks": ["risk_id"],
  "generated_at": "ISO8601"
}
```

**AgentRunLog** (for UI timeline)

```json
{
  "run_id": "uuid",
  "agent": "cartographer|gap_hunter|resilience_auditor|handover_author",
  "started_at": "ISO8601",
  "finished_at": "ISO8601",
  "model": "string",
  "summary": "string",
  "delta_summary": "string",
  "error": "string|null"
}
```

**Session**

```json
{
  "session_id": "uuid",
  "scenario_id": "nexalabs_jordan_lee",
  "phase": "ready|running|awaiting_answers|reassessing|complete",
  "graph": {},
  "gaps": [],
  "risks": [],
  "handover": null,
  "run_logs": [],
  "version": 1
}
```

### 4.2 Validation

- Pydantic models in Python; Zod types in Next.js (generated or hand-maintained from OpenAPI).
- Agents return **structured JSON** only; orchestrator validates and merges (reject repair pass on parse failure).

---

## 5. Agent specifications

All agents: read full `session` subset + scenario artifacts text; write only their permitted fields via orchestrator.

| Agent | Model | Input | Output mutations |
|-------|--------|--------|-------------------|
| **Cartographer** | Haiku → Sonnet if graph sparse | Artifacts + empty/partial graph | `graph.nodes`, `graph.edges` |
| **Gap Hunter** | Sonnet | Graph + artifacts | `gaps[]`, `suggested_questions` |
| **Resilience Auditor** | Sonnet | Graph + gaps | `risks[]` |
| **Handover Author** | Sonnet | Graph + gaps + risks + answers | `handover` |

### 5.1 Cartographer

- **Purpose:** Reconstruct how NexaLabs ships and operates AI systems from fragmented docs.
- **Prompt constraints:** Every node must include `evidence_refs`; no invented client names beyond artifacts.
- **Tools (optional v1.1):** none required; plain LLM + file load is enough for hackathon.

### 5.2 Gap Hunter

- **Purpose:** Compare graph to completeness rubric (ownership, escalation, approvals, client-specific paths).
- **Output:** Ranked gaps; each open gap has 1–2 **specific** questions (not generic HR forms).

### 5.3 Resilience Auditor

- **Purpose:** Bus factor, SPOF, ambiguous decision nodes, contradictory sources.
- **Rules layer (code):** e.g. flag any `step` with `owner_role` matching “Jordan” without `backup_role` in graph metadata → elevate risk (hybrid: rules + LLM).

### 5.4 Handover Author

- **Purpose:** Practitioner handover for incoming lead engineer / platform lead.
- **Sections (fixed outline):** Overview · Daily operations · Eval & release · RAG/index ops · Incidents · v2 orchestrator · Approvals · Open items · Residual risks.

### 5.5 Reassessment policy

After `POST /answers`:

1. Merge answers into matching `gaps` (`status: answered`).  
2. Re-run **Cartographer** only if answers introduce new steps/owners (heuristic: answer length & keywords).  
3. Always re-run **Gap Hunter → Resilience Auditor → Handover Author** (lighter prompt: “previous state + deltas”).  
4. Append new `run_logs`; bump `session.version`.

---

## 6. Orchestration

### 6.1 State machine

```
ready --(POST /run)--> running --success--> awaiting_answers | complete
awaiting_answers --(POST /answers)--> reassessing --success--> awaiting_answers | complete
```

- Initial run: always ends `awaiting_answers` if any `gap.status == open`, else `complete`.  
- Demo default: always leave 2–3 questions for the judge (config flag `DEMO_FORCE_QUESTIONS=true` optional).

### 6.2 Implementation choice

- **v1:** Python `asyncio` sequential runner in `orchestrator/pipeline.py`.  
- **Optional:** LangGraph if graph visual is wanted in README (not required).

### 6.3 Error handling

- Per-agent try/except → log error in `run_logs`; do not corrupt session (transaction: copy-on-write).  
- User-facing: “Agent X failed; retry step” + idempotent `POST /run?from_agent=gap_hunter`.

---

## 7. API design (FastAPI)

Base path: `/api/v1`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness for deploy |
| GET | `/scenarios` | List scenarios (v1: one entry) |
| GET | `/scenarios/{id}` | Metadata + artifact titles (not necessarily full text) |
| POST | `/sessions` | `{ "scenario_id" }` → session |
| GET | `/sessions/{id}` | Full session (or split views below) |
| GET | `/sessions/{id}/timeline` | `run_logs` only |
| POST | `/sessions/{id}/run` | Initial or partial pipeline |
| POST | `/sessions/{id}/answers` | `{ "answers": [{ "gap_id", "text" }] }` → reassess |
| GET | `/sessions/{id}/handover` | Markdown or JSON handover |
| GET | `/sessions/{id}/export` | Combined JSON for debugging |

**Streaming (recommended):** `POST /sessions/{id}/run/stream` as **SSE** events: `agent_start`, `agent_done`, `session_updated`.

**Session storage (v1):** in-memory dict + optional JSON file per session ID (acceptable for demo); document that restart clears sessions OR use sqlite.

**CORS:** allow Vercel frontend origin.

**OpenAPI:** auto-generated; Next.js client from `openapi.json` or hand-rolled fetch.

---

## 8. Frontend (Next.js)

### 8.1 Routes

| Route | Purpose |
|-------|---------|
| `/` | Landing: problem, fictional disclaimer, “Start demo” |
| `/demo` | Main experience (wizard layout) |
| `/demo/handover` | Printable / readable pack (optional split) |

### 8.2 Demo UI sections (single page, scroll or steps)

1. **Scenario card** — NexaLabs / Jordan Lee; “Load scenario”  
2. **Artifacts drawer** — read-only tabs for bundled docs (builds trust)  
3. **Run controls** — “Analyze knowledge risk”  
4. **Orchestration timeline** — 4 agents, status, `delta_summary`  
5. **Process graph** — simple node list or React Flow (v1: collapsible list by type)  
6. **Gaps & questions** — form tied to `gap_id`  
7. **Risk register** — severity badges  
8. **Handover preview** — markdown render + residual risks callout  

### 8.3 State

- React Query or SWR for session polling during runs.  
- SSE hook for streaming updates.  
- No API keys in browser; `NEXT_PUBLIC_API_URL` only.

### 8.4 UX copy (compliance)

- Banner: *“Synthetic demo — do not enter real employer or client data.”*

---

## 9. LiteLLM integration (Python)

```python
# openai-compatible client
base_url = os.environ["LITELLM_BASE_URL"]  # .../litellm/v1
api_key = os.environ["LITELLM_API_KEY"]
```

| Use case | Model env var |
|----------|----------------|
| All agents (key-limited) | `LITELLM_MODEL=claude-sonnet-5-5` |

- Log token usage per `run_id` to stdout (cost debugging).  
- Cap artifact payload size (truncate with “[truncated]” and section headers).  
- Timeouts: 120s per agent call; max 2 retries on 429 with backoff.

---

## 10. Repository layout

```
Agent-a-thon/
  docs/
    IMPLEMENTATION_PLAN.md
    ARCHITECTURE.md          # diagram for judges (create with spine)
  backend/
    app/
      main.py
      config.py
      models/                # pydantic session + agent outputs
      orchestrator/
        pipeline.py
        merge.py
      agents/
        cartographer.py
        gap_hunter.py
        resilience_auditor.py
        handover_author.py
      llm/
        client.py
        prompts/             # .md or .yaml per agent
      scenarios/             # nexalabs_jordan_lee/ ...
      storage/
        sessions.py
    tests/
      fixtures/
      test_scenario_golden.py
      test_agents_structured_output.py
    requirements.txt
    Dockerfile                 # optional
  frontend/
    app/                       # Next.js app router
    components/
    lib/api.ts
    package.json
  .env.example
  .gitignore
  README.md
```

---

## 11. Milestones

### M0 — Foundation (spine)

- [ ] Monorepo init; `.env.example`; gitignore for `.env`  
- [ ] FastAPI health + CORS + scenario loader  
- [ ] Static scenario folder (placeholder artifacts)  
- [ ] Session CRUD in memory  
- [ ] Next.js landing + API health check  

**Exit:** Browser talks to API; scenario list returns NexaLabs.

### M1 — Content pack complete

- [ ] All Jordan Lee artifacts written and reviewed against planted gaps  
- [ ] `golden_expectations.yaml` for tests  

**Exit:** Human can read artifacts and see intentional holes.

### M2 — Schemas + orchestrator (no LLM)

- [ ] Pydantic session models  
- [ ] Pipeline stub: four fake agent steps that mutate canned JSON  
- [ ] SSE events wired  

**Exit:** UI timeline works with mock data.

### M3 — Cartographer + Gap Hunter (LLM)

- [ ] LiteLLM client + structured output parsing  
- [ ] Implement agents 1–2; fixture test on scenario text  

**Exit:** AC-1 partial: real graph + gaps from API.

### M4 — Resilience + Handover (LLM)

- [ ] Agents 3–4; rule-based SPOF helper  
- [ ] Handover markdown sections  

**Exit:** AC-1, AC-2, AC-4 on single run without Q&A.

### M5 — Reassessment loop

- [ ] `POST /answers`; selective re-run policy  
- [ ] UI gap form + “Update analysis”  

**Exit:** AC-3 satisfied.

### M6 — Presentation + graph UI

- [ ] Artifact drawer; risk register; handover styling  
- [ ] README architecture diagram matching agents  

**Exit:** AC-5 judge path.

### M7 — Deploy and hardening

- [ ] Backend deploy (Railway/Render/Fly) + Vercel frontend  
- [ ] Error boundaries; session stability through 30-min idle  
- [ ] Submission: GitHub public, portal URLs, summary text  

**Exit:** All filter checks; resubmission-ready.

---

## 12. Testing strategy

| Layer | What |
|-------|------|
| **Unit** | Merge logic, risk rules, Pydantic validation |
| **Agent contracts** | Mock LLM returns fixed JSON; assert schema |
| **Golden scenario** | One integration test with real LiteLLM (manual/CI flag); assert min gaps/risks vs `golden_expectations.yaml` |
| **E2E** | Playwright optional: load demo → run → answer → see handover heading |

CI: run unit + contract tests on push; golden test optional (`RUN_LLM_INTEGRATION=1`).

---

## 13. Security and hackathon compliance

- LiteLLM key only in backend env and Vercel **server** env if any server actions call API (prefer client → Python only).  
- No PII in scenario files; disclaimer in UI.  
- Cursor **Accept Edits** mode.  
- Public repo; no secrets in history (use secret scan before submit).

---

## 14. Submission checklist (portal)

- [ ] Public GitHub repo URL  
- [ ] Live frontend URL (Vercel)  
- [ ] Live backend URL linked from app  
- [ ] Short summary: problem, four agents, NexaLabs demo, reassess loop  
- [ ] README: architecture diagram + 3-minute demo script for evaluators  
- [ ] App stays up through judging; smoke test daily  

---

## 15. Three-minute evaluator script

1. Open live URL → read disclaimer.  
2. **Start demo** → expand artifacts (show synthetic emails/runbook).  
3. **Run analysis** → watch timeline (4 agents).  
4. Open **gaps** → answer one question about backup owner for RAG.  
5. **Reassess** → show reduced gap/risk and updated handover section.  
6. Open **residual risks** → “what still needs human follow-up after Jordan leaves.”

---

## 16. Future extensions (post–v1)

- Second scenario (e.g. departing **delivery principal** on a fixed client integration).  
- LangGraph viz; export handover PDF; compare handover versions diff.  
- Tool use: internal “policy rubric” tool for Gap Hunter.

---

## 17. Open decisions (defaults)

| Decision | Default |
|----------|---------|
| Session persistence | SQLite if deploy restarts are painful; else in-memory + note in README |
| Graph visualization | List view v1; React Flow v1.1 |
| SSE vs polling | SSE for runs, polling fallback |
| User item #3 | Scripted scenario + gap Q&A only |

---

*Document version: 1.0 — aligned with Agent-A-Thon 2026 kickoff requirements.*