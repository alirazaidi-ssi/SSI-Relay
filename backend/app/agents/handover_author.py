import json

from app.agents.schemas import HandoverAuthorOutput
from app.config import get_settings
from app.llm.client import complete_json
from app.models.session import HandoverPack, HandoverSection, Session, utc_now
from app.orchestrator.logging import append_agent_log

SECTION_IDS = [
    "sec_overview",
    "sec_daily_ops",
    "sec_eval_release",
    "sec_rag",
    "sec_incidents",
    "sec_v2_orchestrator",
    "sec_approvals",
    "sec_open_items",
    "sec_residual",
]

SYSTEM = f"""You are the Handover Author for Process Memory.
Write a practical markdown handover pack for an incoming Principal AI Engineer at a fictional company.
Rules:
- Use sections with these ids when relevant: {", ".join(SECTION_IDS)}.
- Reference process graph node ids in related_node_ids where applicable.
- Reference risk ids in related_risk_ids and residual_risk_ids.
- Include gap answers when status is answered or resolved.
- sec_residual must list remaining risks plainly.
- Be concise but actionable; no generic filler.
Return JSON only.
Each section MUST include: id, title, body_md (markdown string).
Root keys: summary, sections, residual_risk_ids."""


def run_handover_author(session: Session, artifact_bundle: str, *, reassess: bool = False) -> Session:
    settings = get_settings()
    model = settings.litellm_model

    ctx = {
        "graph": session.graph.model_dump(by_alias=True),
        "gaps": [g.model_dump() for g in session.gaps],
        "risks": [r.model_dump() for r in session.risks],
        "reassess": reassess,
    }

    user = (
        f"Scenario: {session.scenario_id}\n\n"
        f"STATE:\n{json.dumps(ctx, indent=2)}\n\n"
        f"ARTIFACTS (for tone and facts):\n{artifact_bundle[:12000]}\n"
    )

    try:
        result = complete_json(
            model=model,
            system=SYSTEM,
            user=user,
            output_model=HandoverAuthorOutput,
        )
        session.handover = HandoverPack(
            summary=result.summary,
            sections=[
                HandoverSection.model_validate(s.model_dump()) for s in result.sections
            ],
            residual_risk_ids=result.residual_risk_ids
            or [r.id for r in session.risks if r.status == "open"],
            generated_at=utc_now(),
        )
        append_agent_log(
            session,
            agent="handover_author",
            model=model,
            summary="Updated handover pack after reassessment."
            if reassess
            else "Generated handover pack from graph, gaps, and risks.",
            delta_summary=f"{len(session.handover.sections)} sections",
        )
    except Exception as exc:  # noqa: BLE001
        from app.orchestrator import stub

        append_agent_log(
            session,
            agent="handover_author",
            model=model,
            summary="Handover Author LLM failed; using deterministic fallback pack.",
            delta_summary="",
            error=str(exc),
        )
        return stub.stub_handover_author(session, reassess=reassess)

    return session