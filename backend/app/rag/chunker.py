"""Text normalization, token estimation, SHA-256 hashing, and semantic-boundary chunking."""

from dataclasses import dataclass, field
import hashlib
import re
import unicodedata

TAMIL_UNICODE_RE = re.compile(r"[\u0B80-\u0BFF]")
WHITESPACE_RE = re.compile(r"[ \t\r\f\v]+")
MULTI_NEWLINE_RE = re.compile(r"\n{3,}")
SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?।])\s+(?=[A-Z0-9\u0B80-\u0BFF\"'(])")


@dataclass(frozen=True)
class SourceDocument:
    """Canonical representation of one approved knowledge source prior to chunking."""

    document_id: str
    page_title: str
    url: str
    category: str
    content: str
    updated_date: str
    source_type: str = "react_source"  # "react_source" | "html" | "pdf" | "text"
    source_path: str = ""
    section: str = "Overview"


@dataclass(frozen=True)
class KnowledgeChunkRecord:
    """One normalized, hashed, metadata-enriched chunk ready for ChromaDB."""

    chunk_id: str
    content: str
    content_hash: str
    metadata: dict[str, str | int] = field(default_factory=dict)


def normalize_text(raw: str) -> str:
    """Normalize Unicode (important for Tamil combining marks) and collapse noisy whitespace."""
    if not raw:
        return ""
    text = unicodedata.normalize("NFC", raw)
    text = text.replace("\u200b", "").replace("\ufeff", "").replace("\r\n", "\n").replace("\r", "\n")
    lines: list[str] = []
    for line in text.split("\n"):
        cleaned = WHITESPACE_RE.sub(" ", line).strip()
        if cleaned:
            lines.append(cleaned)
        elif lines and lines[-1] != "":
            lines.append("")
    normalized = "\n".join(lines).strip()
    return MULTI_NEWLINE_RE.sub("\n\n", normalized)


def compute_content_hash(text: str) -> str:
    """Return SHA-256 hex digest of normalized text for duplicate & change detection."""
    canonical = normalize_text(text).lower()
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def detect_chunk_language(text: str) -> str:
    tamil_chars = len(TAMIL_UNICODE_RE.findall(text))
    if tamil_chars == 0:
        return "en"
    total_alpha = sum(1 for ch in text if ch.isalpha()) or 1
    return "ta" if (tamil_chars / total_alpha) >= 0.35 else "bilingual"


def estimate_tokens(text: str) -> int:
    """Estimate token count using tiktoken when available, otherwise multilingual heuristic."""
    try:
        import tiktoken

        enc = tiktoken.get_encoding("cl100k_base")
        return len(enc.encode(text))
    except Exception:
        # Multilingual-safe approximation (~3.6 chars per token for English, denser for Tamil)
        words = text.split()
        tamil_chars = len(TAMIL_UNICODE_RE.findall(text))
        return max(1, int(len(words) * 1.3 + tamil_chars * 0.45))


def _split_by_headings_and_paragraphs(text: str, default_section: str) -> list[tuple[str, str]]:
    """Split text into (section_title, block_text) tuples preserving semantic boundaries."""
    sections: list[tuple[str, str]] = []
    current_section = default_section
    buffer: list[str] = []

    def flush() -> None:
        if buffer:
            joined = "\n".join(buffer).strip()
            if joined:
                sections.append((current_section, joined))
            buffer.clear()

    for block in text.split("\n\n"):
        lines = block.strip().split("\n")
        if not lines:
            continue
        first = lines[0].strip()
        if first.startswith("## ") or first.startswith("### ") or first.startswith("# "):
            flush()
            current_section = first.lstrip("#").strip()[:100] or default_section
            rest = "\n".join(lines[1:]).strip()
            if rest:
                buffer.append(rest)
        else:
            buffer.append(block.strip())
    flush()
    return sections


def _split_long_block(block: str, max_tokens: int) -> list[str]:
    """Sub-split oversized paragraphs along sentence or word boundaries."""
    if estimate_tokens(block) <= max_tokens:
        return [block]

    sentences = SENTENCE_SPLIT_RE.split(block)
    if len(sentences) <= 1:
        # Fall back to newline or word splits
        sentences = [ln for ln in block.split("\n") if ln.strip()]
    if len(sentences) <= 1:
        words = block.split()
        step = max(20, int(max_tokens / 1.35))
        return [" ".join(words[i : i + step]) for i in range(0, len(words), step)]

    pieces: list[str] = []
    current: list[str] = []
    current_tokens = 0
    for sent in sentences:
        st = estimate_tokens(sent)
        if current and current_tokens + st > max_tokens:
            pieces.append(" ".join(current).strip())
            current = [sent]
            current_tokens = st
        else:
            current.append(sent)
            current_tokens += st
    if current:
        pieces.append(" ".join(current).strip())
    return pieces


def _tail_overlap(text: str, overlap_tokens: int) -> str:
    """Take trailing words approximating `overlap_tokens` for chunk continuity."""
    if overlap_tokens <= 0:
        return ""
    words = text.split()
    keep_words = max(1, int(overlap_tokens / 1.3))
    if len(words) <= keep_words:
        return text
    return " ".join(words[-keep_words:])


def chunk_document(
    doc: SourceDocument,
    *,
    chunk_size_tokens: int = 600,
    chunk_overlap_tokens: int = 100,
) -> list[KnowledgeChunkRecord]:
    """Split a normalized SourceDocument into overlapping semantic chunks with full metadata."""
    normalized = normalize_text(doc.content)
    if not normalized:
        return []

    safe_overlap = min(chunk_overlap_tokens, max(0, chunk_size_tokens // 2))
    section_blocks = _split_by_headings_and_paragraphs(normalized, doc.section)
    chunks: list[KnowledgeChunkRecord] = []
    seen_hashes: set[str] = set()
    chunk_index = 0

    for section_title, section_text in section_blocks:
        units = _split_long_block(section_text, chunk_size_tokens)
        current_text = ""
        current_tokens = 0

        def emit_chunk(body: str) -> None:
            nonlocal chunk_index
            cleaned = normalize_text(body)
            if len(cleaned) < 25:
                return
            c_hash = compute_content_hash(cleaned)
            if c_hash in seen_hashes:
                return
            seen_hashes.add(c_hash)
            token_count = estimate_tokens(cleaned)
            chunk_id = f"{doc.document_id}::chunk-{chunk_index:04d}"
            chunk_index += 1
            chunks.append(
                KnowledgeChunkRecord(
                    chunk_id=chunk_id,
                    content=cleaned,
                    content_hash=c_hash,
                    metadata={
                        "document_id": doc.document_id,
                        "chunk_id": chunk_id,
                        "page_title": doc.page_title,
                        "url": doc.url,
                        "section": section_title,
                        "category": doc.category,
                        "updated_date": doc.updated_date,
                        "source_type": doc.source_type,
                        "source_path": doc.source_path,
                        "content_hash": c_hash,
                        "token_count": token_count,
                        "language": detect_chunk_language(cleaned),
                    },
                )
            )

        for unit in units:
            ut = estimate_tokens(unit)
            if current_text and current_tokens + ut > chunk_size_tokens:
                emit_chunk(current_text)
                overlap_seed = _tail_overlap(current_text, safe_overlap)
                current_text = f"{overlap_seed}\n{unit}".strip() if overlap_seed else unit
                current_tokens = estimate_tokens(current_text)
            else:
                current_text = f"{current_text}\n\n{unit}".strip() if current_text else unit
                current_tokens = estimate_tokens(current_text)

        if current_text:
            emit_chunk(current_text)

    return chunks
