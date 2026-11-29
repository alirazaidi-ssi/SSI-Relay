import json

from app.agents.schemas import GapHunterOutput
from app.config import get_settings
from app.llm.client import complete_json
from app.models.session import Gap, Session
from app.orchestrator.logging import append_agent_log


def merge_gaps(existing: list[Gap], incoming: list[Gap]) -> list[Gap]:
    """Preserve user answers on matching ids; prefer incoming for open gaps."""
    preserved = {g.id: g for g in existing if g.status in {"answered", "resolved"} and g.answer}
    merged: list[Gap] = []
    seen: set[str] = set()

    for gap in incoming:
        seen.add(gap.id)
        if gap.id in preserved:
            old = preserved[gap.id]
            gap.answer = old.answer
            gap.status = old.status
        merged.append(gap)

    for gap_id, old in preserved.items():
        if gap_id not in seen:
            merged.append(old)

    return merged


def run_gap_hunter(session: Session, artifact_bundle: str, *, reassess: bool = False) -> Session:
    settings = get_settings()
    model = settings.litellm_model

    graph_json = session.graph.model_dump(by_alias=True)
    gaps_json = [g.model_dump() for g in session.gaps]

    prefix = "Reassess gaps after user answers." if reassess else "Identify knowledge and documentation gaps."

    user = (
        f"{prefix}\n\n"
        f"Scenario: {session.scenario_id}\n\n"
        f"PROCESS GRAPH:\n{json.dumps(graph_json, indent=2)}\n\n"
        f"CURRENT GAPS:\n{json.dumps(gaps_json, indent=2)}\n\n"
        f"ARTIFACTS:\n{artifact_bundle}\n\n"
        "Return 4–7 gaps covering: RAG backup owner, after-hours escalation, Meridian docs, "
        "v2 deploy contradiction, informal prompt approval.\n"
        "Each open gap needs at least one specific suggested_question.\n"
        "If a gap is clearly resolved by a non-empty answer in CURRENT GAPS, you may omit it or mark implied resolution "
        "by not returning it (merge logic keeps answered items)."
    )

    system = """You are the Gap Hunter agent for Process Memory.
Find missing owners, procedures, decision rules, and client-specific documentation.
Use stable gap ids like gap_rag_backup when they match known issues.
Respond only with JSON. Max 6 gaps; descriptions <= 120 chars.
Each gap MUST include: id, category (ownership|procedure|decision_rule|system|client), severity (low|medium|high), title, description, suggested_questions (array).

Example gap:
{"id":"gap_rag_backup","category":"ownership","severity":"high","title":"No RAG backup","description":"...","suggested_questions":["Who is backup?"],"evidence_refs":["artifact_02_partial_runbook.md#rag"]}"""

    try:
        result = complete_json(
            model=model,
            system=system,
            user=user,
            output_model=GapHunterOutput,
        )
        incoming = [Gap.model_validate(g.model_dump()) for g in result.gaps]
        session.gaps = merge_gaps(session.gaps, incoming) if reassess else incoming

        append_agent_log(
            session,
            agent="gap_hunter",
            model=model,
            summary=result.summary,
            delta_summary=f"{len(session.gaps)} gaps",
        )
    except Exception as exc:  # noqa: BLE001
        from app.orchestrator import stub

        append_agent_log(
            session,
            agent="gap_hunter",
            model=model,
            summary="Gap Hunter LLM failed; using deterministic fallback gaps.",
            delta_summary="",
            error=str(exc),
        )
        return stub.stub_gap_hunter(session, reassess=reassess)

    return session