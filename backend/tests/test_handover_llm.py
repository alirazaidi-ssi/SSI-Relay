from unittest.mock import patch

from app.agents.handover_author import run_handover_author
from app.agents.schemas import HandoverAuthorOutput, HandoverSectionOut
from app.models.session import Session


@patch("app.agents.handover_author.complete_json")
def test_handover_builds_pack(mock_complete):
    mock_complete.return_value = HandoverAuthorOutput(
        summary="Pack ready",
        sections=[
            HandoverSectionOut(
                id="sec_overview",
                title="Overview",
                body_md="Jordan owned eval and RAG.",
            )
        ],
        residual_risk_ids=["risk_spof_ahmad"],
    )
    session = Session(scenario_id="ssi_ahmad_ali")
    session = run_handover_author(session, "artifacts")
    assert session.handover is not None
    assert session.handover.summary == "Pack ready"
    assert session.handover.residual_risk_ids == ["risk_spof_ahmad"]