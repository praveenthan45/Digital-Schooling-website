"""Pluggable multilingual embedding engine for ChromaDB (OpenAI, Gemini, SentenceTransformers, or local fallback)."""

import asyncio
from collections.abc import Sequence
import hashlib
import math
import re
from typing import Any

from app.core.config import Settings
from app.providers.base import BaseAIProvider

MULTILINGUAL_TOKEN_RE = re.compile(r"[a-zA-Z0-9\u0B80-\u0BFF]+")
LOCAL_EMBED_DIM = 384


def _hash_embed_one(text: str, dim: int = LOCAL_EMBED_DIM) -> list[float]:
    """Deterministic multilingual hashed word + char-trigram vector (works offline for English & Tamil)."""
    vec = [0.0] * dim
    lower = text.lower()
    tokens = MULTILINGUAL_TOKEN_RE.findall(lower)
    features: list[tuple[str, float]] = []

    for tok in tokens:
        features.append((f"w:{tok}", 2.0))
        if len(tok) >= 3:
            for i in range(len(tok) - 2):
                features.append((f"c:{tok[i:i+3]}", 0.5))

    if not features:
        return vec

    for feat, weight in features:
        digest = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
        idx = int.from_bytes(digest[:4], "little") % dim
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        vec[idx] += sign * weight

    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]


class MultilingualEmbeddingService:
    """Unified embedding provider supporting OpenAI, Gemini, SentenceTransformers, and offline fallback."""

    def __init__(
        self,
        settings: Settings,
        provider: BaseAIProvider | None = None,
    ) -> None:
        self._settings = settings
        self._provider = provider
        self._st_model: Any = None
        self.active_backend, self.active_model = self._resolve_backend()

    def _resolve_backend(self) -> tuple[str, str]:
        choice = self._settings.rag_embedding_provider
        if choice == "local_multilingual":
            return "local_multilingual", "hashed-multilingual-v1"
        if choice == "sentence-transformers":
            return "sentence-transformers", self._settings.rag_embedding_model
        if choice in ("openai", "gemini"):
            if self._provider is not None and self._settings.is_provider_configured:
                return choice, self._settings.rag_embedding_model
            return "local_multilingual", "hashed-multilingual-v1"
        # "auto": prefer configured API provider embeddings, otherwise offline multilingual hash
        if self._provider is not None and self._settings.is_provider_configured:
            return self._settings.ai_provider, self._settings.ai_embedding_model
        return "local_multilingual", "hashed-multilingual-v1"

    def _embed_sentence_transformers(self, texts: Sequence[str]) -> list[list[float]]:
        if self._st_model is None:
            from sentence_transformers import SentenceTransformer

            self._st_model = SentenceTransformer(self.active_model)
        vectors = self._st_model.encode(list(texts), normalize_embeddings=True)
        return [vec.tolist() for vec in vectors]

    async def embed_async(self, texts: Sequence[str]) -> list[list[float]]:
        if not texts:
            return []
        if self.active_backend in ("openai", "gemini") and self._provider is not None:
            try:
                return await self._provider.embed(
                    list(texts),
                    timeout=min(self._settings.ai_request_timeout_seconds, 20.0),
                )
            except Exception:
                return [_hash_embed_one(t) for t in texts]
        if self.active_backend == "sentence-transformers":
            try:
                return await asyncio.to_thread(self._embed_sentence_transformers, texts)
            except Exception:
                return [_hash_embed_one(t) for t in texts]
        return [_hash_embed_one(t) for t in texts]

    def embed_sync(self, texts: Sequence[str]) -> list[list[float]]:
        if not texts:
            return []
        if self.active_backend == "local_multilingual":
            return [_hash_embed_one(t) for t in texts]
        if self.active_backend == "sentence-transformers":
            try:
                return self._embed_sentence_transformers(texts)
            except Exception:
                return [_hash_embed_one(t) for t in texts]
        try:
            return asyncio.run(self.embed_async(texts))
        except RuntimeError:
            return [_hash_embed_one(t) for t in texts]
