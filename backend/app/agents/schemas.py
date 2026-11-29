from typing import Literal

from pydantic import BaseModel, Field


class GraphNodeOut(BaseModel):
    id: str
    type: Literal["step", "decision", "system", "role"]
    title: str
    description: str = ""
    owner_role: str | None = None
    systems: list[str] = Field(default_factory=list)
    evidence_refs: list[str] = Field(default_factory=list)


class GraphEdgeOut(BaseModel):
    from_node: str = Field(alias="from")
    to: str
    label: str | None = None

    model_config = {"populate_by_name": True}


class CartographerOutput(BaseModel):
    summary: str
    nodes: list[GraphNodeOut]
    edges: list[GraphEdgeOut] = Field(default_factory=list)


class GapOut(BaseModel):
    id: str
    category: Literal["ownership", "procedure", "decision_rule", "system", "client"]
    severity: Literal["low", "medium", "high"]
    title: str
    description: str
    suggested_questions: list[str] = Field(default_factory=list, max_length=3)
    evidence_refs: list[str] = Field(default_factory=list)


class GapHunterOutput(BaseModel):
    summary: str
    gaps: list[GapOut]


class RiskOut(BaseModel):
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


class ResilienceAuditorOutput(BaseModel):
    summary: str
    risks: list[RiskOut]


class HandoverSectionOut(BaseModel):
    id: str
    title: str
    body_md: str
    related_node_ids: list[str] = Field(default_factory=list)
    related_risk_ids: list[str] = Field(default_factory=list)


class HandoverAuthorOutput(BaseModel):
    summary: str
    sections: list[HandoverSectionOut]
    residual_risk_ids: list[str] = Field(default_factory=list)