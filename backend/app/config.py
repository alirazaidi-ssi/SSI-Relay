from functools import lru_cache

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    litellm_base_url: str = "https://apissidevbuddy-qa.ssidecisions.com/litellm/v1"
    litellm_api_key: str = ""
    # Hackathon key: only Claude Sonnet 5.5 — one model for all agents.
    litellm_model: str = Field(
        default="claude-sonnet-5-5",
        validation_alias=AliasChoices("litellm_model", "litellm_model_sonnet", "LITELLM_MODEL", "LITELLM_MODEL_SONNET"),
    )

    use_stub_agents: bool = False
    llm_max_retries: int = 2
    llm_timeout_seconds: float = 120.0

    cors_origins: str = "http://localhost:3000"

    @property
    def llm_enabled(self) -> bool:
        return bool(self.litellm_api_key.strip()) and not self.use_stub_agents

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()