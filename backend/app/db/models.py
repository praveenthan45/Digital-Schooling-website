"""Separate MySQL-compatible ORM entities for conversations, messages, preferences, and feedback.

Privacy design: zero unnecessary child PII (no name, phone, email, DOB, Aadhaar, or address columns).
"""

from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class ConversationModel(Base):
    __tablename__ = "conversations"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    owner_user_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(160), nullable=False, default="New Conversation")
    mode: Mapped[str] = mapped_column(String(24), nullable=False, default="auto")
    context_summary: Mapped[str] = mapped_column(Text, nullable=False, default="")
    message_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)

    messages: Mapped[list["MessageModel"]] = relationship(
        back_populates="conversation",
        cascade="all, delete-orphan",
        order_by="MessageModel.created_at",
    )
    feedback_items: Mapped[list["FeedbackModel"]] = relationship(
        back_populates="conversation",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        Index("ix_conversations_owner_updated", "owner_user_id", "updated_at"),
    )


class MessageModel(Base):
    __tablename__ = "messages"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    conversation_id: Mapped[str] = mapped_column(
        String(64),
        ForeignKey("conversations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    owner_user_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    role: Mapped[str] = mapped_column(String(16), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    intent: Mapped[str | None] = mapped_column(String(40), nullable=True)
    detected_mode: Mapped[str | None] = mapped_column(String(24), nullable=True)
    citations_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    scrapegraph_sources_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow)

    conversation: Mapped[ConversationModel] = relationship(back_populates="messages")


class UserPreferenceModel(Base):
    __tablename__ = "user_preferences"

    # Only opaque server-authenticated user ID + optional non-PII learning preferences
    user_id: Mapped[str] = mapped_column(String(128), primary_key=True)
    preferred_language: Mapped[str] = mapped_column(String(20), nullable=False, default="auto")
    grade_level: Mapped[str | None] = mapped_column(String(40), nullable=True)
    preferred_subjects_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    default_learning_mode: Mapped[str] = mapped_column(String(24), nullable=False, default="auto")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow)


class FeedbackModel(Base):
    __tablename__ = "message_feedback"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    conversation_id: Mapped[str] = mapped_column(
        String(64),
        ForeignKey("conversations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    message_id: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    owner_user_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    rating: Mapped[str] = mapped_column(String(8), nullable=False)
    comment: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow)

    conversation: Mapped[ConversationModel] = relationship(back_populates="feedback_items")


class RagDocumentModel(Base):
    """Managed knowledge documents requiring explicit approval -> publish before ChromaDB indexing."""

    __tablename__ = "rag_documents"

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    url: Mapped[str] = mapped_column(String(300), nullable=False, default="/documents")
    category: Mapped[str] = mapped_column(String(64), nullable=False, default="approved_documents")
    section: Mapped[str] = mapped_column(String(120), nullable=False, default="Approved Knowledge")
    source_type: Mapped[str] = mapped_column(String(32), nullable=False, default="manual")
    source_path: Mapped[str] = mapped_column(String(300), nullable=False, default="")
    content_text: Mapped[str] = mapped_column(Text, nullable=False, default="")
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="draft", index=True)
    chunk_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    updated_date: Mapped[str] = mapped_column(String(32), nullable=False, default="")
    created_by: Mapped[str] = mapped_column(String(128), nullable=False, default="system")
    approved_by: Mapped[str | None] = mapped_column(String(128), nullable=True)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow)


class RagAuditLogModel(Base):
    """Immutable audit log of administrator knowledge-base changes."""

    __tablename__ = "rag_audit_logs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    actor_user_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    action: Mapped[str] = mapped_column(String(48), nullable=False, index=True)
    target_type: Mapped[str] = mapped_column(String(40), nullable=False)
    target_id: Mapped[str] = mapped_column(String(128), nullable=False)
    details_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow, index=True)


class UnansweredQuestionModel(Base):
    """PII-redacted log of school-specific questions the RAG pipeline could not answer confidently."""

    __tablename__ = "unanswered_questions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    question_redacted: Mapped[str] = mapped_column(Text, nullable=False)
    intent: Mapped[str] = mapped_column(String(40), nullable=False, default="SCHOOL_INFORMATION")
    language: Mapped[str] = mapped_column(String(20), nullable=False, default="english")
    resolved: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, index=True)
    resolution_note: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow, index=True)


class RagSyncJobModel(Base):
    """Tracks website/document synchronization runs, counts, timestamps, and errors."""

    __tablename__ = "rag_sync_jobs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="running")
    started_by: Mapped[str] = mapped_column(String(128), nullable=False)
    documents_processed: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    chunks_added: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    chunks_updated: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    chunks_skipped: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    chunks_removed: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    errors_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=_utcnow)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
