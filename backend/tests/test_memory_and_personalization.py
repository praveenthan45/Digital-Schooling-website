"""Comprehensive tests for conversation memory, guest TTL, JWT auth, ownership IDOR protection,
summarization, optional personalization, retention deletion, and strict isolation from shared school RAG.
"""

from collections.abc import AsyncIterator
from datetime import datetime, timedelta, timezone
from pathlib import Path
from fastapi.testclient import TestClient
import pytest

from app.api.dependencies import (
    get_chat_service,
    get_conversation_store,
    get_knowledge_base,
    get_memory_service,
    get_rag_retriever,
    get_scrapegraph_service,
    get_vector_store,
)
from app.core.auth import AuthenticationError, create_access_token, verify_access_token
from app.core.config import Settings, get_settings
from app.db.models import Base, ConversationModel
from app.db.session import create_db_engine, create_session_factory
from app.main import app
from app.memory.service import ConversationMemoryService
from app.memory.summarizer import build_short_term_window_and_summary
from app.providers.base import BaseAIProvider, ProviderCompletion, ProviderMessage
from app.rag.embeddings import MultilingualEmbeddingService
from app.rag.security import is_path_allowed
from app.rag.vector_store import PersistentChromaStore
from app.services.chat_service import KalviChatService
from app.services.conversation_store import ConversationStore
from app.services.intent_router import IntentRouter
from app.services.knowledge_base import SchoolKnowledgeBase
from app.services.scrapegraph_service import ScrapeGraphService

TEST_SECRET = "super-secret-jwt-test-key-minimum-32-bytes"


class StubProvider(BaseAIProvider):
    provider_name = "stub-llm"
    model_name = "stub-v1"
    embedding_model = "embed-v1"

    def __init__(self) -> None:
        self.last_system = ""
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
        self.last_system = system_instruction
        self.last_messages = list(messages)
        return ProviderCompletion(
            content=f"Reply to {messages[-1].content}",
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
        yield "Stream reply."

    async def embed(self, texts: list[str], *, timeout: float) -> list[list[float]]:
        return [[0.5, 0.5] for _ in texts]


def _setup_env(tmp_path: Path):
    db_url = f"sqlite:///{(tmp_path / 'memory_test.db').as_posix()}"
    engine = create_db_engine(db_url)
    session_factory = create_session_factory(engine)
    memory = ConversationMemoryService(
        session_factory=session_factory,
        retention_days=30,
        guest_ttl_minutes=60,
        short_term_limit=4,
        max_summary_chars=400,
    )
    settings = Settings(
        app_env="test",
        database_url=db_url,
        auth_jwt_secret=TEST_SECRET,
        ai_api_key="sk-test",
        scrapegraph_enabled=False,
        short_term_history_messages=4,
        context_summary_max_chars=400,
        rag_embedding_provider="local_multilingual",
    )
    provider = StubProvider()
    chroma_store = PersistentChromaStore(
        persist_dir=tmp_path / "chroma",
        collection_name="test_shared_school_rag",
        embedding_service=MultilingualEmbeddingService(settings),
    )
    chat_service = KalviChatService(
        settings=settings,
        provider=provider,
        knowledge_base=SchoolKnowledgeBase(),
        conversation_store=ConversationStore(),
        scrapegraph_service=ScrapeGraphService(settings),
        rag_retriever=None,
        intent_router=IntentRouter(use_llm_classifier=False),
        memory_service=memory,
    )

    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_memory_service] = lambda: memory
    app.dependency_overrides[get_conversation_store] = lambda: ConversationStore()
    app.dependency_overrides[get_vector_store] = lambda: chroma_store
    app.dependency_overrides[get_rag_retriever] = lambda: None
    app.dependency_overrides[get_chat_service] = lambda: chat_service

    return TestClient(app), memory, session_factory, provider, chroma_store


@pytest.fixture(autouse=True)
def cleanup_overrides():
    yield
    app.dependency_overrides.clear()


