"""Verified KalviNet Academy school knowledge base and RAG retriever."""

from dataclasses import dataclass
import math
import re
from typing import Sequence

from app.providers.base import BaseAIProvider
from app.schemas.ai import CitationItem


@dataclass(frozen=True)
class KnowledgeChunk:
    id: str
    title: str
    route: str
    route_label: str
    keywords: tuple[str, ...]
    content: str


SCHOOL_CHUNKS: tuple[KnowledgeChunk, ...] = (
    KnowledgeChunk(
        id="rag-fees",
        title="Annual Tuition & Grade-Wise Fee Structure (INR)",
        route="/admissions/fees",
        route_label="View Fee Structure",
        keywords=("fee", "fees", "tuition", "cost", "inr", "price", "lkg", "ukg", "primary", "hsc", "sslc"),
        content=(
            "KalviNet Academy annual tuition bands (INR): Pre-Primary (LKG–UKG) Rs. 18,000/year; "
            "Primary (Classes 1–5) Rs. 21,000/year; Middle School (Classes 6–8) Rs. 24,000/year; "
            "High School SSLC (Classes 9–10) Rs. 27,000/year; Higher Secondary HSC (Classes 11–12) "
            "Rs. 32,000/year. Exact school-specific fees can vary slightly by partner school location on /find-school."
        ),
    ),
    KnowledgeChunk(
        id="rag-admissions",
        title="8-Step Admissions & Enrollment Workflow",
        route="/admissions",
        route_label="Admissions Checklist",
        keywords=("admission", "admissions", "enroll", "apply", "checklist", "login", "parent", "password", "tc"),
        content=(
            "Parents first create a Parent/Guardian profile via Enroll Now (/enroll) before applying to a school. "
            "After reviewing the Admissions Checklist (/admissions), families select a regional partner school, "
            "submit student & document details across the 8-step application form, and upon school approval, receive "
            "Student/Parent portal credentials via email for School Login."
        ),
    ),
    KnowledgeChunk(
        id="rag-curriculum",
        title="Tamil-Medium Samacheer Kalvi & HSC Streams",
        route="/academics",
        route_label="Explore Academics",
        keywords=("samacheer", "curriculum", "tamil", "medium", "hsc", "stream", "bio", "maths", "computer", "commerce"),
        content=(
            "KalviNet Academy follows the SCERT Tamil Nadu Samacheer Kalvi curriculum from LKG to Class 12. "
            "Primary instruction is delivered live in clear Tamil paired with standard English scientific and "
            "mathematical terminology. Class 11–12 HSC offers Bio-Mathematics, Computer Science, and Commerce & Accountancy streams."
        ),
    ),
    KnowledgeChunk(
        id="rag-find-school",
        title="South India Partner School Network & District Search",
        route="/find-school",
        route_label="Find a School",
        keywords=("find", "school", "south india", "tamil nadu", "chennai", "coimbatore", "madurai", "bengaluru", "hyderabad", "pincode", "district"),
        content=(
            "Families can search KalviNet partner digital schools across Tamil Nadu, Karnataka, Kerala, Andhra Pradesh, "
            "Telangana, and Puducherry by district, city, school name, or 6-digit PIN code using the Find School directory (/find-school)."
        ),
    ),
    KnowledgeChunk(
        id="rag-daily-schedule",
        title="IST Live Timings & Support Desk",
        route="/how-it-works",
        route_label="How It Works",
        keywords=("timing", "schedule", "ist", "live", "recorded", "class", "support", "contact", "doubt", "tutor"),
        content=(
            "Morning live interactive classes run in IST (9:00 AM – 1:15 PM depending on grade), followed by recorded "
            "HD lesson replays, adaptive afternoon practice, scheduled doubt-clearing sessions, and dedicated mentoring."
        ),
    ),
)


def _tokenize(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9\u0B80-\u0BFF]+", text.lower()))


def _cosine_similarity(a: Sequence[float], b: Sequence[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)


class SchoolKnowledgeBase:
    """Retrieves relevant KalviNet Academy chunks using lexical scoring and optional vector embeddings."""

    def __init__(self, chunks: tuple[KnowledgeChunk, ...] = SCHOOL_CHUNKS) -> None:
        self._chunks = chunks
        self._cached_embeddings: list[list[float]] | None = None
        self._cached_model: str | None = None

    @property
    def chunk_count(self) -> int:
        return len(self._chunks)

    def _lexical_scores(self, query: str) -> list[tuple[float, KnowledgeChunk]]:
        tokens = _tokenize(query)
        q_lower = query.lower()
        scored: list[tuple[float, KnowledgeChunk]] = []
        for chunk in self._chunks:
            score = 0.0
            for kw in chunk.keywords:
                if kw in q_lower:
                    score += 3.0
                elif kw in tokens:
                    score += 2.0
            content_tokens = _tokenize(chunk.title + " " + chunk.content)
            overlap = len(tokens & content_tokens)
            score += overlap * 0.5
            scored.append((score, chunk))
        return scored

    async def retrieve(
        self,
        query: str,
        *,
        top_k: int = 2,
        provider: BaseAIProvider | None = None,
        use_embeddings: bool = False,
        timeout: float = 10.0,
    ) -> list[tuple[KnowledgeChunk, float]]:
        lexical = self._lexical_scores(query)

        if use_embeddings and provider is not None:
            try:
                if (
                    self._cached_embeddings is None
                    or self._cached_model != provider.embedding_model
                ):
                    corpus = [f"{c.title}\n{c.content}" for c in self._chunks]
                    self._cached_embeddings = await provider.embed(corpus, timeout=timeout)
                    self._cached_model = provider.embedding_model

                query_vecs = await provider.embed([query], timeout=timeout)
                if query_vecs and self._cached_embeddings:
                    q_vec = query_vecs[0]
                    combined: list[tuple[float, KnowledgeChunk]] = []
                    for (lex_score, chunk), emb in zip(lexical, self._cached_embeddings):
                        sim = max(0.0, _cosine_similarity(q_vec, emb))
                        combined.append((lex_score + sim * 10.0, chunk))
                    combined.sort(key=lambda item: item[0], reverse=True)
                    return [(chunk, round(score, 3)) for score, chunk in combined[:top_k]]
            except Exception:
                # Fall back cleanly to lexical retrieval if embedding call fails
                pass

        lexical.sort(key=lambda item: item[0], reverse=True)
        selected = [(chunk, round(score, 3)) for score, chunk in lexical[:top_k] if score > 0]
        if not selected:
            return [(self._chunks[0], 0.5), (self._chunks[1], 0.5)][:top_k]
        return selected

    @staticmethod
    def to_citations(results: list[tuple[KnowledgeChunk, float]]) -> list[CitationItem]:
        return [
            CitationItem(
                id=chunk.id,
                title=chunk.title,
                route=chunk.route,
                route_label=chunk.route_label,
                score=score,
            )
            for chunk, score in results
        ]

    @staticmethod
    def format_context(results: list[tuple[KnowledgeChunk, float]]) -> str:
        return "\n\n".join(
            f"[{chunk.id}] {chunk.title} ({chunk.route}):\n{chunk.content}"
            for chunk, _score in results
        )
