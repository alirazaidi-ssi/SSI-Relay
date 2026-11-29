import json

from app.agents import rules
from app.agents.schemas import ResilienceAuditorOutput
from app.config import get_settings
from app.llm.client import complete_json
from app.models.session import Risk, Session
from app.orchestrator.logging import append_agent_log


def run_resilience_auditor(session: Session, artifact_bundle: str, *, reassess: bool = False) -> Session:
    settings = get_settings()
    model = settings.litellm_model

    rule_risks = rules.rule_based_risks(session)
    graph_json = session.graph.model_dump(by_alias=True)
    gaps_json = [g.model_dump() for g in session.gaps]

    prefix = "Reassess continuity risks after gap answers." if reassess else "Assess continuity and resilience risks."

    user = (
        f"{prefix}\n\n"
        f"PROCESS GRAPH:\n{json.dumps(graph_json, indent=2)}\n\n"
        f"GAPS:\n{json.dumps(gaps_json, indent=2)}\n\n"
        f"ARTIFACTS:\n{artifact_bundle}\n\n"
        "Return 3–6 risks. Prefer these ids when applicable: risk_spof_ahmad, risk_v2_deploy, risk_meridian.\n"
        "Use related_node_ids from the process graph. Include mitigation_hint when obvious."
    )

    system = """You are the Resilience Auditor for Process Memory.
Identify bus factor, unclear decisions, and missing documentation risks for an AI platform handover.
Ground every risk in the graph, gaps, or artifacts. Return JSON only.
Each risk MUST include: id, type (single_person_dependency|unclear_decision|missing_documentation|bus_factor), severity (low|medium|high|critical), title, description."""

    try:
        result = complete_json(
            model=model,
            system=system,
            user=user,
            output_model=ResilienceAuditorOutput,
        )
        llm_risks = [Risk.model_validate(r.model_dump()) for r in result.risks]
        merged = rules.merge_risks(rule_risks, llm_risks)
        session.risks = rules.apply_mitigation_from_gaps(merged, session.gaps)

        open_residual = [r.id for r in session.risks if r.status == "open"]
        append_agent_log(
            session,
            agent="resilience_auditor",
            model=model,
            summary=result.summary,
            delta_summary=f"{len(session.risks)} risks ({len(open_residual)} open)",
        )
    except Exception as exc:  # noqa: BLE001
        session.risks = rules.apply_mitigation_from_gaps(rule_risks, session.gaps)
        append_agent_log(
            session,
            agent="resilience_auditor",
            model=model,
            summary="Resilience Auditor LLM failed; rule-based risks applied.",
            delta_summary=f"{len(session.risks)} risks",
            error=str(exc),
        )

    return session