def test_separate_mysql_compatible_tables_and_no_child_pii():
    table_names = set(Base.metadata.tables.keys())
    assert {"conversations", "messages", "user_preferences", "message_feedback"}.issubset(table_names)
    assert {"rag_documents", "rag_audit_logs", "unanswered_questions", "rag_sync_jobs"}.issubset(table_names)

    pref_cols = set(Base.metadata.tables["user_preferences"].columns.keys())
    assert "phone" not in pref_cols
    assert "email" not in pref_cols
    assert "aadhaar" not in pref_cols
    assert "address" not in pref_cols
    assert "dob" not in pref_cols


def test_jwt_sign_verify_and_reject_tampering():
    tok = create_access_token("student-101", secret=TEST_SECRET, role="student", expires_in_seconds=60)
    user = verify_access_token(tok, secret=TEST_SECRET)
    assert user.user_id == "student-101"

    with pytest.raises(AuthenticationError):
        verify_access_token(tok + "tampered", secret=TEST_SECRET)

    expired = create_access_token("student-101", secret=TEST_SECRET, expires_in_seconds=-5)
    with pytest.raises(AuthenticationError):
        verify_access_token(expired, secret=TEST_SECRET)


def test_guest_conversations_are_temporary_and_not_persisted_to_db(tmp_path: Path):
    client, _memory, session_factory, _provider, chroma = _setup_env(tmp_path)

    # Guest cannot list saved history or edit preferences
    assert client.get("/api/ai/conversations").status_code == 401
    assert client.get("/api/ai/preferences").status_code == 401

    # Guest can chat temporarily
    r1 = client.post("/api/ai/chat", json={"message": "Explain photosynthesis for Class 7", "mode": "learning"})
    assert r1.status_code == 200
    guest_conv_id = r1.json()["conversation_id"]

    g_get = client.get(f"/api/ai/conversations/{guest_conv_id}")
    assert g_get.status_code == 200
    assert g_get.json()["is_guest"] is True

    # Verify ZERO rows written to database AND ZERO chunks added to ChromaDB
    with session_factory() as db:
        assert db.query(ConversationModel).count() == 0
    assert chroma.count() == 0


def test_authenticated_history_ownership_isolation_and_title_management(tmp_path: Path):
    client, _memory, _sf, _provider, chroma = _setup_env(tmp_path)
    tok_a = create_access_token("user-alice", secret=TEST_SECRET)
    tok_b = create_access_token("user-bob", secret=TEST_SECRET)
    hdr_a = {"Authorization": f"Bearer {tok_a}"}
    hdr_b = {"Authorization": f"Bearer {tok_b}"}

    # Alice creates & chats
    c_resp = client.post("/api/ai/conversations", json={"title": "Algebra Practice", "mode": "learning"}, headers=hdr_a)
    assert c_resp.status_code == 201
    conv_id = c_resp.json()["conversation_id"]
    assert c_resp.json()["is_guest"] is False

    chat_r = client.post(
        "/api/ai/chat",
        json={"conversation_id": conv_id, "message": "Solve quadratic equation x^2 - 4 = 0"},
        headers=hdr_a,
    )
    assert chat_r.status_code == 200
    msg_id = chat_r.json()["message_id"]

    # Bob MUST NOT read, rename, post into, give feedback on, or delete Alice's conversation!
    assert client.get(f"/api/ai/conversations/{conv_id}", headers=hdr_b).status_code == 404
    assert client.patch(f"/api/ai/conversations/{conv_id}", json={"title": "Hacked"}, headers=hdr_b).status_code == 404
    assert client.delete(f"/api/ai/conversations/{conv_id}", headers=hdr_b).status_code == 404
    assert client.post(
        "/api/ai/chat",
        json={"conversation_id": conv_id, "message": "Injected"},
        headers=hdr_b,
    ).status_code == 404
    assert client.post(
        "/api/ai/feedback",
        json={"conversation_id": conv_id, "message_id": msg_id, "rating": "down"},
        headers=hdr_b,
    ).status_code == 404
    assert client.get("/api/ai/conversations", headers=hdr_b).json() == []

    # Alice can rename, list, submit feedback, and delete her own history
    renamed = client.patch(f"/api/ai/conversations/{conv_id}", json={"title": "Class 10 Maths"}, headers=hdr_a)
    assert renamed.status_code == 200
    assert renamed.json()["title"] == "Class 10 Maths"
    assert len(client.get("/api/ai/conversations", headers=hdr_a).json()) == 1
    assert client.post(
        "/api/ai/feedback",
        json={"conversation_id": conv_id, "message_id": msg_id, "rating": "up"},
        headers=hdr_a,
    ).status_code == 201

    assert client.delete("/api/ai/conversations", headers=hdr_a).json()["deleted_count"] == 1
    assert client.get("/api/ai/conversations", headers=hdr_a).json() == []

    # Shared school RAG knowledge base remains completely untouched by private conversations
    assert chroma.count() == 0


