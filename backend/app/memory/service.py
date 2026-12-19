"""Unified conversation memory separating ephemeral guest chats from MySQL/SQLAlchemy authenticated history."""

from datetime import datetime, timedelta, timezone
import json
from threading import Lock
import uuid
from sqlalchemy import delete, select
from sqlalchemy.orm import sessionmaker

from app.core.exceptions import ConversationNotFoundError
from app.db.models import ConversationModel, FeedbackModel, MessageModel, UnansweredQuestionModel, UserPreferenceModel
from app.memory.summarizer import build_short_term_window_and_summary
from app.providers.base import ProviderMessage
from app.schemas.ai import (
    ChatMode,
    CitationItem,
    FeedbackRating,
    FeedbackResponse,
    IntentCategory,
    ResolvedMode,
    SourceReference,
    StoredMessage,
)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _to_stored_message(row: MessageModel) -> StoredMessage:
    citations_raw = json.loads(row.citations_json or "[]")
    sg_raw = json.loads(row.scrapegraph_sources_json or "[]")
    return StoredMessage(
        id=row.id,
        role="assistant" if row.role == "assistant" else "user",
        content=row.content,
        detected_mode=row.detected_mode,  # type: ignore[arg-type]
        citations=[CitationItem(**c) for c in citations_raw],
        scrapegraph_sources=[SourceReference(**s) for s in sg_raw],
        created_at=row.created_at,
    )


