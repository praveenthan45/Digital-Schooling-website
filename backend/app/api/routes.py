"""REST and SSE streaming routes for Kalvi AI under /api/ai with server-side auth & ownership enforcement."""

import json
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from app.api.dependencies import (
    get_chat_service,
    get_knowledge_base,
    get_memory_service,
    get_scrapegraph_service,
    get_vector_store,
)
from app.core.auth import AuthenticatedUser, get_optional_user, require_authenticated_user
from app.core.config import Settings, get_settings
from app.core.exceptions import AppError
from app.core.rate_limiter import enforce_rate_limit
from app.memory.service import ConversationMemoryService
from app.rag.vector_store import PersistentChromaStore
from app.schemas.ai import (
    BulkDeleteResponse,
    ChatRequest,
    ChatResponse,
    ConversationCreateRequest,
    ConversationDeleteResponse,
    ConversationResponse,
    ConversationSummaryItem,
    ConversationUpdateRequest,
    FeedbackRequest,
    FeedbackResponse,
    HealthResponse,
    UserPreferenceRequest,
    UserPreferenceResponse,
)
from app.services.chat_service import KalviChatService
from app.services.knowledge_base import SchoolKnowledgeBase
from app.services.scrapegraph_service import ScrapeGraphService

router = APIRouter(prefix="/api/ai", tags=["Kalvi AI"])


def _format_sse(event: str, payload: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"


@router.get("/health", response_model=HealthResponse)
async def health_check(
    settings: Settings = Depends(get_settings),
    kb: SchoolKnowledgeBase = Depends(get_knowledge_base),
    sg: ScrapeGraphService = Depends(get_scrapegraph_service),
    vector_store: PersistentChromaStore | None = Depends(get_vector_store),
) -> HealthResponse:
    configured = settings.is_provider_configured
    indexed_chunks = vector_store.count() if vector_store is not None else kb.chunk_count
    return HealthResponse(
        status="ok" if configured else "degraded",
        app_name=settings.app_name,
        provider=settings.ai_provider,
        model=settings.ai_model_name,
        embedding_model=settings.rag_embedding_model if settings.rag_embedding_provider != "auto" else settings.ai_embedding_model,
        provider_configured=configured,
        scrapegraph_enabled=settings.scrapegraph_enabled,
        scrapegraph_available=sg.is_package_installed(),
        knowledge_chunks=indexed_chunks,
    )


@router.get("/rag/documents")
async def list_rag_documents(
    vector_store: PersistentChromaStore | None = Depends(get_vector_store),
) -> dict:
    if vector_store is None:
        return {"total_chunks": 0, "documents": [], "status": "unavailable"}
    return {
        "status": "ok",
        "collection": vector_store.collection_name,
        "persist_dir": str(vector_store.persist_dir),
        "total_chunks": vector_store.count(),
        "documents": vector_store.list_documents(),
    }


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(enforce_rate_limit)])
async def chat_endpoint(
    payload: ChatRequest,
    user: AuthenticatedUser | None = Depends(get_optional_user),
    chat_service: KalviChatService = Depends(get_chat_service),
) -> ChatResponse:
    owner_user_id = user.user_id if user else None
    return await chat_service.chat(payload, owner_user_id=owner_user_id)


