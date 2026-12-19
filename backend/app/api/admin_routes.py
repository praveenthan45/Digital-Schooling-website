"""Administrator-only RAG knowledge management endpoints strictly separated under /api/admin/rag."""

from fastapi import APIRouter, Depends, File, Form, UploadFile
from pydantic import BaseModel, Field

from app.admin.service import AdminKnowledgeService
from app.api.dependencies import get_admin_knowledge_service
from app.core.auth import AuthenticatedUser, require_admin_user
from app.core.usage_monitor import usage_monitor

# Every route on this router enforces server-side RBAC (role == "admin")
router = APIRouter(
    prefix="/api/admin/rag",
    tags=["Kalvi AI Admin Knowledge Management"],
    dependencies=[Depends(require_admin_user)],
)


class AdminDocumentCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    content: str = Field(..., min_length=10, max_length=100000)
    url: str = Field(default="/documents", max_length=300)
    category: str = Field(default="approved_documents", max_length=64)
    section: str = Field(default="Approved Knowledge", max_length=120)


class AdminDocumentUpdateRequest(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    url: str | None = Field(default=None, max_length=300)
    category: str | None = Field(default=None, max_length=64)
    section: str | None = Field(default=None, max_length=120)
    content: str | None = Field(default=None, max_length=100000)


class AdminFaqCreateRequest(BaseModel):
    question: str = Field(..., min_length=4, max_length=400)
    answer: str = Field(..., min_length=5, max_length=5000)
    category: str = Field(default="faq", max_length=64)
    url: str = Field(default="/faq", max_length=300)


class AdminSyncRequest(BaseModel):
    reset: bool = False


class AdminTestQueryRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=15)
    category: str | None = Field(default=None, max_length=64)


class ResolveUnansweredRequest(BaseModel):
    resolution_note: str | None = Field(default=None, max_length=500)


class LiveFeeBandItem(BaseModel):
    bandId: str = Field(..., min_length=1, max_length=40)
    label: str = Field(..., min_length=1, max_length=120)
    annualFee: int = Field(..., ge=0, le=10000000)
    termFee: int = Field(..., ge=0, le=10000000)
    kitFee: int = Field(..., ge=0, le=10000000)


class LiveFeesUpdateRequest(BaseModel):
    fees: list[LiveFeeBandItem] = Field(..., min_length=1, max_length=20)


@router.get("/overview")
async def admin_overview(
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.get_overview()


@router.get("/documents")
async def admin_list_documents(
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.list_documents()


@router.post("/documents", status_code=201)
async def admin_create_document(
    payload: AdminDocumentCreateRequest,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.create_document(
        actor_user_id=admin.user_id,
        title=payload.title,
        content=payload.content,
        url=payload.url,
        category=payload.category,
        section=payload.section,
    )


@router.post("/documents/upload", status_code=201)
async def admin_upload_document(
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
    url: str = Form(default="/documents"),
    category: str = Form(default="approved_documents"),
    section: str = Form(default="Uploaded Document"),
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    data = await file.read()
    return service.upload_document(
        actor_user_id=admin.user_id,
        filename=file.filename or "upload.txt",
        content_bytes=data,
        title=title,
        url=url,
        category=category,
        section=section,
    )


@router.get("/documents/{doc_id}/preview")
async def admin_preview_document(
    doc_id: str,
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.preview_document(doc_id)


@router.patch("/documents/{doc_id}")
async def admin_update_document(
    doc_id: str,
    payload: AdminDocumentUpdateRequest,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.update_metadata(
        actor_user_id=admin.user_id,
        doc_id=doc_id,
        title=payload.title,
        url=payload.url,
        category=payload.category,
        section=payload.section,
        content=payload.content,
    )


@router.post("/documents/{doc_id}/approve")
async def admin_approve_document(
    doc_id: str,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.approve_document(actor_user_id=admin.user_id, doc_id=doc_id)


@router.post("/documents/{doc_id}/publish")
async def admin_publish_document(
    doc_id: str,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.publish_document(actor_user_id=admin.user_id, doc_id=doc_id)


@router.post("/documents/{doc_id}/reindex")
async def admin_reindex_document(
    doc_id: str,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.reindex_document(actor_user_id=admin.user_id, doc_id=doc_id)


@router.delete("/documents/{doc_id}")
async def admin_delete_document(
    doc_id: str,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.delete_document(actor_user_id=admin.user_id, doc_id=doc_id)


@router.get("/faqs")
async def admin_list_faqs(
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> list[dict]:
    docs = service.list_documents()["managed_documents"]
    return [d for d in docs if d["source_type"] == "faq"]


@router.post("/faqs", status_code=201)
async def admin_create_faq(
    payload: AdminFaqCreateRequest,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    body = f"## {payload.question.strip()}\n\n{payload.answer.strip()}"
    return service.create_document(
        actor_user_id=admin.user_id,
        title=payload.question.strip()[:200],
        content=body,
        url=payload.url,
        category=payload.category,
        section="FAQ",
        source_type="faq",
    )


@router.post("/sync")
async def admin_sync_website(
    payload: AdminSyncRequest,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.trigger_sync(actor_user_id=admin.user_id, reset=payload.reset)


@router.post("/test-query")
async def admin_test_query(
    payload: AdminTestQueryRequest,
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.test_query(
        query=payload.query,
        top_k=payload.top_k,
        category=payload.category,
    )


@router.get("/unanswered")
async def admin_list_unanswered(
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> list[dict]:
    return service.list_unanswered()


@router.patch("/unanswered/{item_id}")
async def admin_resolve_unanswered(
    item_id: str,
    payload: ResolveUnansweredRequest,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.resolve_unanswered(
        actor_user_id=admin.user_id,
        item_id=item_id,
        resolution_note=payload.resolution_note,
    )


@router.get("/feedback")
async def admin_list_feedback(
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> list[dict]:
    return service.list_redacted_feedback()


@router.put("/fees")
async def admin_update_live_fees(
    payload: LiveFeesUpdateRequest,
    admin: AuthenticatedUser = Depends(require_admin_user),
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> dict:
    return service.update_live_fees(
        actor_user_id=admin.user_id,
        fees=[item.model_dump() for item in payload.fees],
    )


@router.get("/audit-logs")
async def admin_list_audit_logs(
    service: AdminKnowledgeService = Depends(get_admin_knowledge_service),
) -> list[dict]:
    return service.list_audit_logs()


@router.get("/usage")
async def admin_usage_snapshot() -> dict:
    return usage_monitor.snapshot()
