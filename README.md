# SSI Relay

Multi-agent **employee exit handoff** for SSI CoE AI/ML (Agent-A-Thon 2026).

**Sample scenario:** Fictional **Ahmad Ali**, Principal Engineer CoE AI/ML, departing SSI. Four agents rebuild process knowledge from evidence, surface gaps, assess resilience, and draft a handover pack.

> **Synthetic data only** — do not upload real employee or client information on the public demo.

## Repo layout

- `backend/` — FastAPI, scenarios, orchestrator, LiteLLM agents
- `frontend/` — Next.js app (`/app` workspace), SSI branding in `public/`
- `docs/IMPLEMENTATION_PLAN.md` — build plan

## Local development

### Backend

```powershell
cd backend
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```

### Frontend

```powershell
cd frontend
npm run dev
```

Open http://localhost:3000 → **Workspace** or **Start a handoff**.

Sample template ids: `ssi_ahmad_ali`, `ssi_hamza_shafique`.

## Vercel (multi-service)

Deploy from the **repository root** (not `frontend/` alone). See [docs/VERCEL_SERVICES.md](docs/VERCEL_SERVICES.md).