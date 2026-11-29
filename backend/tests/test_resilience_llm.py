from unittest.mock import patch

from app.agents.resilience_auditor import run_resilience_auditor
from app.agents.schemas import ResilienceAuditorOutput, RiskOut
from app.models.session import ProcessGraph, ProcessNode, Session


@patch("app.agents.resilience_auditor.complete_json")
def test_resilience_merges_llm_and_rules(mock_complete):
    mock_complete.return_value = ResilienceAuditorOutput(
        summary="Assessed risks",
        risks=[
            RiskOut(
                id="risk_custom",
                type="bus_factor",
                severity="medium",
                title="Custom",
                description="Extra risk",
            )
        ],
    )
    session = Session(scenario_id="ssi_ahmad_ali")
    session.graph = ProcessGraph(
        nodes=[ProcessNode(id="n1", type="step", title="Eval", owner_role="Ahmad Ali")]
    )
    session = run_resilience_auditor(session, "artifacts")
    ids = {r.id for r in session.risks}
    assert "risk_spof_ahmad" in ids
    assert "risk_custom" in ids