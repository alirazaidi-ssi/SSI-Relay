from app.agents.normalize import (
    normalize_gap_hunter_payload,
    normalize_handover_payload,
    normalize_resilience_payload,
)
from app.agents.schemas import GapHunterOutput, HandoverAuthorOutput, ResilienceAuditorOutput


def test_gap_hunter_normalizes_missing_and_alias_categories():
    raw = {
        "summary": "Gaps",
        "gaps": [
            {
                "id": "gap_rag_backup",
                "severity": "high",
                "title": "No backup",
                "description": "Jordan only",
            },
            {
                "id": "gap_meridian_tenant",
                "type": "client_specific",
                "name": "Meridian config",
                "description": "Email only",
                "questions": ["Where to document?"],
            },
            {
                "id": "gap_escalation",
                "category": "missing_procedure",
                "title": "After hours",
                "description": "TBD",
            },
        ],
    }
    out = GapHunterOutput.model_validate(normalize_gap_hunter_payload(raw))
    assert len(out.gaps) == 3
    assert out.gaps[0].category == "ownership"
    assert out.gaps[1].category == "client"
    assert out.gaps[2].category == "procedure"
    assert out.gaps[1].suggested_questions


def test_resilience_normalizes_risk_types():
    raw = {
        "summary": "Risks",
        "risks": [
            {
                "id": "risk_spof_jordan",
                "type": "missing_owner",
                "title": "Bus factor",
                "description": "Jordan on all paths",
            },
            {
                "id": "risk_v2_deploy",
                "risk_type": "contradiction",
                "title": "v2 deploy",
                "description": "Conflict in docs",
            },
        ],
    }
    out = ResilienceAuditorOutput.model_validate(normalize_resilience_payload(raw))
    assert out.risks[0].type == "single_person_dependency"
    assert out.risks[1].type == "unclear_decision"


def test_handover_normalizes_section_fields():
    raw = {
        "summary": "Pack",
        "handover_sections": [
            {"section_id": "sec_rag", "name": "RAG", "content": "Do rebuilds."},
        ],
        "residual_risks": ["risk_spof_jordan"],
    }
    out = HandoverAuthorOutput.model_validate(normalize_handover_payload(raw))
    assert out.sections[0].id == "sec_rag"
    assert out.sections[0].body_md == "Do rebuilds."
    assert out.residual_risk_ids == ["risk_spof_jordan"]