"""Coerce common LLM schema drift into strict agent output models."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any, TypeVar

from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)

NODE_TYPES = frozenset({"step", "decision", "system", "role"})
GAP_CATEGORIES = frozenset({"ownership", "procedure", "decision_rule", "system", "client"})
RISK_TYPES = frozenset({
    "single_person_dependency",
    "unclear_decision",
    "missing_documentation",
    "bus_factor",
})
SEVERITIES_GAP = frozenset({"low", "medium", "high"})
SEVERITIES_RISK = frozenset({"low", "medium", "high", "critical"})

NODE_TYPE_ALIASES: dict[str, str] = {
    "process_step": "step",
    "process": "step",
    "procedure": "step",
    "task": "step",
    "workflow": "step",
    "incident": "step",
    "action": "step",
    "approval": "decision",
    "gate": "decision",
    "decision_point": "decision",
    "client_specific": "system",
    "client": "system",
    "tenant": "system",
    "product": "system",
    "service": "system",
    "person": "role",
    "owner": "role",
    "team": "role",
}

GAP_CATEGORY_ALIASES: dict[str, str] = {
    "missing_owner": "ownership",
    "owner": "ownership",
    "ownership": "ownership",
    "bus_factor": "ownership",
    "key_person": "ownership",
    "missing_procedure": "procedure",
    "procedure": "procedure",
    "process": "procedure",
    "escalation": "procedure",
    "documentation": "procedure",
    "runbook": "procedure",
    "deploy": "procedure",
    "client_specific": "client",
    "client": "client",
    "customer": "client",
    "tenant": "client",
    "decision_rule": "decision_rule",
    "decision": "decision_rule",
    "approval": "decision_rule",
    "governance": "decision_rule",
    "policy": "decision_rule",
    "technical": "system",
    "system": "system",
    "config": "system",
    "eval": "system",
}

RISK_TYPE_ALIASES: dict[str, str] = {
    "spof": "single_person_dependency",
    "single_point_of_failure": "single_person_dependency",
    "single_person_dependency": "single_person_dependency",
    "key_person": "single_person_dependency",
    "bus_factor": "bus_factor",
    "unclear_decision": "unclear_decision",
    "ambiguous": "unclear_decision",
    "contradiction": "unclear_decision",
    "missing_documentation": "missing_documentation",
    "documentation": "missing_documentation",
    "knowledge_loss": "missing_documentation",
}

SKIP_NODE_TYPES = frozenset({"risk", "gap", "issue"})


def get_normalizer(output_model: type[BaseModel]) -> Callable[[dict[str, Any]], dict[str, Any]] | None:
    name = output_model.__name__
    return {
        "CartographerOutput": normalize_cartographer_payload,
        "GapHunterOutput": normalize_gap_hunter_payload,
        "ResilienceAuditorOutput": normalize_resilience_payload,
        "HandoverAuthorOutput": normalize_handover_payload,
    }.get(name)


# --- Cartographer ---


def normalize_cartographer_payload(payload: dict[str, Any]) -> dict[str, Any]:
    nodes_in = payload.get("nodes") or []
    edges_in = payload.get("edges") or []

    nodes: list[dict[str, Any]] = []
    for raw in nodes_in:
        if isinstance(raw, dict) and (n := _normalize_node(raw)):
            nodes.append(n)

    edges: list[dict[str, Any]] = []
    for raw in edges_in:
        if isinstance(raw, dict) and (e := _normalize_edge(raw)):
            edges.append(e)

    summary = payload.get("summary") or payload.get("overview") or "Process graph built from artifacts."
    return {"summary": _clip(summary, 500), "nodes": nodes, "edges": edges}


# --- Gap Hunter ---


def normalize_gap_hunter_payload(payload: dict[str, Any]) -> dict[str, Any]:
    gaps_in = payload.get("gaps") or payload.get("issues") or []
    gaps: list[dict[str, Any]] = []
    for raw in gaps_in:
        if isinstance(raw, dict) and (g := _normalize_gap(raw)):
            gaps.append(g)

    summary = payload.get("summary") or payload.get("overview") or "Identified knowledge gaps."
    return {"summary": _clip(summary, 500), "gaps": gaps[:8]}


# --- Resilience ---


def normalize_resilience_payload(payload: dict[str, Any]) -> dict[str, Any]:
    risks_in = payload.get("risks") or payload.get("issues") or []
    risks: list[dict[str, Any]] = []
    for raw in risks_in:
        if isinstance(raw, dict) and (r := _normalize_risk(raw)):
            risks.append(r)

    summary = payload.get("summary") or payload.get("overview") or "Assessed continuity risks."
    return {"summary": _clip(summary, 500), "risks": risks[:10]}


# --- Handover ---


def normalize_handover_payload(payload: dict[str, Any]) -> dict[str, Any]:
    sections_in = payload.get("sections") or payload.get("handover_sections") or []
    sections: list[dict[str, Any]] = []
    for raw in sections_in:
        if isinstance(raw, dict) and (s := _normalize_handover_section(raw)):
            sections.append(s)

    residual = payload.get("residual_risk_ids") or payload.get("residual_risks") or []
    if isinstance(residual, str):
        residual = [residual]

    summary = payload.get("summary") or payload.get("overview") or "Handover pack for platform operations."
    return {
        "summary": _clip(summary, 800),
        "sections": sections[:12],
        "residual_risk_ids": [str(x) for x in residual][:20],
    }


# --- Field normalizers ---


def _normalize_node(raw: dict[str, Any]) -> dict[str, Any] | None:
    node_id = raw.get("id") or raw.get("node_id")
    if not node_id:
        return None

    raw_type = str(raw.get("type", "step")).lower().replace(" ", "_")
    if raw_type in SKIP_NODE_TYPES:
        return None

    node_type = NODE_TYPE_ALIASES.get(raw_type, raw_type if raw_type in NODE_TYPES else "step")

    title = (
        raw.get("title")
        or raw.get("name")
        or raw.get("label")
        or raw.get("heading")
        or _title_from_id(str(node_id))
    )

    description = raw.get("description") or raw.get("summary") or raw.get("body") or raw.get("detail") or ""

    owner_role = raw.get("owner_role") or raw.get("owner") or raw.get("assignee") or raw.get("responsible")

    return {
        "id": str(node_id),
        "type": node_type,
        "title": _clip(title, 120),
        "description": _clip(description, 200),
        "owner_role": _clip(owner_role, 80) if owner_role else None,
        "systems": _as_str_list(raw.get("systems") or raw.get("tools"), max_items=8),
        "evidence_refs": _as_str_list(
            raw.get("evidence_refs") or raw.get("evidence") or raw.get("sources") or raw.get("artifacts"),
            max_items=6,
        ),
    }


def _normalize_edge(raw: dict[str, Any]) -> dict[str, Any] | None:
    from_id = raw.get("from") or raw.get("from_node") or raw.get("source")
    to_id = raw.get("to") or raw.get("target") or raw.get("dest")
    if not from_id or not to_id:
        return None
    label = raw.get("label") or raw.get("name")
    return {"from": str(from_id), "to": str(to_id), "label": _clip(label, 80) if label else None}


def _normalize_gap(raw: dict[str, Any]) -> dict[str, Any] | None:
    gap_id = raw.get("id") or raw.get("gap_id")
    if not gap_id:
        return None

    title = raw.get("title") or raw.get("name") or raw.get("label") or _title_from_id(str(gap_id))
    description = raw.get("description") or raw.get("detail") or raw.get("summary") or title

    category_raw = (
        raw.get("category")
        or raw.get("type")
        or raw.get("gap_type")
        or raw.get("gap_category")
        or raw.get("classification")
    )
    category = _normalize_gap_category(category_raw, str(gap_id), str(title), str(description))

    severity = _normalize_gap_severity(raw.get("severity") or raw.get("priority") or raw.get("impact"))

    questions = (
        raw.get("suggested_questions")
        or raw.get("questions")
        or raw.get("question")
        or raw.get("follow_up_questions")
    )
    question_list = _as_str_list(questions, max_items=3)
    if not question_list:
        question_list = [f"What is the authoritative answer for: {title}?"]

    evidence_refs = _as_str_list(
        raw.get("evidence_refs") or raw.get("evidence") or raw.get("sources") or raw.get("artifacts"),
        max_items=6,
    )

    return {
        "id": str(gap_id),
        "category": category,
        "severity": severity,
        "title": _clip(title, 120),
        "description": _clip(description, 280),
        "suggested_questions": question_list,
        "evidence_refs": evidence_refs,
    }


def _normalize_gap_category(
    category_raw: Any,
    gap_id: str,
    title: str,
    description: str,
) -> str:
    if category_raw is not None:
        key = str(category_raw).lower().replace(" ", "_")
        if key in GAP_CATEGORY_ALIASES:
            return GAP_CATEGORY_ALIASES[key]
        if key in GAP_CATEGORIES:
            return key

    return _infer_gap_category(gap_id, title, description)


def _infer_gap_category(gap_id: str, title: str, description: str) -> str:
    blob = f"{gap_id} {title} {description}".lower()
    if "meridian" in blob or "client" in blob or "tenant" in blob:
        return "client"
    if "prompt" in blob or "approv" in blob or "tool change" in blob or "raci" in blob:
        return "decision_rule"
    if "owner" in blob or "backup" in blob or "bus" in blob or "deput" in blob:
        return "ownership"
    if "eval" in blob and "threshold" in blob:
        return "system"
    if "rag" in blob:
        return "ownership"
    return "procedure"


def _normalize_gap_severity(value: Any) -> str:
    if value is None:
        return "medium"
    key = str(value).lower()
    aliases = {
        "critical": "high",
        "urgent": "high",
        "major": "high",
        "minor": "low",
        "info": "low",
        "moderate": "medium",
    }
    key = aliases.get(key, key)
    return key if key in SEVERITIES_GAP else "medium"


def _normalize_risk(raw: dict[str, Any]) -> dict[str, Any] | None:
    risk_id = raw.get("id") or raw.get("risk_id")
    if not risk_id:
        return None

    title = raw.get("title") or raw.get("name") or _title_from_id(str(risk_id))
    description = raw.get("description") or raw.get("detail") or raw.get("summary") or title

    risk_type_raw = raw.get("type") or raw.get("risk_type") or raw.get("category")
    risk_type = _normalize_risk_type(risk_type_raw, str(risk_id), str(title), str(description))

    severity = _normalize_risk_severity(raw.get("severity") or raw.get("priority") or raw.get("impact"))

    status = str(raw.get("status", "open")).lower()
    if status not in {"open", "mitigated", "accepted"}:
        status = "open"

    related = _as_str_list(
        raw.get("related_node_ids") or raw.get("related_nodes") or raw.get("nodes"),
        max_items=12,
    )

    mitigation = raw.get("mitigation_hint") or raw.get("mitigation") or raw.get("recommendation")

    return {
        "id": str(risk_id),
        "type": risk_type,
        "severity": severity,
        "title": _clip(title, 120),
        "description": _clip(description, 400),
        "mitigation_hint": _clip(mitigation, 240) if mitigation else None,
        "related_node_ids": related,
        "status": status,
    }


def _normalize_risk_type(risk_type_raw: Any, risk_id: str, title: str, description: str) -> str:
    if risk_type_raw is not None:
        key = str(risk_type_raw).lower().replace(" ", "_")
        if key in RISK_TYPE_ALIASES:
            return RISK_TYPE_ALIASES[key]
        if key in RISK_TYPES:
            return key

    blob = f"{risk_id} {title} {description}".lower()
    if "spof" in blob or "bus" in blob or "jordan" in blob or "ahmad" in blob or "single" in blob:
        return "single_person_dependency"
    if "meridian" in blob or "document" in blob or "email" in blob:
        return "missing_documentation"
    if "v2" in blob or "contradict" in blob or "unclear" in blob or "deploy" in blob:
        return "unclear_decision"
    return "bus_factor"


def _normalize_risk_severity(value: Any) -> str:
    if value is None:
        return "medium"
    key = str(value).lower()
    aliases = {"urgent": "high", "major": "high", "minor": "low", "severe": "critical"}
    key = aliases.get(key, key)
    return key if key in SEVERITIES_RISK else "medium"


def _normalize_handover_section(raw: dict[str, Any]) -> dict[str, Any] | None:
    section_id = raw.get("id") or raw.get("section_id")
    if not section_id:
        return None

    title = raw.get("title") or raw.get("name") or raw.get("heading") or _title_from_id(str(section_id))
    body = raw.get("body_md") or raw.get("body") or raw.get("content") or raw.get("markdown") or ""

    return {
        "id": str(section_id),
        "title": _clip(title, 120),
        "body_md": _clip(body, 4000),
        "related_node_ids": _as_str_list(raw.get("related_node_ids") or raw.get("related_nodes"), max_items=12),
        "related_risk_ids": _as_str_list(raw.get("related_risk_ids") or raw.get("related_risks"), max_items=12),
    }


def _title_from_id(identifier: str) -> str:
    return identifier.replace("_", " ").strip().title()


def _clip(value: Any, max_len: int) -> str:
    return str(value)[:max_len]


def _as_str_list(value: Any, *, max_items: int) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        return [value[:200]]
    if isinstance(value, list):
        return [str(v)[:200] for v in value if v is not None][:max_items]
    return []