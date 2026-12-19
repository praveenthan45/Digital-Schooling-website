"""Reusable CLI command to ingest approved KalviNet Academy sources into persistent ChromaDB.

Usage (from backend/):
    .venv\\Scripts\\python.exe -m scripts.ingest_knowledge
    .venv\\Scripts\\python.exe -m scripts.ingest_knowledge --reset --verify-persistence
"""

import argparse
from dataclasses import asdict
import json
from pathlib import Path
import sys

# Allow direct execution as `python backend/scripts/ingest_knowledge.py`
BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.core.config import get_settings
from app.providers.factory import create_ai_provider
from app.rag.embeddings import MultilingualEmbeddingService
from app.rag.pipeline import ingest_knowledge_sources
from app.rag.vector_store import PersistentChromaStore


def main() -> int:
    parser = argparse.ArgumentParser(description="Ingest approved KalviNet Academy knowledge into ChromaDB.")
    parser.add_argument("--source-root", type=Path, default=None, help="Path to KalviNet React project root")
    parser.add_argument("--docs-dir", type=Path, default=None, help="Path to approved PDF/TXT/MD directory")
    parser.add_argument("--persist-dir", type=Path, default=None, help="ChromaDB persistence directory")
    parser.add_argument("--collection", type=str, default=None, help="ChromaDB collection name")
    parser.add_argument("--chunk-tokens", type=int, default=None, help="Chunk size in tokens (default: 600)")
    parser.add_argument("--overlap-tokens", type=int, default=None, help="Overlap size in tokens (default: 100)")
    parser.add_argument("--reset", action="store_true", help="Rebuild collection cleanly from scratch")
    parser.add_argument("--verify-persistence", action="store_true", help="Re-open ChromaDB client to confirm disk persistence")
    args = parser.parse_args()

    settings = get_settings()
    source_root = (args.source_root or (BACKEND_ROOT / settings.rag_source_root)).resolve()
    docs_dir = (args.docs_dir or (BACKEND_ROOT / settings.rag_approved_docs_dir)).resolve()
    persist_dir = (args.persist_dir or (BACKEND_ROOT / settings.chroma_persist_dir)).resolve()
    collection_name = args.collection or settings.chroma_collection_name
    chunk_tokens = args.chunk_tokens or settings.rag_chunk_tokens
    overlap_tokens = args.overlap_tokens if args.overlap_tokens is not None else settings.rag_chunk_overlap_tokens

    provider = create_ai_provider(settings) if settings.is_provider_configured else None
    embeddings = MultilingualEmbeddingService(settings, provider=provider)
    store = PersistentChromaStore(
        persist_dir=persist_dir,
        collection_name=collection_name,
        embedding_service=embeddings,
    )

    report = ingest_knowledge_sources(
        store=store,
        source_root=source_root,
        docs_dir=docs_dir,
        chunk_size_tokens=chunk_tokens,
        chunk_overlap_tokens=overlap_tokens,
        reset=args.reset,
        embedding_backend=embeddings.active_backend,
        embedding_model=embeddings.active_model,
    )

    payload = asdict(report)
    if args.verify_persistence:
        reopened = PersistentChromaStore(
            persist_dir=persist_dir,
            collection_name=collection_name,
            embedding_service=embeddings,
        )
        payload["persistence_verified"] = reopened.count() == report.collection_total_chunks
        payload["reopened_chunk_count"] = reopened.count()

    print(json.dumps(payload, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
