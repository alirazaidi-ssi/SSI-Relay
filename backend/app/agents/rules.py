"""Deterministic continuity checks (hybrid with LLM resilience agent)."""

from app.models.session import Gap, ProcessGraph, Risk, Session


def departing_expert_node_ids(graph: ProcessGraph) -> list[str]:
    ids: list[str] = []
    for node in graph.nodes:
        owner = (node.owner_role or "").lower()
        if any(name in owner for name in ("ahmad", "jordan", "hamza")) and "backup" not in owner and "undefined" not in owner:
            ids.append(node.id)
    return ids


def _spof_risk_id(session: Session) -> tuple[str, str]:
    """Stable SPOF risk id and title label for rule-based continuity checks."""
    sid = (session.scenario_id or "").lower()
    if "hamza" in sid:
        return "risk_spof_hamza", "Hamza Shafique"
    return "risk_spof_ahmad", "Ahmad Ali"


def rule_based_risks(session: Session) -> list[Risk]:
    graph = session.graph
    gaps = session.gaps
    jordan_nodes = departing_expert_node_ids(graph)
    mitigated = any(g.status == "resolved" for g in gaps)
    open_high = [g for g in gaps if g.status == "open" and g.severity == "high"]
    spof_id, expert_name = _spof_risk_id(session)

    risks: list[Risk] = []

    if jordan_nodes:
        risks.append(
            Risk(
                id=spof_id,
                type="single_person_dependency",
                severity="critical" if not mitigated else "high",
                title=f"Bus factor: {expert_name} on critical paths",
                description=(
                    f"Process graph lists {expert_name} as owner on {len(jordan_nodes)} node(s) "
                    "without a documented deputy."
                ),
                mitigation_hint="Assign named backups per step and update the runbook.",
                related_node_ids=jordan_nodes[:12],
            )
        )

    gap_v2 = next((g for g in gaps if "v2" in g.id or "deploy" in g.title.lower()), None)
    if gap_v2 and gap_v2.status != "resolved":
        risks.append(
            Risk(
                id="risk_v2_deploy",
                type="unclear_decision",
                severity="high",
                title="v2 orchestrator deploy policy unclear",
                description=gap_v2.description,
                related_node_ids=_nodes_matching(graph, "v2", "orchestrator"),
            )
        )

    gap_meridian = next((g for g in gaps if "meridian" in g.id.lower()), None)
    if gap_meridian and gap_meridian.status != "resolved":
        risks.append(
            Risk(
                id="risk_meridian",
                type="missing_documentation",
                severity="medium",
                title="Meridian-specific knowledge under-documented",
                description=gap_meridian.description,
                related_node_ids=_nodes_matching(graph, "meridian"),
            )
        )

    if len(open_high) >= 3:
        risks.append(
            Risk(
                id="risk_accumulated_gaps",
                type="bus_factor",
                severity="high",
                title="Multiple high-severity knowledge gaps remain open",
                description=f"{len(open_high)} high-severity gaps are still open before handover.",
                mitigation_hint="Close or accept each gap with a named owner and ETA.",
            )
        )

    return risks


def merge_risks(rule_risks: list[Risk], llm_risks: list[Risk]) -> list[Risk]:
    """Rule-based ids win on collision; append novel LLM risks."""
    by_id = {r.id: r for r in rule_risks}
    for risk in llm_risks:
        if risk.id in by_id:
            existing = by_id[risk.id]
            if not existing.mitigation_hint and risk.mitigation_hint:
                existing.mitigation_hint = risk.mitigation_hint
            if risk.description and len(risk.description) > len(existing.description):
                existing.description = risk.description
            if risk.related_node_ids:
                merged_nodes = list(dict.fromkeys(existing.related_node_ids + risk.related_node_ids))
                existing.related_node_ids = merged_nodes
        else:
            by_id[risk.id] = risk
    return list(by_id.values())


def apply_mitigation_from_gaps(risks: list[Risk], gaps: list[Gap]) -> list[Risk]:
    """Lower SPOF severity when ownership gaps are resolved."""
    resolved_ids = {g.id for g in gaps if g.status == "resolved"}
    for risk in risks:
        if risk.id in ("risk_spof_ahmad", "risk_spof_jordan", "risk_spof_hamza") and (
            "gap_rag_backup" in resolved_ids or "gap_etl_oncall_backup" in resolved_ids
        ):
            risk.severity = "high" if risk.severity == "critical" else risk.severity
            risk.status = "mitigated"
        if risk.id == "risk_v2_deploy" and "gap_v2_deploy_conflict" in resolved_ids:
            risk.status = "mitigated"
            risk.severity = "medium"
    return risks


def _nodes_matching(graph: ProcessGraph, *keywords: str) -> list[str]:
    out: list[str] = []
    for node in graph.nodes:
        blob = f"{node.id} {node.title} {node.description}".lower()
        if any(k in blob for k in keywords):
            out.append(node.id)
    return out