@router.post("/chat/stream", dependencies=[Depends(enforce_rate_limit)])
async def chat_stream_endpoint(
    payload: ChatRequest,
    user: AuthenticatedUser | None = Depends(get_optional_user),
    chat_service: KalviChatService = Depends(get_chat_service),
) -> StreamingResponse:
    owner_user_id = user.user_id if user else None

    async def event_generator():
        try:
            async for item in chat_service.stream_chat(payload, owner_user_id=owner_user_id):
                yield _format_sse(item["event"], item["data"])
        except AppError as exc:
            yield _format_sse(
                "error",
                {"code": exc.code, "message": exc.message, "details": exc.details},
            )
        except Exception as exc:
            yield _format_sse(
                "error",
                {"code": "stream_error", "message": f"Streaming interrupted: {exc}"},
            )

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/conversations", response_model=list[ConversationSummaryItem])
async def list_conversations(
    user: AuthenticatedUser = Depends(require_authenticated_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> list[ConversationSummaryItem]:
    items = memory.list_for_user(user.user_id)
    return [ConversationSummaryItem(**item) for item in items]


@router.post("/conversations", response_model=ConversationResponse, status_code=201)
async def create_conversation(
    payload: ConversationCreateRequest,
    user: AuthenticatedUser | None = Depends(get_optional_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> ConversationResponse:
    record = memory.create(
        title=payload.title,
        mode=payload.mode,
        owner_user_id=user.user_id if user else None,
    )
    return ConversationResponse(**record)


@router.get("/conversations/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    user: AuthenticatedUser | None = Depends(get_optional_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> ConversationResponse:
    record = memory.get(conversation_id, owner_user_id=user.user_id if user else None)
    return ConversationResponse(**record)


@router.patch("/conversations/{conversation_id}", response_model=ConversationResponse)
async def rename_conversation(
    conversation_id: str,
    payload: ConversationUpdateRequest,
    user: AuthenticatedUser = Depends(require_authenticated_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> ConversationResponse:
    record = memory.rename(conversation_id, title=payload.title, owner_user_id=user.user_id)
    return ConversationResponse(**record)


@router.delete("/conversations/{conversation_id}", response_model=ConversationDeleteResponse)
async def delete_conversation(
    conversation_id: str,
    user: AuthenticatedUser | None = Depends(get_optional_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> ConversationDeleteResponse:
    deleted = memory.delete(conversation_id, owner_user_id=user.user_id if user else None)
    return ConversationDeleteResponse(deleted=deleted, conversation_id=conversation_id)


@router.delete("/conversations", response_model=BulkDeleteResponse)
async def delete_all_conversations(
    user: AuthenticatedUser = Depends(require_authenticated_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> BulkDeleteResponse:
    count = memory.delete_all_for_user(user.user_id)
    return BulkDeleteResponse(deleted_count=count)


@router.post("/feedback", response_model=FeedbackResponse, status_code=201)
async def submit_feedback(
    payload: FeedbackRequest,
    user: AuthenticatedUser | None = Depends(get_optional_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> FeedbackResponse:
    return memory.add_feedback(
        conversation_id=payload.conversation_id,
        message_id=payload.message_id,
        rating=payload.rating,
        comment=payload.comment,
        owner_user_id=user.user_id if user else None,
    )


@router.get("/preferences", response_model=UserPreferenceResponse)
async def get_preferences(
    user: AuthenticatedUser = Depends(require_authenticated_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> UserPreferenceResponse:
    return UserPreferenceResponse(**memory.get_preferences(user.user_id))


@router.put("/preferences", response_model=UserPreferenceResponse)
async def update_preferences(
    payload: UserPreferenceRequest,
    user: AuthenticatedUser = Depends(require_authenticated_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> UserPreferenceResponse:
    updated = memory.upsert_preferences(
        user.user_id,
        preferred_language=payload.preferred_language,
        grade_level=payload.grade_level,
        preferred_subjects=payload.preferred_subjects,
        default_learning_mode=payload.default_learning_mode,
    )
    return UserPreferenceResponse(**updated)


@router.delete("/preferences")
async def delete_preferences(
    user: AuthenticatedUser = Depends(require_authenticated_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> dict:
    deleted = memory.delete_preferences(user.user_id)
    return {"deleted": deleted}


@router.post("/memory/purge-expired", response_model=BulkDeleteResponse)
async def purge_expired_memory(
    _user: AuthenticatedUser = Depends(require_authenticated_user),
    memory: ConversationMemoryService = Depends(get_memory_service),
) -> BulkDeleteResponse:
    removed = memory.purge_expired()
    return BulkDeleteResponse(deleted_count=removed)
