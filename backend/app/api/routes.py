from fastapi import APIRouter, HTTPException

from app.config import get_settings
from app.models.session import (
    CreateSessionRequest,
    Session,
    SessionPhase,
    SubmitAnswersRequest,
)
from app.orchestrator.pipeline import apply_answers_and_reassess, run_initial_pipeline
from app.scenarios.bundle import load_artifact_bundle_for_session, sanitize_filename, session_artifact_map
from app.scenarios.loader import get_scenario, list_scenarios, load_scenario_artifacts
from app.storage.sessions import create_session, delete_session, get_session, save_session

router = APIRouter(prefix="/api/v1")

MAX_FILES = 20
MAX_FILE_BYTES = 100_000
MAX_TOTAL_BYTES = 400_000


@router.get("/health")
def health() -> dict[str, str | bool]:
    settings = get_settings()
    return {
        "status": "ok",
        "llm_enabled": settings.llm_enabled,
        "agents_mode": "llm" if settings.llm_enabled else "stub",
        "litellm_model": settings.litellm_model,
    }


@router.get("/scenarios")
def scenarios():
    return list_scenarios()


@router.get("/scenarios/{scenario_id}")
def scenario_detail(scenario_id: str):
    meta = get_scenario(scenario_id)
    if meta is None:
        raise HTTPException(status_code=404, detail="Scenario not found")
    artifacts = load_scenario_artifacts(scenario_id)
    return {
        "meta": meta,
        "artifacts": [{"name": k, "preview": v[:500] + ("…" if len(v) > 500 else "")} for k, v in artifacts.items()],
    }


@router.get("/scenarios/{scenario_id}/artifacts/{filename}")
def scenario_artifact(scenario_id: str, filename: str):
    artifacts = load_scenario_artifacts(scenario_id)
    if filename not in artifacts:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return {"name": filename, "content": artifacts[filename]}


def _ingest_files(session: Session, files: list) -> Session:
    total = sum(len(session.custom_artifacts.get(k, "").encode()) for k in session.custom_artifacts)
    for f in files:
        name = sanitize_filename(f.name)
        content = f.content
        size = len(content.encode("utf-8"))
        if size > MAX_FILE_BYTES:
            raise HTTPException(status_code=400, detail=f"File too large: {name}")
        total += size
        if total > MAX_TOTAL_BYTES:
            raise HTTPException(status_code=400, detail="Total evidence size limit exceeded")
        session.custom_artifacts[name] = content
    if len(session.custom_artifacts) > MAX_FILES:
        raise HTTPException(status_code=400, detail=f"Maximum {MAX_FILES} files")
    return session


@router.post("/sessions", response_model=Session)
def new_session(body: CreateSessionRequest) -> Session:
    template_id = body.template_id or body.scenario_id
    if template_id and get_scenario(template_id) is None:
        raise HTTPException(status_code=404, detail="Template not found")

    scenario_id = template_id if template_id else "custom"
    session = Session(
        scenario_id=scenario_id,
        template_id=template_id,
        phase=SessionPhase.READY,
    )
    if body.custom_artifacts:
        _ingest_files(session, body.custom_artifacts)
    return create_session(session)


@router.get("/sessions/{session_id}", response_model=Session)
def read_session(session_id: str) -> Session:
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.delete("/sessions/{session_id}")
def remove_session(session_id: str) -> dict[str, bool]:
    if not delete_session(session_id):
        raise HTTPException(status_code=404, detail="Session not found")
    return {"ok": True}


@router.get("/sessions/{session_id}/evidence")
def list_session_evidence(session_id: str):
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    artifacts = session_artifact_map(session)
    return {
        "template_id": session.template_id,
        "files": [
            {
                "name": name,
                "source": "upload" if name in session.custom_artifacts else "template",
                "preview": content[:400] + ("…" if len(content) > 400 else ""),
                "size": len(content.encode("utf-8")),
            }
            for name, content in sorted(artifacts.items())
        ],
    }


@router.get("/sessions/{session_id}/evidence/{filename}")
def read_session_evidence(session_id: str, filename: str):
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    artifacts = session_artifact_map(session)
    if filename not in artifacts:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return {"name": filename, "content": artifacts[filename]}


@router.put("/sessions/{session_id}/evidence", response_model=Session)
def replace_session_evidence(session_id: str, body: dict) -> Session:
    from app.models.session import PutEvidenceRequest

    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    req = PutEvidenceRequest.model_validate(body)
    session.custom_artifacts = {}
    session = _ingest_files(session, req.files)
    return save_session(session)


@router.post("/sessions/{session_id}/evidence", response_model=Session)
def add_session_evidence(session_id: str, body: dict) -> Session:
    from app.models.session import PutEvidenceRequest

    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    req = PutEvidenceRequest.model_validate(body)
    session = _ingest_files(session, req.files)
    return save_session(session)


@router.get("/sessions/{session_id}/timeline")
def session_timeline(session_id: str):
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return session.run_logs


@router.post("/sessions/{session_id}/run", response_model=Session)
def run_pipeline(session_id: str) -> Session:
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.phase == SessionPhase.RUNNING:
        raise HTTPException(status_code=409, detail="Pipeline already running")
    try:
        load_artifact_bundle_for_session(session)  # validate evidence exists
        updated = run_initial_pipeline(session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return save_session(updated)


@router.post("/sessions/{session_id}/answers", response_model=Session)
def submit_answers(session_id: str, body: SubmitAnswersRequest) -> Session:
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    answers = {a.gap_id: a.text for a in body.answers}
    try:
        updated = apply_answers_and_reassess(session, answers)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return save_session(updated)