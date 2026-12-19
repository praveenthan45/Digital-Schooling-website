"""Unit tests for provider abstraction (OpenAI/Gemini switching) and ScrapeGraphAI adapter."""

from unittest.mock import AsyncMock, MagicMock, patch
import pytest

from app.core.config import Settings
from app.core.exceptions import ProviderConfigurationError
from app.providers.base import ProviderMessage
from app.providers.factory import create_ai_provider
from app.providers.gemini_provider import GeminiProvider
from app.providers.openai_provider import OpenAIProvider
from app.services.scrapegraph_service import ScrapeGraphService


def test_provider_factory_switches_without_business_logic_changes():
    openai_settings = Settings(
        ai_provider="openai",
        ai_api_key="sk-test-openai",
        ai_model_name="gpt-4o-mini",
    )
    gemini_settings = Settings(
        ai_provider="gemini",
        ai_api_key="gemini-test-key",
        ai_model_name="gemini-2.5-flash",
        ai_embedding_model="text-embedding-004",
    )

    p1 = create_ai_provider(openai_settings)
    p2 = create_ai_provider(gemini_settings)

    assert isinstance(p1, OpenAIProvider)
    assert isinstance(p2, GeminiProvider)
    assert p1.provider_name == "openai"
    assert p2.provider_name == "gemini"


def test_provider_raises_when_key_missing():
    provider = OpenAIProvider(
        api_key="",
        model_name="gpt-4o-mini",
        embedding_model="text-embedding-3-small",
    )
    with pytest.raises(ProviderConfigurationError):
        provider._get_client(10.0)


@pytest.mark.asyncio
async def test_gemini_provider_mocked_http_generation():
    provider = GeminiProvider(
        api_key="fake-gemini-key",
        model_name="gemini-2.5-flash",
        embedding_model="text-embedding-004",
    )

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "candidates": [
            {"content": {"parts": [{"text": "Force equals mass times acceleration."}]}}
        ]
    }

    mock_client = AsyncMock()
    mock_client.__aenter__.return_value = mock_client
    mock_client.post.return_value = mock_response

    with patch("app.providers.gemini_provider.httpx.AsyncClient", return_value=mock_client):
        result = await provider.generate(
            [ProviderMessage(role="user", content="State Newton's 2nd law")],
            system_instruction="Teach physics concisely.",
            timeout=15.0,
        )

    assert result.provider == "gemini"
    assert result.model == "gemini-2.5-flash"
    assert "Force equals mass times acceleration" in result.content


@pytest.mark.asyncio
async def test_scrapegraph_service_config_and_mocked_run():
    settings = Settings(
        ai_provider="gemini",
        ai_api_key="fake-gemini-key",
        ai_model_name="gemini-2.5-flash",
        scrapegraph_enabled=True,
        scrapegraph_max_results=2,
    )
    service = ScrapeGraphService(settings)
    cfg = service._build_graph_config()
    assert cfg["llm"]["model"] == "gemini/gemini-2.5-flash"
    assert cfg["max_results"] == 2

    with (
        patch.object(service, "is_package_installed", return_value=True),
        patch.object(
            service,
            "_run_sync",
            return_value=(
                {"answer": "Samacheer Kalvi Class 10 Science covers Optics & Electricity."},
                ["https://example.edu/science"],
            ),
        ),
    ):
        result = await service.research("Class 10 optics overview", source_url="https://example.edu/science")

    assert result.used is True
    assert "Optics & Electricity" in result.summary
    assert result.sources[0].url == "https://example.edu/science"
