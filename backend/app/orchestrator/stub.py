"""Deterministic stub agents (M0/M2) when LiteLLM is unavailable."""

from app.models.session import (
    Gap,
    HandoverPack,
    HandoverSection,
    ProcessEdge,
    ProcessGraph,
    ProcessNode,
    Risk,
    Session,
    utc_now,
)
from app.orchestrator.logging import append_agent_log


def stub_cartographer(session: Session) -> Session:
    session.graph = ProcessGraph(
        nodes=[
            ProcessNode(
                id="step_litellm_routing",
                type="step",
                title="LiteLLM routing changes",
                description="Adjust model routes and fallbacks in the gateway config.",
                owner_role="Ahmad Ali",
                systems=["LiteLLM", "GitOps"],
                evidence_refs=["artifact_02_partial_runbook.md#routing"],
            ),
            ProcessNode(
                id="step_eval_release",
                type="step",
                title="Client eval harness release gate",
                description="Run golden sets and grader checks before promotion.",
                owner_role="Ahmad Ali",
                systems=["eval-harness", "CI"],
                evidence_refs=["artifact_02_partial_runbook.md#eval"],
            ),
            ProcessNode(
                id="step_rag_rebuild",
                type="step",
                title="RAG index rebuild",
                description="Rebuild product indexes after embedding version bumps.",
                owner_role="Ahmad Ali",
                systems=["vector-db", "embeddings-pipeline"],
                evidence_refs=["artifact_02_partial_runbook.md#rag"],
            ),
            ProcessNode(
                id="decision_prompt_change",
                type="decision",
                title="Approve prompt/tool changes",
                description="Who approves production prompt changes for enterprise accounts.",
                owner_role="Ahmad Ali",
                systems=["change-log"],
                evidence_refs=["artifact_01_slack_thread.md"],
            ),
            ProcessNode(
                id="step_incident_triage",
                type="step",
                title="Agent incident triage",
                description="Investigate hallucination or tool failure in production.",
                owner_role="Ahmad Ali",
                systems=["Datadog", "LiteLLM"],
                evidence_refs=["artifact_05_incident_retro_snippet.md"],
            ),
            ProcessNode(
                id="step_v2_deploy",
                type="step",
                title="v2 orchestrator deploy",
                description="Deploy shadow orchestrator to staging then production.",
                owner_role="Ahmad Ali",
                systems=["k8s", "orchestrator-v2"],
                evidence_refs=[
                    "artifact_03_email_meridian.md",
                    "artifact_04_v2_deploy_notes.md",
                ],
            ),
            ProcessNode(
                id="client_meridian",
                type="system",
                title="Meridian Freight customization",
                description="Client-specific tool allowlist and eval thresholds.",
                owner_role="Ahmad Ali",
                systems=["tenant-config"],
                evidence_refs=["artifact_03_email_meridian.md"],
            ),
            ProcessNode(
                id="role_platform_lead",
                type="role",
                title="Platform team on-call",
                description="Primary engineering contact for agent platform outages.",
                owner_role="Platform rotation (undefined backup)",
                evidence_refs=["artifact_01_slack_thread.md"],
            ),
        ],
        edges=[
            ProcessEdge(**{"from": "step_eval_release", "to": "step_v2_deploy", "label": "after pass"}),
            ProcessEdge(**{"from": "step_rag_rebuild", "to": "step_eval_release", "label": "before eval"}),
            ProcessEdge(**{"from": "step_incident_triage", "to": "decision_prompt_change", "label": "hotfix path"}),
        ],
    )
    append_agent_log(
        session,
        agent="cartographer",
        model="stub",
        summary="Reconstructed process graph from artifacts.",
        delta_summary=f"{len(session.graph.nodes)} nodes",
    )
    return session


