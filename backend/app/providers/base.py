"""Common abstract provider interface for LLM chat, streaming, and embeddings."""

from abc import ABC, abstractmethod
from collections.abc import AsyncIterator
from dataclasses import dataclass


@dataclass(frozen=True)
class ProviderMessage:
    role: str  # "user" | "assistant"
    content: str


@dataclass(frozen=True)
class ProviderCompletion:
    content: str
    provider: str
    model: str


class BaseAIProvider(ABC):
    """Contract implemented by every AI model provider (OpenAI, Gemini, mocks)."""

    provider_name: str
    model_name: str
    embedding_model: str

    @abstractmethod
    async def generate(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> ProviderCompletion:
        """Generate a complete response from conversation messages."""

    @abstractmethod
    async def stream(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> AsyncIterator[str]:
        """Yield incremental text deltas for server-sent events streaming."""

    @abstractmethod
    async def embed(
        self,
        texts: list[str],
        *,
        timeout: float,
    ) -> list[list[float]]:
        """Return embedding vectors for input strings."""
