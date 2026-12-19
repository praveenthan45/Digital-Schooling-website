"""End-to-end API tests using TestClient with mocked AI provider & ScrapeGraphAI responses."""

from collections.abc import AsyncIterator
import json
import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import (
    get_chat_service,
    get_conversation_store,
    get_knowledge_base,
    get_memory_service,
    get_rag_retriever,
    get_scrapegraph_service,
    get_vector_store,
)
from app.db.session import create_db_engine, create_session_factory
from app.memory.service import ConversationMemoryService
from app.core.config import Settings, get_settings
from app.core.exceptions import ProviderTimeoutError
from app.core.rate_limiter import rate_limiter
from app.main import app
from app.providers.base import BaseAIProvider, ProviderCompletion, ProviderMessage
from app.schemas.ai import SourceReference
from app.services.chat_service import KalviChatService
from app.services.conversation_store import ConversationStore
from app.services.knowledge_base import SchoolKnowledgeBase
from app.services.scrapegraph_service import ScrapeGraphResult, ScrapeGraphService


class FakeAIProvider(BaseAIProvider):
    """Deterministic mocked LLM provider matching the BaseAIProvider interface."""

    provider_name = "mock-openai"
    model_name = "gpt-4o-mini-mock"
    embedding_model = "text-embedding-3-small"

    def __init__(self, *, should_timeout: bool = False) -> None:
        self.should_timeout = should_timeout
        self.last_system_instruction: str = ""
        self.last_messages: list[ProviderMessage] = []

    async def generate(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> ProviderCompletion:
        if self.should_timeout:
            raise ProviderTimeoutError("Mocked upstream timeout.")
        self.last_system_instruction = system_instruction
        self.last_messages = list(messages)
        user_msg = messages[-1].content
        return ProviderCompletion(
            content=f"Mocked response to: {user_msg}",
            provider=self.provider_name,
            model=self.model_name,
        )

    async def stream(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> AsyncIterator[str]:
        if self.should_timeout:
            raise ProviderTimeoutError("Mocked streaming timeout.")
        self.last_system_instruction = system_instruction
        self.last_messages = list(messages)
        for token in ["Vanakkam! ", "Mocked ", "streaming ", "reply."]:
            yield token

    async def embed(self, texts: list[str], *, timeout: float) -> list[list[float]]:
        return [[1.0, 0.0, 0.5] for _ in texts]


class FakeScrapeGraphService(ScrapeGraphService):
    """Mocked ScrapeGraphAI service returning deterministic web extraction."""

    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)
        self.called_with: list[tuple[str, str | None]] = []

    async def research(self, query: str, source_url: str | None = None) -> ScrapeGraphResult:
        self.called_with.append((query, source_url))
        target = source_url or "https://ncert.nic.in/mock-resource"
        return ScrapeGraphResult(
            summary=f"Extracted summary from {target} for {query}",
            sources=[SourceReference(url=target, title="Educational Reference", engine="scrapegraphai")],
            used=True,
        )


def _setup_client(
    *,
    rate_limit_requests: int = 30,
    should_timeout: bool = False,
) -> tuple[TestClient, FakeAIProvider, FakeScrapeGraphService, ConversationStore]:
    rate_limiter.reset()
    store = ConversationStore()
    engine = create_db_engine("sqlite:///:memory:")
    memory = ConversationMemoryService(session_factory=create_session_factory(engine))
    kb = SchoolKnowledgeBase()
    settings = Settings(
        app_env="test",
        ai_provider="openai",
        ai_api_key="sk-test-fake-key-123",
        ai_model_name="gpt-4o-mini",
        ai_embedding_model="text-embedding-3-small",
        auth_jwt_secret="test-secret-for-unit-tests-123456789",
        rate_limit_requests=rate_limit_requests,
        rate_limit_window_seconds=60,
        scrapegraph_enabled=True,
    )
    provider = FakeAIProvider(should_timeout=should_timeout)
    scrapegraph = FakeScrapeGraphService(settings)
    chat_service = KalviChatService(
        settings=settings,
        provider=provider,
        knowledge_base=kb,
        conversation_store=store,
        scrapegraph_service=scrapegraph,
        memory_service=memory,
    )

    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_conversation_store] = lambda: store
    app.dependency_overrides[get_memory_service] = lambda: memory
    app.dependency_overrides[get_knowledge_base] = lambda: kb
    app.dependency_overrides[get_vector_store] = lambda: None
    app.dependency_overrides[get_rag_retriever] = lambda: None
    app.dependency_overrides[get_scrapegraph_service] = lambda: scrapegraph
    app.dependency_overrides[get_chat_service] = lambda: chat_service

    return TestClient(app), provider, scrapegraph, store


@pytest.fixture(autouse=True)
def clear_overrides():
    yield
    app.dependency_overrides.clear()
    rate_limiter.reset()


