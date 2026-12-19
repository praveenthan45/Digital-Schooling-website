"""Centralized environment configuration using pydantic-settings."""

from functools import lru_cache
from typing import Literal
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from backend environment variables."""

    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "Kalvi AI Backend"
    app_version: str = "1.0.0"
    app_env: Literal["development", "staging", "production", "test"] = "development"
    app_host: str = "127.0.0.1"
    app_port: int = 8000
    log_level: str = "INFO"
    sentry_dsn: str = Field(default="")

    allowed_origins: str = "http://localhost:4455,http://127.0.0.1:4455"

    # Configurable provider abstraction (server-side only)
    ai_provider: Literal["openai", "gemini"] = Field(default="openai")
    ai_api_key: str = Field(default="")
    ai_model_name: str = Field(default="gpt-4o-mini")
    ai_embedding_model: str = Field(default="text-embedding-3-small")
    ai_base_url: str | None = Field(default=None)

    ai_request_timeout_seconds: float = Field(default=30.0, ge=1.0, le=180.0)
    ai_temperature: float = Field(default=0.3, ge=0.0, le=1.5)
    ai_max_tokens: int = Field(default=1024, ge=64, le=8192)
    ai_max_history_messages: int = Field(default=12, ge=2, le=50)

    # Per-IP rate limiting
    rate_limit_requests: int = Field(default=30, ge=1, le=10000)
    rate_limit_window_seconds: int = Field(default=60, ge=1, le=3600)

    # ScrapeGraphAI general/web research integration
    scrapegraph_enabled: bool = Field(default=True)
    scrapegraph_headless: bool = Field(default=True)
    scrapegraph_max_results: int = Field(default=3, ge=1, le=10)
    scrapegraph_timeout_seconds: float = Field(default=25.0, ge=1.0, le=120.0)

    # Persistent ChromaDB RAG Pipeline configuration
    chroma_persist_dir: str = Field(default="data/chroma")
    chroma_collection_name: str = Field(default="kalvinet_knowledge")
    rag_source_root: str = Field(default="..")
    rag_approved_docs_dir: str = Field(default="data/approved_docs")
    rag_chunk_tokens: int = Field(default=600, ge=100, le=2000)
    rag_chunk_overlap_tokens: int = Field(default=100, ge=0, le=600)
    rag_top_k: int = Field(default=5, ge=1, le=20)
    rag_min_relevance_score: float = Field(default=0.22, ge=0.0, le=1.0)
    rag_enable_rerank: bool = Field(default=True)
    rag_embedding_provider: Literal["auto", "openai", "gemini", "sentence-transformers", "local_multilingual"] = Field(
        default="auto"
    )
    rag_embedding_model: str = Field(default="text-embedding-3-small")

    # Conversation Memory, MySQL Persistence & Auth (server-side only)
    database_url: str = Field(default="sqlite:///data/kalvi_memory.db")
    auth_jwt_secret: str = Field(default="")
    conversation_retention_days: int = Field(default=90, ge=1, le=3650)
    guest_conversation_ttl_minutes: int = Field(default=60, ge=5, le=1440)
    short_term_history_messages: int = Field(default=6, ge=2, le=30)
    context_summary_max_chars: int = Field(default=800, ge=120, le=2400)

    # Admin knowledge management upload limits
    admin_max_upload_bytes: int = Field(default=5 * 1024 * 1024, ge=1024, le=25 * 1024 * 1024)
    admin_max_pdf_pages: int = Field(default=100, ge=1, le=500)

    # AI usage monitoring & configurable daily spending limits
    ai_max_daily_requests: int = Field(default=500, ge=1, le=100000)
    ai_daily_budget_usd: float = Field(default=5.0, ge=0.01, le=1000.0)

    @field_validator("ai_provider", mode="before")
    @classmethod
    def normalize_provider(cls, value: str) -> str:
        return str(value or "openai").strip().lower()

    @field_validator("ai_base_url", mode="before")
    @classmethod
    def empty_str_to_none(cls, value: str | None) -> str | None:
        if value is None or str(value).strip() == "":
            return None
        return str(value).strip()

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def is_provider_configured(self) -> bool:
        key = (self.ai_api_key or "").strip()
        return bool(key) and not key.startswith("your-")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached settings singleton."""
    return Settings()
