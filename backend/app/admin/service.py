"""Secure administrator knowledge management, safe uploads, approval/publish workflow, and audit logging."""

from datetime import datetime, timezone
import io
import json
from pathlib import Path
import re
from typing import Any
import uuid
from pypdf import PdfReader
from sqlalchemy import desc, select
from sqlalchemy.orm import sessionmaker

from app.core.config import Settings
from app.core.exceptions import AppError
from app.db.models import (
    FeedbackModel,
    RagAuditLogModel,
    RagDocumentModel,
    RagSyncJobModel,
    UnansweredQuestionModel,
)
from app.rag.chunker import SourceDocument, chunk_document, estimate_tokens, normalize_text
from app.rag.pipeline import ingest_knowledge_sources
from app.rag.retriever import RAGRetriever
from app.rag.security import is_route_allowed, redact_sensitive_patterns
from app.rag.vector_store import PersistentChromaStore

ALLOWED_UPLOAD_EXTENSIONS = {".pdf", ".txt", ".md"}
FILENAME_SAFE_RE = re.compile(r"[^a-zA-Z0-9._-]+")


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _today_iso() -> str:
    return _utcnow().date().isoformat()


def _sanitize_filename(raw_name: str) -> str:
    base = Path(raw_name or "upload.txt").name
    cleaned = FILENAME_SAFE_RE.sub("-", base).strip(".-") or "document.txt"
    return cleaned[:100]


def _extract_safe_upload_text(
    *,
    filename: str,
    content_bytes: bytes,
    max_bytes: int,
    max_pdf_pages: int,
) -> tuple[str, str]:
    """Validate extension, size, magic bytes/encoding, and extract PII-redacted text safely."""
    safe_name = _sanitize_filename(filename)
    ext = Path(safe_name).suffix.lower()
    if ext not in ALLOWED_UPLOAD_EXTENSIONS:
        raise AppError(
            f"Unsupported file type '{ext or 'unknown'}'. Only .pdf, .txt, and .md files are allowed.",
            status_code=400,
            code="unsupported_file_type",
        )

    if len(content_bytes) == 0:
        raise AppError("Uploaded file is empty.", status_code=400, code="empty_file")
    if len(content_bytes) > max_bytes:
        raise AppError(
            f"File exceeds maximum allowed size of {max_bytes // (1024 * 1024)} MB.",
            status_code=413,
            code="file_too_large",
        )

    if ext == ".pdf":
        if not content_bytes.startswith(b"%PDF-"):
            raise AppError(
                "Uploaded file does not have a valid PDF signature.",
                status_code=400,
                code="invalid_pdf_signature",
            )
        try:
            reader = PdfReader(io.BytesIO(content_bytes))
            pages_to_read = min(len(reader.pages), max_pdf_pages)
            parts: list[str] = []
            for idx in range(pages_to_read):
                txt = (reader.pages[idx].extract_text() or "").strip()
                if txt:
                    parts.append(f"## Page {idx + 1}\n{txt}")
            extracted = redact_sensitive_patterns(normalize_text("\n\n".join(parts)))
        except Exception as exc:
            raise AppError(
                f"Failed to safely extract PDF text: {exc}",
                status_code=400,
                code="pdf_extraction_failed",
            ) from exc
        if len(extracted) < 10:
            raise AppError(
                "No readable text could be extracted from this PDF.",
                status_code=400,
                code="pdf_no_text",
            )
        return "pdf", extracted

    # .txt / .md validation
    if b"\x00" in content_bytes:
        raise AppError("Binary content is not allowed in text uploads.", status_code=400, code="invalid_text_file")
    try:
        decoded = content_bytes.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise AppError("Text file must be valid UTF-8.", status_code=400, code="invalid_encoding") from exc

    extracted = redact_sensitive_patterns(normalize_text(decoded))
    if len(extracted) < 10:
        raise AppError("Uploaded text file contains insufficient content.", status_code=400, code="empty_content")
    return "text", extracted