def test_health_endpoint():
    client, _provider, _sg, _store = _setup_client()
    resp = client.get("/api/ai/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["provider"] == "openai"
    assert data["model"] == "gpt-4o-mini"
    assert data["provider_configured"] is True
    assert data["knowledge_chunks"] >= 5


def test_school_rag_chat_and_citations():
    client, provider, _sg, _store = _setup_client()
    resp = client.post(
        "/api/ai/chat",
        json={"message": "What is the Class 6 fee structure at KalviNet?", "mode": "auto"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["detected_mode"] == "school"
    assert body["language_detected"] == "english"
    assert len(body["citations"]) > 0
    assert body["citations"][0]["route"] == "/admissions/fees"
    assert "Verified School Knowledge Context" in provider.last_system_instruction


def test_tanglish_and_tamil_language_support():
    client, provider, _sg, _store = _setup_client()

    resp_tanglish = client.post(
        "/api/ai/chat",
        json={"message": "Sir Newton second law epdi work agum sollu?", "mode": "learning"},
    )
    assert resp_tanglish.status_code == 200
    assert resp_tanglish.json()["language_detected"] == "tanglish"
    assert "Tanglish" in provider.last_system_instruction

    resp_tamil = client.post(
        "/api/ai/chat",
        json={"message": "தமிழ் இலக்கணம் என்றால் என்ன?", "mode": "learning"},
    )
    assert resp_tamil.status_code == 200
    assert resp_tamil.json()["language_detected"] == "tamil"
    assert "Tamil" in provider.last_system_instruction


def test_general_learning_triggers_scrapegraph_research():
    client, provider, sg, _store = _setup_client()
    resp = client.post(
        "/api/ai/chat",
        json={
            "message": "Summarize Class 10 NCERT quadratic equations notes",
            "mode": "learning",
            "use_web_research": True,
            "source_url": "https://ncert.nic.in/textbook.php",
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["used_scrapegraph"] is True
    assert len(body["scrapegraph_sources"]) == 1
    assert body["scrapegraph_sources"][0]["engine"] == "scrapegraphai"
    assert len(sg.called_with) == 1
    assert "ScrapeGraphAI Extracted Web Context" in provider.last_system_instruction


def test_streaming_sse_chat_endpoint():
    client, _provider, _sg, _store = _setup_client()
    with client.stream(
        "POST",
        "/api/ai/chat/stream",
        json={"message": "Explain photosynthesis for Class 7", "mode": "learning"},
    ) as resp:
        assert resp.status_code == 200
        raw_text = "".join(resp.iter_text())

    assert "event: meta" in raw_text
    assert "event: delta" in raw_text
    assert "Vanakkam!" in raw_text
    assert "event: done" in raw_text

    # Ensure conversation persisted
    meta_line = [ln for ln in raw_text.splitlines() if ln.startswith("data:")][0]
    conv_id = json.loads(meta_line[5:].strip())["conversation_id"]
    conv_resp = client.get(f"/api/ai/conversations/{conv_id}")
    assert conv_resp.status_code == 200
    assert len(conv_resp.json()["messages"]) == 2


def test_conversations_lifecycle_and_feedback():
    client, _provider, _sg, _store = _setup_client()

    create_resp = client.post(
        "/api/ai/conversations",
        json={"title": "Maths Tutoring", "mode": "learning"},
    )
    assert create_resp.status_code == 201
    conv_id = create_resp.json()["conversation_id"]

    chat_resp = client.post(
        "/api/ai/chat",
        json={"conversation_id": conv_id, "message": "What is Pythagoras theorem?"},
    )
    assert chat_resp.status_code == 200
    msg_id = chat_resp.json()["message_id"]

    get_resp = client.get(f"/api/ai/conversations/{conv_id}")
    assert get_resp.status_code == 200
    assert len(get_resp.json()["messages"]) == 2

    fb_resp = client.post(
        "/api/ai/feedback",
        json={"conversation_id": conv_id, "message_id": msg_id, "rating": "up", "comment": "Clear steps"},
    )
    assert fb_resp.status_code == 201
    assert fb_resp.json()["rating"] == "up"

    del_resp = client.delete(f"/api/ai/conversations/{conv_id}")
    assert del_resp.status_code == 200
    assert del_resp.json()["deleted"] is True

    missing_resp = client.get(f"/api/ai/conversations/{conv_id}")
    assert missing_resp.status_code == 404
    assert missing_resp.json()["code"] == "conversation_not_found"


def test_safety_guardrail_blocks_aadhaar():
    client, _provider, _sg, _store = _setup_client()
    resp = client.post(
        "/api/ai/chat",
        json={"message": "My child aadhaar number is 1234 5678 9012"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["provider"] == "safety-guardrail"
    assert "Safety Notice" in body["reply"]


def test_validation_timeout_and_rate_limiting():
    client, _provider, _sg, _store = _setup_client(rate_limit_requests=2, should_timeout=True)

    bad_resp = client.post("/api/ai/chat", json={"message": "   "})
    assert bad_resp.status_code == 422
    assert bad_resp.json()["code"] == "validation_error"

    timeout_resp = client.post("/api/ai/chat", json={"message": "Explain gravity"})
    assert timeout_resp.status_code == 504
    assert timeout_resp.json()["code"] == "provider_timeout"

    # Rate limiter now triggers on 3rd request to /api/ai/chat (limit = 2)
    rate_resp = client.post("/api/ai/chat", json={"message": "Third request"})
    assert rate_resp.status_code == 429
    assert rate_resp.json()["code"] == "rate_limit_exceeded"
    assert "Retry-After" in rate_resp.headers
