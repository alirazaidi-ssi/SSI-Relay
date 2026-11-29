from app.models.session import Session
from app.scenarios.loader import DEFAULT_ARTIFACT_MAX_CHARS, load_scenario_artifacts


def session_artifact_map(session: Session) -> dict[str, str]:
    """Template files first, then user uploads (override on name collision)."""
    merged: dict[str, str] = {}
    tid = session.template_id or (
        session.scenario_id if session.scenario_id not in ("custom", "") else None
    )
    if tid and tid != "custom":
        merged.update(load_scenario_artifacts(tid))
    merged.update(session.custom_artifacts)
    return merged


def load_artifact_bundle_for_session(
    session: Session,
    *,
    max_chars: int = DEFAULT_ARTIFACT_MAX_CHARS,
) -> str:
    artifacts = session_artifact_map(session)
    if not artifacts:
        raise ValueError("No evidence files. Upload documents on the Evidence step before analysis.")

    parts: list[str] = []
    for name, content in sorted(artifacts.items()):
        parts.append(f"--- FILE: {name} ---\n{content}")
    bundle = "\n\n".join(parts)
    if len(bundle) <= max_chars:
        return bundle
    return bundle[:max_chars] + "\n\n[... artifacts truncated for token limit ...]"


def sanitize_filename(name: str) -> str:
    base = name.replace("\\", "/").split("/")[-1].strip()
    if not base or base.startswith("."):
        raise ValueError("Invalid filename")
    if not base.lower().endswith((".md", ".txt")):
        base = f"{base}.md"
    return base[:120]