from app.agents.normalize import normalize_cartographer_payload
from app.agents.schemas import CartographerOutput


def test_normalize_llm_style_cartographer_payload():
    raw = {
        "summary": "Graph",
        "nodes": [
            {
                "id": "step_rag_rebuild",
                "type": "process_step",
                "name": "RAG rebuild",
                "description": "Rebuild indexes",
                "owner": "Jordan Lee",
                "artifacts": ["artifact_02_partial_runbook.md#rag"],
            },
            {"id": "gap_x", "type": "risk", "name": "skip me"},
        ],
        "edges": [{"source": "step_rag_rebuild", "target": "step_eval_release", "label": "next"}],
    }
    payload = normalize_cartographer_payload(raw)
    out = CartographerOutput.model_validate(payload)
    assert len(out.nodes) == 1
    assert out.nodes[0].type == "step"
    assert out.nodes[0].title == "RAG rebuild"
    assert out.edges[0].from_node == "step_rag_rebuild"
    assert out.edges[0].to == "step_eval_release"