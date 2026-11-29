from app.agents import rules
from app.models.session import Gap, ProcessGraph, ProcessNode, Session


def test_rule_spof_detects_jordan_nodes():
    session = Session(scenario_id="ssi_ahmad_ali")
    session.graph = ProcessGraph(
        nodes=[
            ProcessNode(
                id="step_rag",
                type="step",
                title="RAG",
                owner_role="Ahmad Ali",
            )
        ]
    )
    risks = rules.rule_based_risks(session)
    assert any(r.id == "risk_spof_ahmad" for r in risks)
    assert "step_rag" in risks[0].related_node_ids


def test_mitigation_lowers_spof_when_rag_gap_resolved():
    session = Session(scenario_id="ssi_ahmad_ali")
    session.graph = ProcessGraph(
        nodes=[ProcessNode(id="step_rag", type="step", title="RAG", owner_role="Ahmad Ali")]
    )
    session.gaps = [
        Gap(
            id="gap_rag_backup",
            category="ownership",
            severity="high",
            title="backup",
            description="d",
            status="resolved",
            answer="Sam backs up RAG.",
        )
    ]
    base = rules.rule_based_risks(session)
    mitigated = rules.apply_mitigation_from_gaps(base, session.gaps)
    spof = next(r for r in mitigated if r.id == "risk_spof_ahmad")
    assert spof.severity == "high"
    assert spof.status == "mitigated"