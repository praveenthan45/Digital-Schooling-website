"""Persistent ChromaDB vector store with duplicate detection and incremental sync."""

from dataclasses import dataclass
from pathlib import Path
from typing import Any
import chromadb

from app.rag.chunker import KnowledgeChunkRecord
from app.rag.embeddings import MultilingualEmbeddingService


@dataclass(frozen=True)
class SyncStats:
    total_chunks_seen: int = 0
    added: int = 0
    updated: int = 0
    skipped_duplicates: int = 0
    removed_stale: int = 0
    documents_indexed: int = 0


@dataclass(frozen=True)
class VectorSearchHit:
    chunk_id: str
    content: str
    metadata: dict[str, Any]
    score: float


class PersistentChromaStore:
    """Persistent ChromaDB collection wrapper supporting hash-based incremental updates."""

    def __init__(
        self,
        *,
        persist_dir: str | Path,
        collection_name: str,
        embedding_service: MultilingualEmbeddingService,
    ) -> None:
        self._persist_dir = Path(persist_dir)
        self._persist_dir.mkdir(parents=True, exist_ok=True)
        self._collection_name = collection_name
        self._embeddings = embedding_service
        self._client = chromadb.PersistentClient(path=str(self._persist_dir))
        self._collection = self._client.get_or_create_collection(
            name=self._collection_name,
            metadata={"hnsw:space": "cosine"},
        )

    @property
    def persist_dir(self) -> Path:
        return self._persist_dir

    @property
    def collection_name(self) -> str:
        return self._collection_name

    def count(self) -> int:
        return int(self._collection.count())

    def reset(self) -> None:
        self._client.delete_collection(self._collection_name)
        self._collection = self._client.get_or_create_collection(
            name=self._collection_name,
            metadata={"hnsw:space": "cosine"},
        )

    def _existing_index(self) -> dict[str, dict[str, Any]]:
        """Map existing chunk_id -> metadata for duplicate and stale-chunk detection."""
        total = self._collection.count()
        if total == 0:
            return {}
        data = self._collection.get(include=["metadatas"])
        ids = data.get("ids") or []
        metas = data.get("metadatas") or []
        return {cid: (meta or {}) for cid, meta in zip(ids, metas)}

    def sync_chunks(
        self,
        chunks: list[KnowledgeChunkRecord],
        *,
        prune_missing_documents: bool = True,
        active_document_ids: set[str] | None = None,
    ) -> SyncStats:
        """Incrementally upsert changed/new chunks, skip identical hashes, and prune stale entries."""
        existing = self._existing_index()
        existing_hashes = {
            meta.get("content_hash"): cid
            for cid, meta in existing.items()
            if meta.get("content_hash")
        }

        to_add_or_update: list[KnowledgeChunkRecord] = []
        incoming_ids: set[str] = set()
        seen_batch_hashes: set[str] = set()
        added = 0
        updated = 0
        skipped = 0

        for chunk in chunks:
            if chunk.content_hash in seen_batch_hashes:
                skipped += 1
                continue
            seen_batch_hashes.add(chunk.content_hash)
            incoming_ids.add(chunk.chunk_id)

            prev_meta = existing.get(chunk.chunk_id)
            if prev_meta is not None:
                if prev_meta.get("content_hash") == chunk.content_hash:
                    skipped += 1
                    continue
                updated += 1
                to_add_or_update.append(chunk)
            elif chunk.content_hash in existing_hashes:
                # Duplicate content already indexed under another chunk ID
                skipped += 1
                continue
            else:
                added += 1
                to_add_or_update.append(chunk)

        if to_add_or_update:
            texts = [c.content for c in to_add_or_update]
            vectors = self._embeddings.embed_sync(texts)
            self._collection.upsert(
                ids=[c.chunk_id for c in to_add_or_update],
                embeddings=vectors,
                documents=texts,
                metadatas=[c.metadata for c in to_add_or_update],
            )

        removed_stale = 0
        if prune_missing_documents:
            stale_ids = []
            for cid, meta in existing.items():
                doc_id = str(meta.get("document_id", ""))
                if active_document_ids is not None and doc_id in active_document_ids:
                    if cid not in incoming_ids:
                        stale_ids.append(cid)
                elif active_document_ids is not None and doc_id not in active_document_ids:
                    stale_ids.append(cid)
            if stale_ids:
                self._collection.delete(ids=stale_ids)
                removed_stale = len(stale_ids)

        all_metas = self._existing_index().values()
        doc_ids = {str(m.get("document_id", "")) for m in all_metas if m.get("document_id")}
        return SyncStats(
            total_chunks_seen=len(chunks),
            added=added,
            updated=updated,
            skipped_duplicates=skipped,
            removed_stale=removed_stale,
            documents_indexed=len(doc_ids),
        )

    def delete_document(self, document_id: str) -> int:
        """Delete every chunk belonging to a removed/outdated document_id."""
        data = self._collection.get(where={"document_id": document_id}, include=[])
        ids = data.get("ids") or []
        if ids:
            self._collection.delete(ids=ids)
        return len(ids)

    def list_documents(self) -> list[dict[str, Any]]:
        """Summarize unique indexed documents and chunk counts."""
        existing = self._existing_index()
        grouped: dict[str, dict[str, Any]] = {}
        for meta in existing.values():
            doc_id = str(meta.get("document_id", "unknown"))
            entry = grouped.setdefault(
                doc_id,
                {
                    "document_id": doc_id,
                    "page_title": meta.get("page_title", ""),
                    "url": meta.get("url", ""),
                    "category": meta.get("category", ""),
                    "updated_date": meta.get("updated_date", ""),
                    "source_type": meta.get("source_type", ""),
                    "chunks": 0,
                },
            )
            entry["chunks"] += 1
        return sorted(grouped.values(), key=lambda d: d["document_id"])

    def query(
        self,
        query_text: str,
        *,
        top_k: int = 5,
        where: dict[str, Any] | None = None,
    ) -> list[VectorSearchHit]:
        """Run semantic similarity search with optional ChromaDB metadata filtering."""
        total = self._collection.count()
        if total == 0:
            return []
        n_results = min(top_k, total)
        query_vec = self._embeddings.embed_sync([query_text])[0]
        kwargs: dict[str, Any] = {
            "query_embeddings": [query_vec],
            "n_results": n_results,
            "include": ["documents", "metadatas", "distances"],
        }
        if where:
            kwargs["where"] = where

        try:
            raw = self._collection.query(**kwargs)
        except Exception:
            return []

        ids = (raw.get("ids") or [[]])[0]
        docs = (raw.get("documents") or [[]])[0]
        metas = (raw.get("metadatas") or [[]])[0]
        distances = (raw.get("distances") or [[]])[0]

        hits: list[VectorSearchHit] = []
        for cid, doc_text, meta, dist in zip(ids, docs, metas, distances):
            # Chroma cosine distance in [0, 2]; convert to similarity score in [0, 1]
            similarity = max(0.0, min(1.0, 1.0 - float(dist)))
            hits.append(
                VectorSearchHit(
                    chunk_id=cid,
                    content=doc_text or "",
                    metadata=meta or {},
                    score=round(similarity, 4),
                )
            )
        return hits
