from __future__ import annotations

import logging
from collections.abc import Callable
from typing import Any, TypeVar

from openai import OpenAI
from pydantic import BaseModel

from app.config import Settings, get_settings
from app.agents.normalize import get_normalizer
from app.llm.json_utils import extract_json_object

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)


def get_openai_client(settings: Settings | None = None) -> OpenAI:
    settings = settings or get_settings()
    return OpenAI(
        base_url=settings.litellm_base_url,
        api_key=settings.litellm_api_key,
        timeout=settings.llm_timeout_seconds,
    )


def complete_json(
    *,
    model: str,
    system: str,
    user: str,
    output_model: type[T],
    settings: Settings | None = None,
    transform: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
) -> T:
    """
    Request JSON matching output_model from LiteLLM (OpenAI-compatible chat API).
    Retries on parse/validation errors up to llm_max_retries.
    """
    settings = settings or get_settings()
    client = get_openai_client(settings)
    last_error: Exception | None = None

    if transform is None:
        transform = get_normalizer(output_model)

    schema_hint = compact_schema_hint(output_model)

    for attempt in range(settings.llm_max_retries + 1):
        user_content = user
        if attempt > 0:
            user_content += (
                f"\n\nRETRY {attempt}: Your previous reply was not valid JSON ({last_error}). "
                "Return ONLY one minified JSON object. No markdown. "
                "Escape quotes and newlines inside strings. No trailing commas."
            )

        messages = [
            {"role": "system", "content": system},
            {
                "role": "user",
                "content": f"{user_content}\n\n{schema_hint}",
            },
        ]

        try:
            content = _chat_content(client, model, messages)
            payload = extract_json_object(content)
            if transform:
                payload = transform(payload)
            return output_model.model_validate(payload)
        except Exception as exc:  # noqa: BLE001 — retry boundary
            last_error = exc
            logger.warning("LLM JSON attempt %s failed: %s", attempt + 1, exc)

    raise RuntimeError(f"LLM call failed after retries: {last_error}") from last_error


def _chat_content(client: OpenAI, model: str, messages: list[dict[str, str]]) -> str:
    base_kwargs: dict = {
        "model": model,
        "messages": messages,
        "temperature": 0.1,
    }
    try:
        response = client.chat.completions.create(
            **base_kwargs,
            response_format={"type": "json_object"},
        )
    except Exception:  # noqa: BLE001 — gateway may not support json_object
        response = client.chat.completions.create(**base_kwargs)
    return (response.choices[0].message.content or "").strip()


def compact_schema_hint(model: type[BaseModel]) -> str:
    """Short instruction — avoid dumping huge JSON Schema into the prompt."""
    fields = ", ".join(model.model_fields.keys())
    return (
        f"Output a single JSON object with keys: {fields}. "
        "Keep string values concise (descriptions under 120 characters). "
        "Use valid JSON only."
    )


def json_schema_prompt(model: type[BaseModel]) -> str:
    """Deprecated: use compact_schema_hint."""
    return compact_schema_hint(model)