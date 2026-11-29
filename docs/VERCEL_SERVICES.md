# Deploy on Vercel (multi-service)

This repo uses a **root** `vercel.json` with two services:

| Service   | Directory  | Public? |
|-----------|------------|---------|
| `backend` | `backend/` | Yes, under `/api/*` |
| `frontend`| `frontend/`| Yes, everything else |

## Vercel project settings

1. Import **github.com/alirazaidi-ssi/ssi-relay**.
2. **Root Directory:** repository root (where `vercel.json` lives), **not** `frontend/`.
3. **CLI:** Vercel CLI **≥ 48.1.8** for Services and `vercel dev`.

## Environment variables (Vercel dashboard)

Set on the **project** (backend service reads these at runtime):

| Variable | Service | Required |
|----------|---------|----------|
| `LITELLM_API_KEY` | backend | For real agents |
| `LITELLM_BASE_URL` | backend | Org LiteLLM gateway |
| `LITELLM_MODEL` | backend | e.g. `claude-sonnet-5-5` |
| `USE_STUB_AGENTS` | backend | `true` to skip LLM |
| `CORS_ORIGINS` | backend | Optional; same-origin deploy rarely needs custom origins |

Do **not** set `BACKEND_URL` — injected via binding on `frontend`.

Do **not** set `NEXT_PUBLIC_API_URL` on Vercel unless you intentionally bypass the `/api` rewrite.

For **local split-stack** dev (`npm run dev` + uvicorn), use `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Local multi-service dev

From repo root:

```powershell
vercel dev
```

Bindings inject `BACKEND_URL` for server-side code; browser calls same-origin `/api`.

## Backend 500: `No module named fastapi`

Vercel installs Python deps from **`backend/requirements.txt`** and/or **`[project].dependencies` in `backend/pyproject.toml`**. If `pyproject.toml` had no `dependencies`, the bundle could deploy without FastAPI.

The `backend` service sets:

```json
"installCommand": "pip install -r requirements.txt"
```

After changing deps, redeploy from repo root. Check build logs for the **backend** service and confirm `Installing fastapi`.

Local tests: `pip install -r requirements-dev.txt`

## Limits

- API sessions are **in-memory** — redeploys clear server state.
- Agent runs may take several minutes; backend `maxDuration` is **300s** in `vercel.json`.