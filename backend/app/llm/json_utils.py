import json
import logging
import re

logger = logging.getLogger(__name__)


def extract_json_object(text: str) -> dict:
    """Parse JSON from model output; repair common LLM mistakes when possible."""
    stripped = _strip_markdown_fence(text)
    if not stripped:
        raise ValueError("Empty model response")

    candidates = [stripped]
    start = stripped.find("{")
    end = stripped.rfind("}")
    if start >= 0 and end > start:
        candidates.append(stripped[start : end + 1])

    last_error: json.JSONDecodeError | ValueError | None = None
    for candidate in candidates:
        try:
            return json.loads(candidate)
        except json.JSONDecodeError as exc:
            last_error = exc
            try:
                import json_repair

                repaired = json_repair.repair_json(candidate, return_objects=True)
                if isinstance(repaired, dict):
                    logger.info("Parsed JSON after json_repair")
                    return repaired
                if isinstance(repaired, str):
                    return json.loads(repaired)
            except Exception as repair_exc:  # noqa: BLE001
                logger.debug("json_repair failed: %s", repair_exc)

    raise last_error or ValueError("Could not parse JSON object")


def _strip_markdown_fence(text: str) -> str:
    stripped = text.strip()
    fence = re.search(r"```(?:json)?\s*([\s\S]*?)```", stripped)
    if fence:
        return fence.group(1).strip()
    return stripped