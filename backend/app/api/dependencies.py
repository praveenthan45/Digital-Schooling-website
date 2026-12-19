"""Dependency injection singletons cleanly overridable in FastAPI tests."""

from functools import lru_cache
from pathlib import Path
from fastapi import Depends

from app.admin.service import AdminKnowledgeService
from app.core.config import Settings, get_settings
from app.db.session import create_db_engine, create_session_factory
from app.learning.service import EducationalIntelligenceService
from app.memory.service import ConversationMemoryService
from app.providers.base import BaseAIProvider
from app.providers.factory import create_ai_provider
from app.rag.embeddings import MultilingualEmbeddingService
from app.rag.retriever import RAGRetriever
from app.rag.vector_store import PersistentChromaStore
from app.services.chat_service import KalviChatService
from app.services.conversation_store import ConversationStore
from app.services.intent_router import IntentRouter
from app.services.knowledge_base import SchoolKnowledgeBase
from app.services.scrapegraph_service import ScrapeGraphService

BACKEND_ROOT = Path(__file__).resolve().parents[2]


@lru_cache(maxsize=1)
def get_conversation_store() -> ConversationStore:
    return ConversationStore()


@lru_cache(maxsize=1)
def get_memory_service() -> ConversationMemoryService:
    settings = get_settings()
    engine = create_db_engine(settings.database_url)
    session_factory = create_session_factory(engine)
    return ConversationMemoryService(
        session_factory=session_factory,
        retention_days=settings.conversation_retention_days,
        guest_ttl_minutes=settings.guest_conversation_ttl_minutes,
        short_term_limit=settings.short_term_history_messages,
        max_summary_chars=settings.context_summary_max_chars,
    )


@lru_cache(maxsize=1)
def get_knowledge_base() -> SchoolKnowledgeBase:
    return SchoolKnowledgeBase()


def get_ai_provider(settings: Settings = Depends(get_settings)) -> BaseAIProvider:
    return create_ai_provider(settings)


def get_scrapegraph_service(settings: Settings = Depends(get_settings)) -> ScrapeGraphService:
    return ScrapeGraphService(settings)


def get_vector_store(
    settings: Settings = Depends(get_settings),
    provider: BaseAIProvider = Depends(get_ai_provider),
) -> PersistentChromaStore | None:
    try:
        persist_dir = Path(settings.chroma_persist_dir)
        if not persist_dir.is_absolute():
            persist_dir = (BACKEND_ROOT / persist_dir).resolve()
        embeddings = MultilingualEmbeddingService(
            settings,
            provider=provider if settings.is_provider_configured else None,
        )
        return PersistentChromaStore(
            persist_dir=persist_dir,
            collection_name=settings.chroma_collection_name,
            embedding_service=embeddings,
        )
    except Exception:
        return None


def get_admin_knowledge_service(
    settings: Settings = Depends(get_settings),
    memory_service: ConversationMemoryService = Depends(get_memory_service),
    vector_store: PersistentChromaStore | None = Depends(get_vector_store),
) -> AdminKnowledgeService:
    source_root = (BACKEND_ROOT / settings.rag_source_root).resolve()
    approved_docs_dir = (BACKEND_ROOT / settings.rag_approved_docs_dir).resolve()
    return AdminKnowledgeService(
        settings=settings,
        session_factory=memory_service._session_factory,
        vector_store=vector_store,
        source_root=source_root,
        approved_docs_dir=approved_docs_dir,
    )


def get_rag_retriever(
    settings: Settings = Depends(get_settings),
    vector_store: PersistentChromaStore | None = Depends(get_vector_store),
) -> RAGRetriever | None:
    if vector_store is None or vector_store.count() == 0:
        return None
    return RAGRetriever(
        vector_store,
        default_top_k=settings.rag_top_k,
        min_relevance_score=settings.rag_min_relevance_score,
        enable_rerank=settings.rag_enable_rerank,
    )


def get_chat_service(
    settings: Settings = Depends(get_settings),
    provider: BaseAIProvider = Depends(get_ai_provider),
    knowledge_base: SchoolKnowledgeBase = Depends(get_knowledge_base),
    conversation_store: ConversationStore = Depends(get_conversation_store),
    scrapegraph_service: ScrapeGraphService = Depends(get_scrapegraph_service),
    rag_retriever: RAGRetriever | None = Depends(get_rag_retriever),
    memory_service: ConversationMemoryService = Depends(get_memory_service),
) -> KalviChatService:
    return KalviChatService(
        settings=settings,
        provider=provider,
        knowledge_base=knowledge_base,
        conversation_store=conversation_store,
        scrapegraph_service=scrapegraph_service,
        rag_retriever=rag_retriever,
        intent_router=IntentRouter(
            provider=provider,
            use_llm_classifier=settings.is_provider_configured,
        ),
        learning_service=EducationalIntelligenceService(),
        memory_service=memory_service,
    )
