from pathlib import Path

import yaml

from app.models.session import ScenarioMeta

SCENARIOS_ROOT = Path(__file__).resolve().parent

DEFAULT_ARTIFACT_MAX_CHARS = 14_000


def list_scenarios() -> list[ScenarioMeta]:
    scenarios: list[ScenarioMeta] = []
    for manifest_path in sorted(SCENARIOS_ROOT.glob("*/manifest.yaml")):
        scenarios.append(_load_manifest(manifest_path))
    return scenarios


def get_scenario(scenario_id: str) -> ScenarioMeta | None:
    manifest_path = SCENARIOS_ROOT / scenario_id / "manifest.yaml"
    if not manifest_path.is_file():
        return None
    return _load_manifest(manifest_path)


def load_scenario_artifacts(scenario_id: str) -> dict[str, str]:
    """Return {filename: content} for all markdown/text artifacts in the scenario folder."""
    folder = SCENARIOS_ROOT / scenario_id
    if not folder.is_dir():
        return {}

    artifacts: dict[str, str] = {}
    for path in sorted(folder.iterdir()):
        if path.suffix.lower() in {".md", ".txt"} and path.name != "manifest.yaml":
            artifacts[path.name] = path.read_text(encoding="utf-8")
    return artifacts


def load_artifact_bundle_text(
    scenario_id: str,
    *,
    max_chars: int = DEFAULT_ARTIFACT_MAX_CHARS,
) -> str:
    """Single concatenated document for LLM prompts."""
    parts: list[str] = []
    for name, content in load_scenario_artifacts(scenario_id).items():
        parts.append(f"--- FILE: {name} ---\n{content}")
    bundle = "\n\n".join(parts)
    if len(bundle) <= max_chars:
        return bundle
    return bundle[:max_chars] + "\n\n[... artifacts truncated for token limit ...]"


def _load_manifest(manifest_path: Path) -> ScenarioMeta:
    data = yaml.safe_load(manifest_path.read_text(encoding="utf-8"))
    return ScenarioMeta(
        id=data["id"],
        title=data["title"],
        description=data["description"],
        departing_role=data["departing_role"],
        company=data["company"],
        artifact_files=data.get("artifact_files", []),
    )