class AdminKnowledgeService:
    """Executes all RBAC-protected knowledge management, approval, sync, audit, and review workflows."""

    def __init__(
        self,
        *,
        settings: Settings,
        session_factory: sessionmaker,
        vector_store: PersistentChromaStore | None,
        source_root: Path,
        approved_docs_dir: Path,
    ) -> None:
        self._settings = settings
        self._session_factory = session_factory
        self._vector_store = vector_store
        self._source_root = source_root
        self._approved_docs_dir = approved_docs_dir

    def _audit(self, db, *, actor_user_id: str, action: str, target_type: str, target_id: str, details: dict | None = None) -> None:
        db.add(
            RagAuditLogModel(
                id=f"aud-{uuid.uuid4().hex[:12]}",
                actor_user_id=actor_user_id,
                action=action,
                target_type=target_type,
                target_id=target_id,
                details_json=json.dumps(details or {}, ensure_ascii=False),
                created_at=_utcnow(),
            )
        )

    @staticmethod
    def _serialize_doc(row: RagDocumentModel) -> dict[str, Any]:
        return {
            "document_id": row.id,
            "title": row.title,
            "url": row.url,
            "category": row.category,
            "section": row.section,
            "source_type": row.source_type,
            "source_path": row.source_path,
            "status": row.status,
            "chunk_count": row.chunk_count,
            "updated_date": row.updated_date,
            "created_by": row.created_by,
            "approved_by": row.approved_by,
            "approved_at": row.approved_at.isoformat() if row.approved_at else None,
            "published_at": row.published_at.isoformat() if row.published_at else None,
            "updated_at": row.updated_at.isoformat() if row.updated_at else None,
        }

    def get_overview(self) -> dict[str, Any]:
        with self._session_factory() as db:
            managed = db.scalars(select(RagDocumentModel)).all()
            pending_drafts = sum(1 for d in managed if d.status in ("draft", "approved"))
            published_managed = sum(1 for d in managed if d.status == "published")
            unanswered_open = len(
                db.scalars(select(UnansweredQuestionModel).where(UnansweredQuestionModel.resolved.is_(False))).all()
            )
            last_sync = db.scalars(select(RagSyncJobModel).order_by(desc(RagSyncJobModel.started_at)).limit(1)).first()
            feedback_rows = db.scalars(select(FeedbackModel)).all()
            up_count = sum(1 for f in feedback_rows if f.rating == "up")
            down_count = sum(1 for f in feedback_rows if f.rating == "down")

        chroma_chunks = self._vector_store.count() if self._vector_store is not None else 0
        chroma_docs = self._vector_store.list_documents() if self._vector_store is not None else []
        return {
            "indexed_documents_count": len(chroma_docs),
            "managed_documents_count": len(managed),
            "published_managed_count": published_managed,
            "pending_approval_count": pending_drafts,
            "total_chunks": chroma_chunks,
            "open_unanswered_count": unanswered_open,
            "feedback_summary": {"up": up_count, "down": down_count, "total": len(feedback_rows)},
            "last_sync": (
                {
                    "job_id": last_sync.id,
                    "status": last_sync.status,
                    "started_by": last_sync.started_by,
                    "documents_processed": last_sync.documents_processed,
                    "chunks_added": last_sync.chunks_added,
                    "chunks_updated": last_sync.chunks_updated,
                    "chunks_skipped": last_sync.chunks_skipped,
                    "chunks_removed": last_sync.chunks_removed,
                    "errors": json.loads(last_sync.errors_json or "[]"),
                    "started_at": last_sync.started_at.isoformat(),
                    "finished_at": last_sync.finished_at.isoformat() if last_sync.finished_at else None,
                }
                if last_sync
                else None
            ),
        }

    def list_documents(self) -> dict[str, Any]:
        with self._session_factory() as db:
            rows = db.scalars(select(RagDocumentModel).order_by(desc(RagDocumentModel.updated_at))).all()
            managed = [self._serialize_doc(r) for r in rows]
        indexed = self._vector_store.list_documents() if self._vector_store is not None else []
        return {"managed_documents": managed, "indexed_documents": indexed}

    def create_document(
        self,
        *,
        actor_user_id: str,
        title: str,
        content: str,
        url: str = "/documents",
        category: str = "approved_documents",
        section: str = "Approved Knowledge",
        source_type: str = "manual",
        source_path: str = "",
    ) -> dict[str, Any]:
        if not is_route_allowed(url):
            raise AppError("Target URL cannot reference private dashboards or auth routes.", status_code=400, code="blocked_route")
        cleaned = redact_sensitive_patterns(normalize_text(content))
        if len(cleaned) < 10:
            raise AppError("Document content is too short.", status_code=400, code="invalid_content")

        slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:40] or "doc"
        prefix = "faq" if source_type == "faq" else "mgr"
        doc_id = f"{prefix}-{slug}-{uuid.uuid4().hex[:6]}"
        now = _utcnow()
        with self._session_factory() as db:
            row = RagDocumentModel(
                id=doc_id,
                title=title.strip()[:200],
                url=url.strip() or "/documents",
                category=category.strip() or "approved_documents",
                section=section.strip() or "Approved Knowledge",
                source_type=source_type,
                source_path=source_path,
                content_text=cleaned,
                status="draft",  # Mandatory approval/publish step before public RAG!
                chunk_count=0,
                updated_date=_today_iso(),
                created_by=actor_user_id,
                created_at=now,
                updated_at=now,
            )
            db.add(row)
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="faq_upsert" if source_type == "faq" else "create",
                target_type="document",
                target_id=doc_id,
                details={"title": row.title, "status": "draft", "source_type": source_type},
            )
            db.commit()
            return self._serialize_doc(row)

    def upload_document(
        self,
        *,
        actor_user_id: str,
        filename: str,
        content_bytes: bytes,
        title: str | None = None,
        url: str = "/documents",
        category: str = "approved_documents",
        section: str = "Uploaded Document",
    ) -> dict[str, Any]:
        source_type, extracted = _extract_safe_upload_text(
            filename=filename,
            content_bytes=content_bytes,
            max_bytes=self._settings.admin_max_upload_bytes,
            max_pdf_pages=self._settings.admin_max_pdf_pages,
        )
        safe_name = _sanitize_filename(filename)
        display_title = (title or Path(safe_name).stem.replace("_", " ").replace("-", " ").title()).strip()
        target_url = url if url.startswith("/") else f"/documents/{safe_name}"
        return self.create_document(
            actor_user_id=actor_user_id,
            title=display_title,
            content=extracted,
            url=target_url,
            category=category,
            section=section,
            source_type=source_type,
            source_path=safe_name,
        )

    def preview_document(self, doc_id: str) -> dict[str, Any]:
        with self._session_factory() as db:
            row = db.get(RagDocumentModel, doc_id)
            if row is None:
                raise AppError(f"Document '{doc_id}' not found.", status_code=404, code="document_not_found")
            doc_obj = SourceDocument(
                document_id=row.id,
                page_title=row.title,
                url=row.url,
                category=row.category,
                content=row.content_text,
                updated_date=row.updated_date or _today_iso(),
                source_type=row.source_type,
                source_path=row.source_path,
                section=row.section,
            )
            chunks = chunk_document(
                doc_obj,
                chunk_size_tokens=self._settings.rag_chunk_tokens,
                chunk_overlap_tokens=self._settings.rag_chunk_overlap_tokens,
            )
            return {
                **self._serialize_doc(row),
                "extracted_content": row.content_text,
                "estimated_tokens": estimate_tokens(row.content_text),
                "estimated_chunks": len(chunks),
            }

    def update_metadata(
        self,
        *,
        actor_user_id: str,
        doc_id: str,
        title: str | None = None,
        url: str | None = None,
        category: str | None = None,
        section: str | None = None,
        content: str | None = None,
    ) -> dict[str, Any]:
        if url is not None and not is_route_allowed(url):
            raise AppError("Target URL cannot reference private routes.", status_code=400, code="blocked_route")
        with self._session_factory() as db:
            row = db.get(RagDocumentModel, doc_id)
            if row is None:
                raise AppError(f"Document '{doc_id}' not found.", status_code=404, code="document_not_found")
            changes: dict[str, Any] = {}
            if title is not None and title.strip():
                row.title = title.strip()[:200]
                changes["title"] = row.title
            if url is not None and url.strip():
                row.url = url.strip()[:300]
                changes["url"] = row.url
            if category is not None and category.strip():
                row.category = category.strip()[:64]
                changes["category"] = row.category
            if section is not None and section.strip():
                row.section = section.strip()[:120]
                changes["section"] = row.section
            if content is not None and content.strip():
                row.content_text = redact_sensitive_patterns(normalize_text(content))
                changes["content_updated"] = True
            row.updated_date = _today_iso()
            row.updated_at = _utcnow()
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="edit_metadata",
                target_type="document",
                target_id=doc_id,
                details=changes,
            )
            db.commit()
            return self._serialize_doc(row)

    def approve_document(self, *, actor_user_id: str, doc_id: str) -> dict[str, Any]:
        with self._session_factory() as db:
            row = db.get(RagDocumentModel, doc_id)
            if row is None:
                raise AppError(f"Document '{doc_id}' not found.", status_code=404, code="document_not_found")
            row.status = "approved"
            row.approved_by = actor_user_id
            row.approved_at = _utcnow()
            row.updated_at = _utcnow()
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="approve",
                target_type="document",
                target_id=doc_id,
                details={"title": row.title},
            )
            db.commit()
            return self._serialize_doc(row)

    def _index_single_row(self, row: RagDocumentModel) -> int:
        if self._vector_store is None:
            raise AppError("Vector store is unavailable.", status_code=503, code="vector_store_unavailable")
        # Remove old chunks first so stale content never lingers after edits
        self._vector_store.delete_document(row.id)
        doc_obj = SourceDocument(
            document_id=row.id,
            page_title=row.title,
            url=row.url,
            category=row.category,
            content=row.content_text,
            updated_date=row.updated_date or _today_iso(),
            source_type=row.source_type,
            source_path=row.source_path,
            section=row.section,
        )
        chunks = chunk_document(
            doc_obj,
            chunk_size_tokens=self._settings.rag_chunk_tokens,
            chunk_overlap_tokens=self._settings.rag_chunk_overlap_tokens,
        )
        if chunks:
            self._vector_store.sync_chunks(chunks, prune_missing_documents=False)
        return len(chunks)

    def publish_document(self, *, actor_user_id: str, doc_id: str) -> dict[str, Any]:
        with self._session_factory() as db:
            row = db.get(RagDocumentModel, doc_id)
            if row is None:
                raise AppError(f"Document '{doc_id}' not found.", status_code=404, code="document_not_found")
            if row.status not in ("approved", "published"):
                raise AppError(
                    "Document must be explicitly approved before publishing to the public chatbot.",
                    status_code=409,
                    code="approval_required",
                )
            chunk_count = self._index_single_row(row)
            row.status = "published"
            row.chunk_count = chunk_count
            row.published_at = _utcnow()
            row.updated_at = _utcnow()
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="publish",
                target_type="document",
                target_id=doc_id,
                details={"title": row.title, "chunks_indexed": chunk_count},
            )
            db.commit()
            return self._serialize_doc(row)

    def reindex_document(self, *, actor_user_id: str, doc_id: str) -> dict[str, Any]:
        with self._session_factory() as db:
            row = db.get(RagDocumentModel, doc_id)
            if row is None:
                raise AppError(f"Document '{doc_id}' not found.", status_code=404, code="document_not_found")
            if row.status != "published":
                raise AppError(
                    "Only published documents can be re-indexed into the public chatbot.",
                    status_code=409,
                    code="document_not_published",
                )
            chunk_count = self._index_single_row(row)
            row.chunk_count = chunk_count
            row.updated_at = _utcnow()
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="reindex",
                target_type="document",
                target_id=doc_id,
                details={"chunks_indexed": chunk_count},
            )
            db.commit()
            return self._serialize_doc(row)

    def delete_document(self, *, actor_user_id: str, doc_id: str) -> dict[str, Any]:
        removed_chunks = 0
        if self._vector_store is not None:
            removed_chunks = self._vector_store.delete_document(doc_id)
        with self._session_factory() as db:
            row = db.get(RagDocumentModel, doc_id)
            deleted_db = row is not None
            title = row.title if row else doc_id
            if row is not None:
                db.delete(row)
            if not deleted_db and removed_chunks == 0:
                raise AppError(f"Document '{doc_id}' not found.", status_code=404, code="document_not_found")
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="delete",
                target_type="document",
                target_id=doc_id,
                details={"title": title, "removed_chunks": removed_chunks},
            )
            db.commit()
        return {"deleted": True, "document_id": doc_id, "removed_chunks": removed_chunks}

    def update_live_fees(self, *, actor_user_id: str, fees: list[dict[str, Any]]) -> dict[str, Any]:
        """Update authoritative live fee schedule, purge old fee chunks, and re-index ChromaDB immediately."""
        doc_id = "school-live-fee-schedule"
        now = _utcnow()
        lines = [
            f"- **{f['label']}:** Rs. {int(f['annualFee']):,}/year (Term x3: Rs. {int(f['termFee']):,}, Books & Kit: Rs. {int(f['kitFee']):,})"
            for f in fees
        ]
        content = (
            "## Current Verified KalviNet Academy Annual Fee Structure (INR)\n\n"
            + "\n".join(lines)
            + f"\n\nTerm-wise (3 installments) and zero-cost monthly UPI/EMI plans are available. Last updated: {now.isoformat()}."
        )
        with self._session_factory() as db:
            row = db.get(RagDocumentModel, doc_id)
            if row is None:
                row = RagDocumentModel(
                    id=doc_id,
                    title="Current Grade-Wise Annual INR Fee Structure (Live)",
                    url="/admissions/fees",
                    category="live_fee_schedule",
                    section="Live Fee Schedule",
                    source_type="manual",
                    source_path="admin_live_fees",
                    content_text=content,
                    status="published",
                    updated_date=_today_iso(),
                    created_by=actor_user_id,
                    approved_by=actor_user_id,
                    approved_at=now,
                    published_at=now,
                    created_at=now,
                    updated_at=now,
                )
                db.add(row)
            else:
                row.content_text = content
                row.status = "published"
                row.updated_date = _today_iso()
                row.approved_by = actor_user_id
                row.approved_at = now
                row.published_at = now
                row.updated_at = now

            chunks_indexed = 0
            if self._vector_store is not None:
                chunks_indexed = self._index_single_row(row)
            row.chunk_count = chunks_indexed
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="update_fees",
                target_type="document",
                target_id=doc_id,
                details={"bands": len(fees), "chunks_indexed": chunks_indexed},
            )
            db.commit()
            return {**self._serialize_doc(row), "fees": fees, "chunks_indexed": chunks_indexed}

    def trigger_sync(self, *, actor_user_id: str, reset: bool = False) -> dict[str, Any]:
        if self._vector_store is None:
            raise AppError("Vector store is unavailable.", status_code=503, code="vector_store_unavailable")

        job_id = f"sync-{uuid.uuid4().hex[:10]}"
        started_at = _utcnow()
        errors: list[str] = []

        with self._session_factory() as db:
            published_rows = db.scalars(
                select(RagDocumentModel).where(RagDocumentModel.status == "published")
            ).all()
            extra_docs = [
                SourceDocument(
                    document_id=r.id,
                    page_title=r.title,
                    url=r.url,
                    category=r.category,
                    content=r.content_text,
                    updated_date=r.updated_date or _today_iso(),
                    source_type=r.source_type,
                    source_path=r.source_path,
                    section=r.section,
                )
                for r in published_rows
            ]

        try:
            report = ingest_knowledge_sources(
                store=self._vector_store,
                source_root=self._source_root,
                docs_dir=self._approved_docs_dir,
                extra_documents=extra_docs,
                chunk_size_tokens=self._settings.rag_chunk_tokens,
                chunk_overlap_tokens=self._settings.rag_chunk_overlap_tokens,
                reset=reset,
            )
            status = "completed"
            stats = report.sync_stats
        except Exception as exc:
            status = "failed"
            errors.append(str(exc))
            stats = None
            report = None

        finished_at = _utcnow()
        with self._session_factory() as db:
            job = RagSyncJobModel(
                id=job_id,
                status=status,
                started_by=actor_user_id,
                documents_processed=report.documents_loaded if report else 0,
                chunks_added=stats.added if stats else 0,
                chunks_updated=stats.updated if stats else 0,
                chunks_skipped=stats.skipped_duplicates if stats else 0,
                chunks_removed=stats.removed_stale if stats else 0,
                errors_json=json.dumps(errors),
                started_at=started_at,
                finished_at=finished_at,
            )
            db.add(job)
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="sync",
                target_type="collection",
                target_id=self._vector_store.collection_name,
                details={
                    "job_id": job_id,
                    "status": status,
                    "reset": reset,
                    "added": job.chunks_added,
                    "updated": job.chunks_updated,
                    "skipped": job.chunks_skipped,
                    "removed": job.chunks_removed,
                    "errors": errors,
                },
            )
            db.commit()

        return {
            "job_id": job_id,
            "status": status,
            "documents_processed": report.documents_loaded if report else 0,
            "chunks_added": stats.added if stats else 0,
            "chunks_updated": stats.updated if stats else 0,
            "chunks_skipped": stats.skipped_duplicates if stats else 0,
            "chunks_removed": stats.removed_stale if stats else 0,
            "total_chunks": self._vector_store.count(),
            "errors": errors,
            "started_at": started_at.isoformat(),
            "finished_at": finished_at.isoformat(),
        }

    def test_query(self, *, query: str, top_k: int = 5, category: str | None = None) -> dict[str, Any]:
        if self._vector_store is None:
            raise AppError("Vector store is unavailable.", status_code=503, code="vector_store_unavailable")
        retriever = RAGRetriever(
            self._vector_store,
            default_top_k=top_k,
            min_relevance_score=self._settings.rag_min_relevance_score,
            enable_rerank=self._settings.rag_enable_rerank,
        )
        metadata_filter = {"category": category} if category else None
        result = retriever.retrieve(query, top_k=top_k, metadata_filter=metadata_filter, use_auto_filter=category is None)
        return {
            "query": query,
            "insufficient_context": result.insufficient_context,
            "applied_filter": result.applied_filter,
            "hits": [
                {
                    "chunk_id": h.chunk_id,
                    "score": h.score,
                    "content": h.content,
                    "metadata": h.metadata,
                }
                for h in result.hits
            ],
            "citations": [c.model_dump() for c in result.citations],
            "formatted_context_preview": result.formatted_context,
        }

    def record_unanswered(self, *, question: str, intent: str, language: str) -> None:
        redacted = redact_sensitive_patterns(normalize_text(question))[:1000]
        if not redacted:
            return
        with self._session_factory() as db:
            db.add(
                UnansweredQuestionModel(
                    id=f"uq-{uuid.uuid4().hex[:10]}",
                    question_redacted=redacted,
                    intent=intent,
                    language=language,
                    resolved=False,
                    created_at=_utcnow(),
                )
            )
            db.commit()

    def list_unanswered(self) -> list[dict[str, Any]]:
        with self._session_factory() as db:
            rows = db.scalars(
                select(UnansweredQuestionModel).order_by(desc(UnansweredQuestionModel.created_at)).limit(100)
            ).all()
            return [
                {
                    "id": r.id,
                    "question": r.question_redacted,
                    "intent": r.intent,
                    "language": r.language,
                    "resolved": r.resolved,
                    "resolution_note": r.resolution_note,
                    "created_at": r.created_at.isoformat(),
                }
                for r in rows
            ]

    def resolve_unanswered(self, *, actor_user_id: str, item_id: str, resolution_note: str | None = None) -> dict[str, Any]:
        with self._session_factory() as db:
            row = db.get(UnansweredQuestionModel, item_id)
            if row is None:
                raise AppError(f"Unanswered question '{item_id}' not found.", status_code=404, code="not_found")
            row.resolved = True
            row.resolution_note = (resolution_note or "").strip()[:500] or "Reviewed by admin"
            self._audit(
                db,
                actor_user_id=actor_user_id,
                action="review_unanswered",
                target_type="unanswered_question",
                target_id=item_id,
                details={"resolved": True},
            )
            db.commit()
            return {
                "id": row.id,
                "resolved": row.resolved,
                "resolution_note": row.resolution_note,
            }

    def list_redacted_feedback(self) -> list[dict[str, Any]]:
        with self._session_factory() as db:
            rows = db.scalars(
                select(FeedbackModel).order_by(desc(FeedbackModel.created_at)).limit(100)
            ).all()
            return [
                {
                    "feedback_id": r.id,
                    "rating": r.rating,
                    "comment_redacted": redact_sensitive_patterns(r.comment or "") if r.comment else "",
                    "message_id": r.message_id,
                    "created_at": r.created_at.isoformat(),
                }
                for r in rows
            ]

    def list_audit_logs(self) -> list[dict[str, Any]]:
        with self._session_factory() as db:
            rows = db.scalars(
                select(RagAuditLogModel).order_by(desc(RagAuditLogModel.created_at)).limit(150)
            ).all()
            return [
                {
                    "id": r.id,
                    "actor_user_id": r.actor_user_id,
                    "action": r.action,
                    "target_type": r.target_type,
                    "target_id": r.target_id,
                    "details": json.loads(r.details_json or "{}"),
                    "created_at": r.created_at.isoformat(),
                }
                for r in rows
            ]
