"""Pydantic v2 models for request validation and structured API responses."""

from datetime import datetime, timezone
import ipaddress
from typing import Any, Literal
from urllib.parse import urlparse
from pydantic import BaseModel, Field, field_validator


ChatMode = Literal["auto", "school", "learning"]
ResolvedMode = Literal["school", "learning"]
IntentCategory = Literal[
    "SCHOOL_INFORMATION",
    "GENERAL_KNOWLEDGE",
    "ACADEMIC_LEARNING",
    "CURRICULUM_SPECIFIC",
    "MIXED_QUERY",
    "CLARIFICATION_REQUIRED",
    "SAFETY_SENSITIVE",
]
MessageRole = Literal["user", "assistant", "system"]
FeedbackRating = Literal["up", "down"]
LanguageTone = Literal["english", "tamil", "tanglish"]


class HistoryMessage(BaseModel):
    role: MessageRole
    content: str = Field(..., min_length=1, max_length=6000)


class CitationItem(BaseModel):
    id: str
    title: str
    route: str
    route_label: str
    score: float | None = None


class SourceReference(BaseModel):
    url: str
    title: str | None = None
    engine: str = "scrapegraphai"


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000, description="User query in English, Tamil, or Tanglish")
    mode: ChatMode = Field(default="auto")
    conversation_id: str | None = Field(default=None, max_length=100)
    history: list[HistoryMessage] = Field(default_factory=list, max_length=30)
    use_web_research: bool | None = Field(
        default=None,
        description="Optional flag to force or disable ScrapeGraphAI web extraction for general queries",
    )
    source_url: str | None = Field(
        default=None,
        max_length=500,
        description="Optional public webpage URL for ScrapeGraphAI SmartScraperGraph extraction",
    )
    grade_level: str | None = Field(
        default=None,
        max_length=40,
        description="Optional student grade level (e.g. LKG, Class 5, Class 10 SSLC, Class 12 HSC)",
    )
    teaching_mode: str | None = Field(
        default=None,
        max_length=40,
        description="Optional preferred teaching style (explain, step_by_step, quiz, hint_first, summary, revision_notes, flashcards, mistake_review)",
    )

    @field_validator("message")
    @classmethod
    def strip_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message cannot be empty or whitespace only.")
        return cleaned

    @field_validator("source_url")
    @classmethod
    def validate_source_url(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        url = value.strip()
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            raise ValueError("source_url must be a valid public http:// or https:// URL.")
        host = parsed.hostname.lower()
        if host in ("localhost", "localhost.localdomain") or host.endswith(".local") or host.endswith(".internal"):
            raise ValueError("Private or localhost source_url targets are not permitted.")
        try:
            ip = ipaddress.ip_address(host)
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
                raise ValueError("Private, loopback, or link-local IP URLs are not permitted.")
        except ValueError as exc:
            # Domain name (not an IP literal) -> allowed; re-raise our explicit IP rejection
            if "not permitted" in str(exc):
                raise
        return url


class ChatResponse(BaseModel):
    conversation_id: str
    message_id: str
    reply: str
    mode: ChatMode
    detected_mode: ResolvedMode
    intent: IntentCategory = "GENERAL_KNOWLEDGE"
    intent_confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    routing_reasoning: str | None = None
    subqueries: dict[str, str] | None = None
    subject_area: str | None = None
    grade_band: str | None = None
    teaching_mode: str | None = None
    verified_calculation: str | None = None
    time_sensitive_fallback: bool = False
    language_detected: LanguageTone
    provider: str
    model: str
    citations: list[CitationItem] = Field(default_factory=list)
    used_scrapegraph: bool = False
    scrapegraph_sources: list[SourceReference] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StoredMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    detected_mode: ResolvedMode | None = None
    citations: list[CitationItem] = Field(default_factory=list)
    scrapegraph_sources: list[SourceReference] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ConversationCreateRequest(BaseModel):
    title: str = Field(default="New Conversation", min_length=1, max_length=140)
    mode: ChatMode = Field(default="auto")


class ConversationUpdateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=140)


class ConversationSummaryItem(BaseModel):
    conversation_id: str
    title: str
    mode: ChatMode
    message_count: int = 0
    created_at: datetime
    updated_at: datetime
    expires_at: datetime | None = None


class ConversationResponse(BaseModel):
    conversation_id: str
    title: str
    mode: ChatMode
    context_summary: str = ""
    is_guest: bool = False
    messages: list[StoredMessage] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime
    expires_at: datetime | None = None


class ConversationDeleteResponse(BaseModel):
    deleted: bool
    conversation_id: str


class BulkDeleteResponse(BaseModel):
    deleted_count: int


class UserPreferenceRequest(BaseModel):
    preferred_language: Literal["auto", "english", "tamil", "tanglish"] = "auto"
    grade_level: str | None = Field(default=None, max_length=40)
    preferred_subjects: list[str] = Field(default_factory=list, max_length=10)
    default_learning_mode: ChatMode = "auto"


class UserPreferenceResponse(BaseModel):
    preferred_language: Literal["auto", "english", "tamil", "tanglish"] = "auto"
    grade_level: str | None = None
    preferred_subjects: list[str] = Field(default_factory=list)
    default_learning_mode: ChatMode = "auto"
    updated_at: datetime | None = None


class FeedbackRequest(BaseModel):
    conversation_id: str = Field(..., min_length=1, max_length=100)
    message_id: str = Field(..., min_length=1, max_length=100)
    rating: FeedbackRating
    comment: str | None = Field(default=None, max_length=1000)


class FeedbackResponse(BaseModel):
    feedback_id: str
    conversation_id: str
    message_id: str
    rating: FeedbackRating
    recorded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    app_name: str
    provider: str
    model: str
    embedding_model: str
    provider_configured: bool
    scrapegraph_enabled: bool
    scrapegraph_available: bool
    knowledge_chunks: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ErrorResponse(BaseModel):
    code: str
    message: str
    details: dict[str, Any] = Field(default_factory=dict)