class ConversationMemoryService:
    """Manages temporary guest sessions (RAM + TTL) and authenticated persistent sessions (SQLAlchemy/MySQL)."""

    def __init__(
        self,
        *,
        session_factory: sessionmaker,
        retention_days: int = 90,
        guest_ttl_minutes: int = 60,
        short_term_limit: int = 6,
        max_summary_chars: int = 800,
    ) -> None:
        self._session_factory = session_factory
        self._retention_days = retention_days
        self._guest_ttl = timedelta(minutes=guest_ttl_minutes)
        self._short_term_limit = short_term_limit
        self._max_summary_chars = max_summary_chars

        # Guest-only ephemeral memory (never written to DB or disk)
        self._guest_lock = Lock()
        self._guest_conversations: dict[str, dict] = {}
        self._guest_feedback: list[FeedbackResponse] = []

    def _purge_expired_guests_locked(self) -> None:
        now = _utcnow()
        expired = [cid for cid, rec in self._guest_conversations.items() if rec["expires_at"] <= now]
        for cid in expired:
            del self._guest_conversations[cid]

    def _new_retention_expiry(self) -> datetime:
        return _utcnow() + timedelta(days=self._retention_days)

    def create(
        self,
        *,
        title: str = "New Conversation",
        mode: ChatMode = "auto",
        owner_user_id: str | None = None,
    ) -> dict:
        now = _utcnow()
        conv_id = f"conv-{uuid.uuid4().hex[:12]}"
        clean_title = (title or "New Conversation").strip()[:140] or "New Conversation"

        if not owner_user_id:
            with self._guest_lock:
                self._purge_expired_guests_locked()
                record = {
                    "conversation_id": conv_id,
                    "title": clean_title,
                    "mode": mode,
                    "context_summary": "",
                    "messages": [],
                    "is_guest": True,
                    "created_at": now,
                    "updated_at": now,
                    "expires_at": now + self._guest_ttl,
                }
                self._guest_conversations[conv_id] = record
                return {**record, "messages": []}

        expires_at = self._new_retention_expiry()
        with self._session_factory() as db:
            row = ConversationModel(
                id=conv_id,
                owner_user_id=owner_user_id,
                title=clean_title,
                mode=mode,
                context_summary="",
                message_count=0,
                created_at=now,
                updated_at=now,
                expires_at=expires_at,
            )
            db.add(row)
            db.commit()
            return {
                "conversation_id": row.id,
                "title": row.title,
                "mode": row.mode,
                "context_summary": row.context_summary,
                "messages": [],
                "is_guest": False,
                "created_at": row.created_at,
                "updated_at": row.updated_at,
                "expires_at": row.expires_at,
            }

    def list_for_user(self, owner_user_id: str) -> list[dict]:
        """List only conversations owned by the authenticated user (never guest or foreign users)."""
        now = _utcnow()
        with self._session_factory() as db:
            stmt = (
                select(ConversationModel)
                .where(ConversationModel.owner_user_id == owner_user_id)
                .order_by(ConversationModel.updated_at.desc())
            )
            rows = db.scalars(stmt).all()
            result = []
            for row in rows:
                exp = row.expires_at
                if exp is not None:
                    exp_aware = exp if exp.tzinfo else exp.replace(tzinfo=timezone.utc)
                    if exp_aware <= now:
                        continue
                result.append(
                    {
                        "conversation_id": row.id,
                        "title": row.title,
                        "mode": row.mode,
                        "message_count": row.message_count,
                        "created_at": row.created_at,
                        "updated_at": row.updated_at,
                        "expires_at": row.expires_at,
                    }
                )
            return result

    def get(self, conversation_id: str, *, owner_user_id: str | None = None) -> dict:
        if not owner_user_id:
            with self._guest_lock:
                self._purge_expired_guests_locked()
                rec = self._guest_conversations.get(conversation_id)
                if rec is None:
                    raise ConversationNotFoundError(conversation_id)
                return {**rec, "messages": list(rec["messages"])}

        with self._session_factory() as db:
            stmt = select(ConversationModel).where(
                ConversationModel.id == conversation_id,
                ConversationModel.owner_user_id == owner_user_id,
            )
            row = db.scalars(stmt).first()
            if row is None:
                raise ConversationNotFoundError(conversation_id)
            if row.expires_at is not None:
                exp_aware = row.expires_at if row.expires_at.tzinfo else row.expires_at.replace(tzinfo=timezone.utc)
                if exp_aware <= _utcnow():
                    db.delete(row)
                    db.commit()
                    raise ConversationNotFoundError(conversation_id)
            messages = [_to_stored_message(m) for m in row.messages]
            return {
                "conversation_id": row.id,
                "title": row.title,
                "mode": row.mode,
                "context_summary": row.context_summary,
                "messages": messages,
                "is_guest": False,
                "created_at": row.created_at,
                "updated_at": row.updated_at,
                "expires_at": row.expires_at,
            }

    def get_or_create(
        self,
        conversation_id: str | None,
        *,
        title_hint: str,
        mode: ChatMode,
        owner_user_id: str | None = None,
    ) -> dict:
        if conversation_id:
            if not owner_user_id:
                with self._guest_lock:
                    self._purge_expired_guests_locked()
                    existing = self._guest_conversations.get(conversation_id)
                    if existing is not None:
                        return {**existing, "messages": list(existing["messages"])}
            else:
                # Strict ownership check: if an authenticated user passes another user's ID, fail with 404!
                with self._session_factory() as db:
                    row = db.scalars(
                        select(ConversationModel).where(ConversationModel.id == conversation_id)
                    ).first()
                    if row is not None:
                        if row.owner_user_id != owner_user_id:
                            raise ConversationNotFoundError(conversation_id)
                        return {
                            "conversation_id": row.id,
                            "title": row.title,
                            "mode": row.mode,
                            "context_summary": row.context_summary,
                            "messages": [_to_stored_message(m) for m in row.messages],
                            "is_guest": False,
                            "created_at": row.created_at,
                            "updated_at": row.updated_at,
                            "expires_at": row.expires_at,
                        }
        return self.create(
            title=title_hint[:60].strip() or "New Conversation",
            mode=mode,
            owner_user_id=owner_user_id,
        )

    def rename(self, conversation_id: str, *, title: str, owner_user_id: str) -> dict:
        clean_title = title.strip()[:140]
        if not clean_title:
            raise ValueError("Conversation title cannot be empty.")
        with self._session_factory() as db:
            row = db.scalars(
                select(ConversationModel).where(
                    ConversationModel.id == conversation_id,
                    ConversationModel.owner_user_id == owner_user_id,
                )
            ).first()
            if row is None:
                raise ConversationNotFoundError(conversation_id)
            row.title = clean_title
            row.updated_at = _utcnow()
            db.commit()
            return self.get(conversation_id, owner_user_id=owner_user_id)

    def append_turn(
        self,
        conversation_id: str,
        *,
        user_content: str,
        assistant_content: str,
        detected_mode: ResolvedMode,
        citations: list[CitationItem],
        scrapegraph_sources: list[SourceReference],
        intent: IntentCategory | None = None,
        owner_user_id: str | None = None,
    ) -> str:
        now = _utcnow()
        user_msg_id = f"msg-{uuid.uuid4().hex[:10]}"
        assistant_msg_id = f"msg-{uuid.uuid4().hex[:10]}"

        if not owner_user_id:
            with self._guest_lock:
                self._purge_expired_guests_locked()
                rec = self._guest_conversations.get(conversation_id)
                if rec is None:
                    raise ConversationNotFoundError(conversation_id)
                if rec["title"] == "New Conversation" and user_content:
                    rec["title"] = user_content[:60].strip()
                rec["messages"].extend(
                    [
                        StoredMessage(id=user_msg_id, role="user", content=user_content, created_at=now),
                        StoredMessage(
                            id=assistant_msg_id,
                            role="assistant",
                            content=assistant_content,
                            detected_mode=detected_mode,
                            citations=citations,
                            scrapegraph_sources=scrapegraph_sources,
                            created_at=now,
                        ),
                    ]
                )
                pm = [ProviderMessage(role=m.role, content=m.content) for m in rec["messages"]]
                summary, _ = build_short_term_window_and_summary(
                    pm,
                    existing_summary=rec.get("context_summary", ""),
                    short_term_limit=self._short_term_limit,
                    max_summary_chars=self._max_summary_chars,
                )
                rec["context_summary"] = summary
                rec["updated_at"] = now
                rec["expires_at"] = now + self._guest_ttl
            return assistant_msg_id

        with self._session_factory() as db:
            row = db.scalars(
                select(ConversationModel).where(
                    ConversationModel.id == conversation_id,
                    ConversationModel.owner_user_id == owner_user_id,
                )
            ).first()
            if row is None:
                raise ConversationNotFoundError(conversation_id)

            if row.title == "New Conversation" and user_content:
                row.title = user_content[:60].strip()

            db.add(
                MessageModel(
                    id=user_msg_id,
                    conversation_id=row.id,
                    owner_user_id=owner_user_id,
                    role="user",
                    content=user_content,
                    intent=intent,
                    created_at=now,
                )
            )
            db.add(
                MessageModel(
                    id=assistant_msg_id,
                    conversation_id=row.id,
                    owner_user_id=owner_user_id,
                    role="assistant",
                    content=assistant_content,
                    intent=intent,
                    detected_mode=detected_mode,
                    citations_json=json.dumps([c.model_dump() for c in citations], ensure_ascii=False),
                    scrapegraph_sources_json=json.dumps(
                        [s.model_dump() for s in scrapegraph_sources], ensure_ascii=False
                    ),
                    created_at=now + timedelta(microseconds=1),
                )
            )
            db.flush()

            all_msgs = db.scalars(
                select(MessageModel)
                .where(MessageModel.conversation_id == row.id)
                .order_by(MessageModel.created_at)
            ).all()
            pm = [ProviderMessage(role=m.role, content=m.content) for m in all_msgs]
            summary, _ = build_short_term_window_and_summary(
                pm,
                existing_summary=row.context_summary,
                short_term_limit=self._short_term_limit,
                max_summary_chars=self._max_summary_chars,
            )
            row.context_summary = summary
            row.message_count = len(all_msgs)
            row.updated_at = now
            row.expires_at = self._new_retention_expiry()
            db.commit()
        return assistant_msg_id

    def delete(self, conversation_id: str, *, owner_user_id: str | None = None) -> bool:
        if not owner_user_id:
            with self._guest_lock:
                self._purge_expired_guests_locked()
                if conversation_id not in self._guest_conversations:
                    raise ConversationNotFoundError(conversation_id)
                del self._guest_conversations[conversation_id]
            return True

        with self._session_factory() as db:
            row = db.scalars(
                select(ConversationModel).where(
                    ConversationModel.id == conversation_id,
                    ConversationModel.owner_user_id == owner_user_id,
                )
            ).first()
            if row is None:
                raise ConversationNotFoundError(conversation_id)
            db.delete(row)
            db.commit()
        return True

    def delete_all_for_user(self, owner_user_id: str) -> int:
        with self._session_factory() as db:
            stmt = delete(ConversationModel).where(ConversationModel.owner_user_id == owner_user_id)
            result = db.execute(stmt)
            db.commit()
            return int(result.rowcount or 0)

    def purge_expired(self) -> int:
        """Delete expired guest conversations (RAM) and expired persisted conversations (DB)."""
        now = _utcnow()
        guest_removed = 0
        with self._guest_lock:
            before = len(self._guest_conversations)
            self._purge_expired_guests_locked()
            guest_removed = before - len(self._guest_conversations)

        with self._session_factory() as db:
            stmt = delete(ConversationModel).where(
                ConversationModel.expires_at.is_not(None),
                ConversationModel.expires_at <= now,
            )
            result = db.execute(stmt)
            db.commit()
            return guest_removed + int(result.rowcount or 0)

    def add_feedback(
        self,
        *,
        conversation_id: str,
        message_id: str,
        rating: FeedbackRating,
        comment: str | None = None,
        owner_user_id: str | None = None,
    ) -> FeedbackResponse:
        fb_id = f"fb-{uuid.uuid4().hex[:10]}"
        now = _utcnow()

        if not owner_user_id:
            entry = FeedbackResponse(
                feedback_id=fb_id,
                conversation_id=conversation_id,
                message_id=message_id,
                rating=rating,
                recorded_at=now,
            )
            with self._guest_lock:
                self._guest_feedback.append(entry)
            return entry

        with self._session_factory() as db:
            # Verify ownership before storing feedback against a persisted conversation
            conv = db.scalars(
                select(ConversationModel).where(
                    ConversationModel.id == conversation_id,
                    ConversationModel.owner_user_id == owner_user_id,
                )
            ).first()
            if conv is None:
                raise ConversationNotFoundError(conversation_id)
            db.add(
                FeedbackModel(
                    id=fb_id,
                    conversation_id=conversation_id,
                    message_id=message_id,
                    owner_user_id=owner_user_id,
                    rating=rating,
                    comment=comment,
                    created_at=now,
                )
            )
            db.commit()
        return FeedbackResponse(
            feedback_id=fb_id,
            conversation_id=conversation_id,
            message_id=message_id,
            rating=rating,
            recorded_at=now,
        )

    def get_preferences(self, owner_user_id: str) -> dict:
        with self._session_factory() as db:
            row = db.get(UserPreferenceModel, owner_user_id)
            if row is None:
                return {
                    "preferred_language": "auto",
                    "grade_level": None,
                    "preferred_subjects": [],
                    "default_learning_mode": "auto",
                    "updated_at": None,
                }
            return {
                "preferred_language": row.preferred_language,
                "grade_level": row.grade_level,
                "preferred_subjects": json.loads(row.preferred_subjects_json or "[]"),
                "default_learning_mode": row.default_learning_mode,
                "updated_at": row.updated_at,
            }

    def upsert_preferences(
        self,
        owner_user_id: str,
        *,
        preferred_language: str = "auto",
        grade_level: str | None = None,
        preferred_subjects: list[str] | None = None,
        default_learning_mode: str = "auto",
    ) -> dict:
        now = _utcnow()
        subjects = list(dict.fromkeys(s.strip().lower() for s in (preferred_subjects or []) if s.strip()))[:10]
        with self._session_factory() as db:
            row = db.get(UserPreferenceModel, owner_user_id)
            if row is None:
                row = UserPreferenceModel(
                    user_id=owner_user_id,
                    preferred_language=preferred_language,
                    grade_level=grade_level,
                    preferred_subjects_json=json.dumps(subjects),
                    default_learning_mode=default_learning_mode,
                    updated_at=now,
                )
                db.add(row)
            else:
                row.preferred_language = preferred_language
                row.grade_level = grade_level
                row.preferred_subjects_json = json.dumps(subjects)
                row.default_learning_mode = default_learning_mode
                row.updated_at = now
            db.commit()
            return self.get_preferences(owner_user_id)

    def delete_preferences(self, owner_user_id: str) -> bool:
        with self._session_factory() as db:
            row = db.get(UserPreferenceModel, owner_user_id)
            if row is None:
                return False
            db.delete(row)
            db.commit()
            return True

    def record_unanswered(self, *, question: str, intent: str, language: str) -> None:
        from app.rag.chunker import normalize_text
        from app.rag.security import redact_sensitive_patterns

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
