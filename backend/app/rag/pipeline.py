"""End-to-end reusable RAG ingestion pipeline for KalviNet Academy."""

from dataclasses import dataclass
from pathlib import Path

from app.rag.chunker import SourceDocument, chunk_document
from app.rag.extractors import (
    extract_approved_pdf_and_text_docs,
    extract_approved_react_sources,
)
from app.rag.vector_store import PersistentChromaStore, SyncStats


@dataclass(frozen=True)
class IngestionReport:
    documents_loaded: int
    chunks_generated: int
    sync_stats: SyncStats
    collection_total_chunks: int
    persist_dir: str
    collection_name: str
    embedding_backend: str
    embedding_model: str


def ingest_knowledge_sources(
    *,
    store: PersistentChromaStore,
    source_root: Path,
    docs_dir: Path | None = None,
    extra_documents: list[SourceDocument] | None = None,
    chunk_size_tokens: int = 600,
    chunk_overlap_tokens: int = 100,
    reset: bool = False,
    embedding_backend: str = "",
    embedding_model: str = "",
) -> IngestionReport:
    """Extract, normalize, chunk, hash, deduplicate, and persist all approved sources into ChromaDB."""
    if reset:
        store.reset()

    documents: list[SourceDocument] = []
    documents.extend(extract_approved_react_sources(source_root))
    if docs_dir is not None:
        documents.extend(extract_approved_pdf_and_text_docs(docs_dir))
    if extra_documents:
        documents.extend(extra_documents)

    all_chunks = []
    active_doc_ids: set[str] = set()
    for doc in documents:
        active_doc_ids.add(doc.document_id)
        doc_chunks = chunk_document(
            doc,
            chunk_size_tokens=chunk_size_tokens,
            chunk_overlap_tokens=chunk_overlap_tokens,
        )
        all_chunks.extend(doc_chunks)

    stats = store.sync_chunks(
        all_chunks,
        prune_missing_documents=True,
        active_document_ids=active_doc_ids,
    )

    return IngestionReport(
        documents_loaded=len(documents),
        chunks_generated=len(all_chunks),
        sync_stats=stats,
        collection_total_chunks=store.count(),
        persist_dir=str(store.persist_dir),
        collection_name=store.collection_name,
        embedding_backend=embedding_backend,
        embedding_model=embedding_model,
    )
