from app.models.session import AgentRunLog, Session, utc_now


def append_agent_log(
    session: Session,
    *,
    agent: str,
    model: str | None,
    summary: str,
    delta_summary: str,
    error: str | None = None,
) -> None:
    started = utc_now()
    session.run_logs.append(
        AgentRunLog(
            run_id=f"{session.session_id}-{len(session.run_logs)}",
            agent=agent,  # type: ignore[arg-type]
            started_at=started,
            finished_at=utc_now(),
            model=model,
            summary=summary,
            delta_summary=delta_summary,
            error=error,
        )
    )