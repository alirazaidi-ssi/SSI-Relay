from datetime import datetime, timezone
from enum import Enum
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, Field


class SessionPhase(str, Enum):
    READY = "ready"
    RUNNING = "running"
    AWAITING_ANSWERS = "awaiting_answers"
    REASSESSING = "reassessing"
    COMPLETE = "complete"


class ProcessNode(BaseModel):
    id: str
    type: Literal["step", "decision", "system", "role"]
    title: str
    description: str = ""
    owner_role: str | None = None
    systems: list[str] = Field(default_factory=list)
    evidence_refs: list[str] = Field(default_factory=list)


class ProcessEdge(BaseModel):
    from_: str = Field(alias="from")
    to: str
    label: str | None = None

    model_config = {"populate_by_name": True}


class ProcessGraph(BaseModel):
    nodes: list[ProcessNode] = Field(default_factory=list)
    edges: list[ProcessEdge] = Field(default_factory=list)


class Gap(BaseModel):
    id: str
    category: Literal["ownership", "procedure", "decision_rule", "system", "client"]
    severity: Literal["low", "medium", "high"]
    title: str
    description: str
    suggested_questions: list[str] = Field(default_factory=list)
    status: Literal["open", "answered", "resolved"] = "open"
    answer: str | None = None
    evidence_refs: list[str] = Field(default_factory=list)


class Risk(BaseModel):
    id: str
    type: Literal[
        "single_person_dependency",
        "unclear_decision",
        "missing_documentation",
        "bus_factor",
    ]
    severity: Literal["low", "medium", "high", "critical"]
    title: str
    description: str
    mitigation_hint: str | None = None
    related_node_ids: list[str] = Field(default_factory=list)
    status: Literal["open", "mitigated", "accepted"] = "open"


class HandoverSection(BaseModel):
    id: str
    title: str
    body_md: str
    related_node_ids: list[str] = Field(default_factory=list)
    related_risk_ids: list[str] = Field(default_factory=list)


class HandoverPack(BaseModel):
    summary: str = ""
    sections: list[HandoverSection] = Field(default_factory=list)
    residual_risk_ids: list[str] = Field(default_factory=list)
    generated_at: datetime | None = None


class AgentRunLog(BaseModel):
    run_id: str
    agent: Literal["cartographer", "gap_hunter", "resilience_auditor", "handover_author"]
    started_at: datetime
    finished_at: datetime | None = None
    model: str | None = None
    summary: str = ""
    delta_summary: str = ""
    error: str | None = None


class Session(BaseModel):
    session_id: str = Field(default_factory=lambda: str(uuid4()))
    scenario_id: str
    template_id: str | None = None
    custom_artifacts: dict[str, str] = Field(default_factory=dict)
    phase: SessionPhase = SessionPhase.READY
    graph: ProcessGraph = Field(default_factory=ProcessGraph)
    gaps: list[Gap] = Field(default_factory=list)
    risks: list[Risk] = Field(default_factory=list)
    handover: HandoverPack | None = None
    run_logs: list[AgentRunLog] = Field(default_factory=list)
    version: int = 1


class ScenarioMeta(BaseModel):
    id: str
    title: str
    description: str
    departing_role: str
    company: str
    artifact_files: list[str]


class EvidenceFileIn(BaseModel):
    name: str
    content: str


class CreateSessionRequest(BaseModel):
    """template_id seeds bundled demo files; custom_artifacts are user-provided (synthetic/redacted only)."""
    template_id: str | None = None
    custom_artifacts: list[EvidenceFileIn] = Field(default_factory=list)
    scenario_id: str | None = None  # legacy: maps to template_id


class PutEvidenceRequest(BaseModel):
    files: list[EvidenceFileIn]


class AnswerItem(BaseModel):
    gap_id: str
    text: str


class SubmitAnswersRequest(BaseModel):
    answers: list[AnswerItem]


def utc_now() -> datetime:
    return datetime.now(timezone.utc)