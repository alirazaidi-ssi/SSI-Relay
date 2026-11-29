"""Agent pipeline orchestration (LLM agents M3+ with stub fallback)."""

from app.agents import cartographer, gap_hunter, handover_author, resilience_auditor
from app.config import get_settings
from app.models.session import Session, SessionPhase
from app.orchestrator import stub
from app.scenarios.bundle import load_artifact_bundle_for_session


def run_initial_pipeline(session: Session) -> Session:
    bundle = load_artifact_bundle_for_session(session)

    session.phase = SessionPhase.RUNNING
    settings = get_settings()

    if settings.llm_enabled:
        session = cartographer.run_cartographer(session, bundle)
        session = gap_hunter.run_gap_hunter(session, bundle, reassess=False)
        session = resilience_auditor.run_resilience_auditor(session, bundle)
        session = handover_author.run_handover_author(session, bundle)
    else:
        session = stub.stub_cartographer(session)
        session = stub.stub_gap_hunter(session)
        session = stub.stub_resilience_auditor(session)
        session = stub.stub_handover_author(session)

    open_gaps = [g for g in session.gaps if g.status == "open"]
    session.phase = (
        SessionPhase.AWAITING_ANSWERS if open_gaps else SessionPhase.COMPLETE
    )
    session.version += 1
    return session


def apply_answers_and_reassess(session: Session, answers: dict[str, str]) -> Session:
    session.phase = SessionPhase.REASSESSING
    for gap in session.gaps:
        if gap.id in answers:
            gap.answer = answers[gap.id]
            gap.status = "answered"
            if len(answers[gap.id].strip()) > 20:
                gap.status = "resolved"

    settings = get_settings()
    if settings.llm_enabled:
        bundle = load_artifact_bundle_for_session(session)
        session = gap_hunter.run_gap_hunter(session, bundle, reassess=True)
        session = resilience_auditor.run_resilience_auditor(session, bundle, reassess=True)
        session = handover_author.run_handover_author(session, bundle, reassess=True)
    else:
        session = stub.stub_resilience_auditor(session, reassess=True)
        session = stub.stub_handover_author(session, reassess=True)

    open_gaps = [g for g in session.gaps if g.status == "open"]
    session.phase = (
        SessionPhase.AWAITING_ANSWERS if open_gaps else SessionPhase.COMPLETE
    )
    session.version += 1
    return session