def stub_gap_hunter(session: Session, *, reassess: bool = False) -> Session:
    if reassess:
        pass  # gaps already updated by orchestrator merge
    else:
        session.gaps = [
            Gap(
                id="gap_rag_backup",
                category="ownership",
                severity="high",
                title="No backup owner for RAG rebuilds",
                description="Runbook names Ahmad but no deputy or rotation.",
                suggested_questions=[
                    "Who should be the named backup when the index rebuild runs outside business hours?",
                ],
                evidence_refs=["artifact_02_partial_runbook.md#rag"],
            ),
            Gap(
                id="gap_after_hours_escalation",
                category="procedure",
                severity="high",
                title="After-hours incident escalation unclear",
                description="Retro mentions paging Ahmad; no broader ladder documented.",
                suggested_questions=[
                    "Who is paged after Ahmad if a production agent incident happens after 8pm?",
                ],
                evidence_refs=["artifact_05_incident_retro_snippet.md"],
            ),
            Gap(
                id="gap_meridian_docs",
                category="client",
                severity="medium",
                title="Meridian Freight setup only in email",
                description="Client thresholds not in runbook or tenant config doc.",
                suggested_questions=[
                    "Where should Meridian-specific eval thresholds and tool allowlists be documented?",
                ],
                evidence_refs=["artifact_03_email_meridian.md"],
            ),
            Gap(
                id="gap_v2_deploy_conflict",
                category="procedure",
                severity="high",
                title="Conflicting v2 deploy instructions",
                description="Email says staging-only; personal notes mention direct prod for one flag.",
                suggested_questions=[
                    "What is the approved v2 orchestrator deploy path to production?",
                ],
                evidence_refs=[
                    "artifact_03_email_meridian.md",
                    "artifact_04_v2_deploy_notes.md",
                ],
            ),
            Gap(
                id="gap_prompt_approval",
                category="decision_rule",
                severity="medium",
                title="Prompt change approval informal",
                description="Slack says 'Ahmad usually signs off' — no RACI.",
                suggested_questions=[
                    "Which role approves prompt/tool changes when Ahmad is unavailable?",
                ],
                evidence_refs=["artifact_01_slack_thread.md"],
            ),
        ]
    append_agent_log(
        session,
        agent="gap_hunter",
        model="stub",
        summary="Identified documentation and ownership gaps.",
        delta_summary=f"{len(session.gaps)} gaps",
    )
    return session


def stub_resilience_auditor(session: Session, *, reassess: bool = False) -> Session:
    mitigated = any(g.status == "resolved" for g in session.gaps)
    session.risks = [
        Risk(
            id="risk_spof_ahmad",
            type="single_person_dependency",
            severity="critical" if not mitigated else "high",
            title="Bus factor: Ahmad on critical paths",
            description="Multiple steps list Ahmad as sole owner.",
            mitigation_hint="Name deputies per process and update runbook.",
            related_node_ids=["step_rag_rebuild", "step_eval_release", "step_v2_deploy"],
        ),
        Risk(
            id="risk_v2_deploy",
            type="unclear_decision",
            severity="high",
            title="v2 deploy contradiction",
            description="Conflicting deploy instructions increase outage risk.",
            related_node_ids=["step_v2_deploy"],
        ),
        Risk(
            id="risk_meridian",
            type="missing_documentation",
            severity="medium",
            title="Meridian knowledge in one email",
            description="Client-specific config may be lost on departure.",
            related_node_ids=["client_meridian"],
        ),
    ]
    prefix = "Reassessed" if reassess else "Assessed"
    append_agent_log(
        session,
        agent="resilience_auditor",
        model="stub",
        summary=f"{prefix} continuity risks.",
        delta_summary=f"{len(session.risks)} risks",
    )
    return session


def stub_handover_author(session: Session, *, reassess: bool = False) -> Session:
    session.handover = HandoverPack(
        summary=(
            "Handover pack for SSI CoE AI/ML platform — focused on eval harness, "
            "RAG operations, LiteLLM routing, incidents, and v2 orchestrator."
        ),
        sections=[
            HandoverSection(
                id="sec_ops",
                title="Daily operations",
                body_md="Review LiteLLM dashboards, eval harness failures, and open incidents.",
                related_node_ids=["step_litellm_routing", "step_incident_triage"],
            ),
            HandoverSection(
                id="sec_rag",
                title="RAG index operations",
                body_md="Follow runbook for embedding bumps; **confirm backup owner** before Ahmad leaves.",
                related_node_ids=["step_rag_rebuild"],
                related_risk_ids=["risk_spof_ahmad"],
            ),
            HandoverSection(
                id="sec_residual",
                title="Residual risks",
                body_md="Unresolved gaps remain in escalation, Meridian docs, and v2 deploy policy.",
                related_risk_ids=["risk_v2_deploy", "risk_meridian", "risk_spof_ahmad"],
            ),
        ],
        residual_risk_ids=["risk_spof_ahmad", "risk_v2_deploy", "risk_meridian"],
        generated_at=utc_now(),
    )
    append_agent_log(
        session,
        agent="handover_author",
        model="stub",
        summary="Generated handover pack (stub)." if not reassess else "Updated handover after answers.",
        delta_summary=f"{len(session.handover.sections)} sections",
    )
    return session