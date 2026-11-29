from unittest.mock import patch

from app.agents.cartographer import run_cartographer
from app.agents.schemas import CartographerOutput, GraphNodeOut
from app.models.session import Session


@patch("app.agents.cartographer.complete_json")
def test_run_cartographer_sets_graph(mock_complete):
    mock_complete.return_value = CartographerOutput(
        summary="Built graph",
        nodes=[
            GraphNodeOut(
                id="step_rag_rebuild",
                type="step",
                title="RAG rebuild",
                description="Rebuild indexes",
                owner_role="Ahmad Ali",
                evidence_refs=["artifact_02_partial_runbook.md#rag"],
            )
        ],
        edges=[],
    )
    session = Session(scenario_id="ssi_ahmad_ali")
    session = run_cartographer(session, "fake artifacts")
    assert len(session.graph.nodes) == 1
    assert session.run_logs[-1].agent == "cartographer"
    assert session.run_logs[-1].error is None