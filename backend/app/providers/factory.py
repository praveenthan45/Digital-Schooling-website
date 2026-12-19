"""Provider factory returning the active AI provider without exposing vendor specifics."""

from app.core.config import Settings
from app.core.exceptions import ProviderConfigurationError
from app.providers.base import BaseAIProvider
from app.providers.gemini_provider import GeminiProvider
from app.providers.openai_provider import OpenAIProvider


def create_ai_provider(settings: Settings) -> BaseAIProvider:
    """Instantiate OpenAI or Gemini provider based strictly on environment settings."""
    if settings.ai_provider == "openai":
        return OpenAIProvider(
            api_key=settings.ai_api_key,
            model_name=settings.ai_model_name,
            embedding_model=settings.ai_embedding_model,
            base_url=settings.ai_base_url,
        )
    if settings.ai_provider == "gemini":
        return GeminiProvider(
            api_key=settings.ai_api_key,
            model_name=settings.ai_model_name,
            embedding_model=settings.ai_embedding_model,
        )
    raise ProviderConfigurationError(f"Unsupported AI_PROVIDER '{settings.ai_provider}'.")