def test_personalization_preferences_applied_and_deletable(tmp_path: Path):
    client, _memory, _sf, provider, _chroma = _setup_env(tmp_path)
    tok = create_access_token("student-tamil-9", secret=TEST_SECRET)
    hdr = {"Authorization": f"Bearer {tok}"}

    put_resp = client.put(
        "/api/ai/preferences",
        json={
            "preferred_language": "tanglish",
            "grade_level": "Class 10 SSLC",
            "preferred_subjects": ["physics", "mathematics"],
            "default_learning_mode": "learning",
        },
        headers=hdr,
    )
    assert put_resp.status_code == 200
    assert put_resp.json()["preferred_language"] == "tanglish"

    chat_resp = client.post(
        "/api/ai/chat",
        json={"message": "Explain Newton second law"},
        headers=hdr,
    )
    assert chat_resp.status_code == 200
    assert chat_resp.json()["language_detected"] == "tanglish"
    assert chat_resp.json()["grade_band"] == "sslc"
    assert "physics" in provider.last_system.lower()
    assert "mathematics" in provider.last_system.lower()

    assert client.delete("/api/ai/preferences", headers=hdr).json()["deleted"] is True
    assert client.get("/api/ai/preferences", headers=hdr).json()["grade_level"] is None


def test_controlled_summarization_bounds_context_and_retention_purge(tmp_path: Path):
    messages = [
        ProviderMessage(role="user" if i % 2 == 0 else "assistant", content=f"Turn {i}: " + ("concept " * 20))
        for i in range(12)
    ]
    summary, recent = build_short_term_window_and_summary(messages, short_term_limit=4, max_summary_chars=300)
    assert len(recent) == 4
    assert len(summary) <= 300
    assert "Turn" in summary

    # Test expired retention purge
    client, memory, sf, _provider, _chroma = _setup_env(tmp_path)
    tok = create_access_token("student-retention", secret=TEST_SECRET)
    hdr = {"Authorization": f"Bearer {tok}"}
    created = client.post("/api/ai/conversations", json={"title": "Old Chat"}, headers=hdr).json()
    cid = created["conversation_id"]

    with sf() as db:
        row = db.get(ConversationModel, cid)
        row.expires_at = datetime.now(timezone.utc) - timedelta(days=2)
        db.commit()

    purged = client.post("/api/ai/memory/purge-expired", headers=hdr).json()
    assert purged["deleted_count"] == 1
    assert client.get(f"/api/ai/conversations/{cid}", headers=hdr).status_code == 404

    # Verify RAG security rules block all conversation/memory DB artifacts
    assert is_path_allowed("backend/data/kalvi_memory.db") is False
    assert is_path_allowed("backend/app/db/models.py") is True  # code dir allowed check
    assert is_path_allowed("exports/conversations_dump.json") is False
    assert is_path_allowed("exports/user_preferences.csv") is False
