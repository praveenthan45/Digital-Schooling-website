"""Google Gemini implementation of the common BaseAIProvider interface."""

import json
from collections.abc import AsyncIterator
import httpx

from app.core.exceptions import (
    ProviderConfigurationError,
    ProviderTimeoutError,
    ProviderUpstreamError,
)
from app.providers.base import BaseAIProvider, ProviderCompletion, ProviderMessage

GEMINI_API_ROOT = "https://generativelanguage.googleapis.com/v1beta"


class GeminiProvider(BaseAIProvider):
    """Google Gemini provider communicating with the Generative Language REST API."""

    provider_name = "gemini"

    def __init__(
        self,
        *,
        api_key: str,
        model_name: str,
        embedding_model: str,
    ) -> None:
        self._api_key = (api_key or "").strip()
        self.model_name = model_name
        self.embedding_model = embedding_model

    def _require_key(self) -> str:
        if not self._api_key or self._api_key.startswith("your-"):
            raise ProviderConfigurationError(
                "AI_API_KEY is missing or placeholder for Gemini. Set AI_API_KEY in backend/.env."
            )
        return self._api_key

    @staticmethod
    def _build_payload(
        messages: list[ProviderMessage],
        system_instruction: str,
        temperature: float,
        max_tokens: int,
    ) -> dict:
        contents = []
        for msg in messages:
            role = "model" if msg.role == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": msg.content}]})
        return {
            "system_instruction": {"parts": [{"text": system_instruction}]},
            "contents": contents,
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens,
            },
        }

    @staticmethod
    def _extract_text(data: dict) -> str:
        candidates = data.get("candidates") or []
        if not candidates:
            return ""
        parts = candidates[0].get("content", {}).get("parts") or []
        return "".join(part.get("text", "") for part in parts)

    async def generate(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> ProviderCompletion:
        api_key = self._require_key()
        url = f"{GEMINI_API_ROOT}/models/{self.model_name}:generateContent"
        payload = self._build_payload(messages, system_instruction, temperature, max_tokens)

        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                response = await client.post(
                    url,
                    params={"key": api_key},
                    json=payload,
                )
        except httpx.TimeoutException as exc:
            raise ProviderTimeoutError("Gemini request timed out.") from exc
        except httpx.HTTPError as exc:
            raise ProviderUpstreamError(f"Gemini HTTP error: {exc}") from exc

        if response.status_code >= 400:
            raise ProviderUpstreamError(
                f"Gemini returned HTTP {response.status_code}",
                details={"body": response.text[:300]},
            )

        text = self._extract_text(response.json()).strip()
        return ProviderCompletion(
            content=text,
            provider=self.provider_name,
            model=self.model_name,
        )

    async def stream(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> AsyncIterator[str]:
        api_key = self._require_key()
        url = f"{GEMINI_API_ROOT}/models/{self.model_name}:streamGenerateContent"
        payload = self._build_payload(messages, system_instruction, temperature, max_tokens)

        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                async with client.stream(
                    "POST",
                    url,
                    params={"key": api_key, "alt": "sse"},
                    json=payload,
                ) as response:
                    if response.status_code >= 400:
                        body = await response.aread()
                        raise ProviderUpstreamError(
                            f"Gemini stream returned HTTP {response.status_code}",
                            details={"body": body.decode("utf-8", errors="replace")[:300]},
                        )
                    async for line in response.aiter_lines():
                        if not line or not line.startswith("data:"):
                            continue
                        raw = line[5:].strip()
                        if not raw or raw == "[DONE]":
                            continue
                        chunk = json.loads(raw)
                        delta = self._extract_text(chunk)
                        if delta:
                            yield delta
        except httpx.TimeoutException as exc:
            raise ProviderTimeoutError("Gemini stream timed out.") from exc
        except httpx.HTTPError as exc:
            raise ProviderUpstreamError(f"Gemini streaming error: {exc}") from exc

    async def embed(
        self,
        texts: list[str],
        *,
        timeout: float,
    ) -> list[list[float]]:
        if not texts:
            return []
        api_key = self._require_key()
        url = f"{GEMINI_API_ROOT}/models/{self.embedding_model}:embedContent"
        vectors: list[list[float]] = []

        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                for text in texts:
                    response = await client.post(
                        url,
                        params={"key": api_key},
                        json={"content": {"parts": [{"text": text}]}},
                    )
                    if response.status_code >= 400:
                        raise ProviderUpstreamError(
                            f"Gemini embed returned HTTP {response.status_code}"
                        )
                    vectors.append(response.json().get("embedding", {}).get("values", []))
        except httpx.TimeoutException as exc:
            raise ProviderTimeoutError("Gemini embedding request timed out.") from exc
        except httpx.HTTPError as exc:
            raise ProviderUpstreamError(f"Gemini embedding error: {exc}") from exc

        return vectors
