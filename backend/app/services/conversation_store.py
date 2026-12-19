"""In-memory conversation & feedback repository with bounded history context."""

from datetime import datetime, timezone
from threading import Lock
import uuid

from app.core.exceptions import ConversationNotFoundError
from app.schemas.ai import (
    ChatMode,
    CitationItem,
    FeedbackRating,
    FeedbackResponse,
    ResolvedMode,
    SourceReference,
    StoredMessage,
)


class ConversationStore:
    """Thread-safe conversation context and user feedback store."""

    def __init__(self) -> None:
        self._conversations: dict[str, dict] = {}
        self._feedback: list[FeedbackResponse] = []
        self._lock = Lock()

    def create(self, *, title: str = "New Conversation", mode: ChatMode = "auto") -> dict:
        now = datetime.now(timezone.utc)
        conv_id = f"conv-{uuid.uuid4().hex[:12]}"
        record = {
            "conversation_id": conv_id,
            "title": title.strip() or "New Conversation",
            "mode": mode,
            "messages": [],
            "created_at": now,
            "updated_at": now,
        }
        with self._lock:
            self._conversations[conv_id] = record
        return dict(record)

    def get(self, conversation_id: str) -> dict:
        with self._lock:
            record = self._conversations.get(conversation_id)
            if record is None:
                raise ConversationNotFoundError(conversation_id)
            return {
                **record,
                "messages": list(record["messages"]),
            }

    def get_or_create(self, conversation_id: str | None, *, title_hint: str, mode: ChatMode) -> dict:
        if conversation_id:
            with self._lock:
                existing = self._conversations.get(conversation_id)
                if existing is not None:
                    return {**existing, "messages": list(existing["messages"])}
        now = datetime.now(timezone.utc)
        conv_id = conversation_id or f"conv-{uuid.uuid4().hex[:12]}"
        record = {
            "conversation_id": conv_id,
            "title": title_hint[:60].strip() or "New Conversation",
            "mode": mode,
            "messages": [],
            "created_at": now,
            "updated_at": now,
        }
        with self._lock:
            self._conversations[conv_id] = record
        return {**record, "messages": []}

    def append_turn(
        self,
        conversation_id: str,
        *,
        user_content: str,
        assistant_content: str,
        detected_mode: ResolvedMode,
        citations: list[CitationItem],
        scrapegraph_sources: list[SourceReference],
    ) -> str:
        now = datetime.now(timezone.utc)
        user_msg = StoredMessage(
            id=f"msg-{uuid.uuid4().hex[:10]}",
            role="user",
            content=user_content,
            created_at=now,
        )
        assistant_msg_id = f"msg-{uuid.uuid4().hex[:10]}"
        assistant_msg = StoredMessage(
            id=assistant_msg_id,
            role="assistant",
            content=assistant_content,
            detected_mode=detected_mode,
            citations=citations,
            scrapegraph_sources=scrapegraph_sources,
            created_at=now,
        )
        with self._lock:
            record = self._conversations.get(conversation_id)
            if record is None:
                raise ConversationNotFoundError(conversation_id)
            if record["title"] == "New Conversation" and user_content:
                record["title"] = user_content[:60].strip()
            record["messages"].extend([user_msg, assistant_msg])
            record["updated_at"] = now
        return assistant_msg_id

    def delete(self, conversation_id: str) -> bool:
        with self._lock:
            if conversation_id not in self._conversations:
                raise ConversationNotFoundError(conversation_id)
            del self._conversations[conversation_id]
        return True

    def add_feedback(
        self,
        *,
        conversation_id: str,
        message_id: str,
        rating: FeedbackRating,
        comment: str | None = None,
    ) -> FeedbackResponse:
        entry = FeedbackResponse(
            feedback_id=f"fb-{uuid.uuid4().hex[:10]}",
            conversation_id=conversation_id,
            message_id=message_id,
            rating=rating,
        )
        with self._lock:
            self._feedback.append(entry)
        return entry

    def reset(self) -> None:
        with self._lock:
            self._conversations.clear()
            self._feedback.clear()
