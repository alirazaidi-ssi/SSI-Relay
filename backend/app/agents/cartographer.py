from app.agents.schemas import CartographerOutput
from app.config import get_settings
from app.llm.client import complete_json
from app.models.session import ProcessEdge, ProcessGraph, ProcessNode, Session
from app.orchestrator.logging import append_agent_log

SYSTEM = """You are the Cartographer agent for Process Memory.
You reconstruct operational processes from synthetic workplace artifacts about a departing Principal AI Engineer.
Rules:
- Use ONLY information supported by the provided artifacts. Cite evidence_refs as "filename.md" or "filename.md#anchor".
- Prefer stable snake_case ids (e.g. step_rag_rebuild).
- Include at least 8 nodes when the artifacts support it.
- Include steps for: LiteLLM routing, eval harness, RAG rebuild, incidents, v2 orchestrator, prompt approvals, Meridian client specifics.
- Add edges when a clear sequence exists.
- Do not invent customer names beyond those in the artifacts.
- JSON constraints: max 10 nodes, max 5 edges; each description <= 100 chars; summary <= 200 chars.
- Return valid JSON only (no markdown fences).
- Each node MUST include "type" (only: step, decision, system, role) and "title" string.
- Each edge MUST use "from" and "to" (not source/target).

Example shape:
{"summary":"...", "nodes":[{"id":"step_rag_rebuild","type":"step","title":"RAG index rebuild","description":"...","owner_role":"Ahmad Ali","systems":["vector-db"],"evidence_refs":["artifact_02_partial_runbook.md#rag"]}], "edges":[{"from":"step_rag_rebuild","to":"step_eval_release","label":"before eval"}]}"""


def run_cartographer(session: Session, artifact_bundle: str) -> Session:
    settings = get_settings()
    model = settings.litellm_model

    user = (
        f"Scenario: {session.scenario_id}\n\n"
        f"ARTIFACTS:\n{artifact_bundle}\n\n"
        "Build a process graph for handover planning."
    )

    try:
        result = complete_json(
            model=model,
            system=SYSTEM,
            user=user,
            output_model=CartographerOutput,
        )
        session.graph = ProcessGraph(
            nodes=[ProcessNode.model_validate(n.model_dump()) for n in result.nodes],
            edges=[
                ProcessEdge(**{"from": e.from_node, "to": e.to, "label": e.label})
                for e in result.edges
            ],
        )
        append_agent_log(
            session,
            agent="cartographer",
            model=model,
            summary=result.summary,
            delta_summary=f"{len(session.graph.nodes)} nodes, {len(session.graph.edges)} edges",
        )
    except Exception as exc:  # noqa: BLE001
        from app.orchestrator import stub

        append_agent_log(
            session,
            agent="cartographer",
            model=model,
            summary="Cartographer LLM failed; using deterministic fallback graph.",
            delta_summary="",
            error=str(exc),
        )
        return stub.stub_cartographer(session)

    return session