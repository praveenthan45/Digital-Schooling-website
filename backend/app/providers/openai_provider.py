"""OpenAI implementation of the common BaseAIProvider interface."""

import asyncio
from collections.abc import AsyncIterator
import httpx
from openai import APITimeoutError, AsyncOpenAI, OpenAIError

from app.core.exceptions import (
    ProviderConfigurationError,
    ProviderTimeoutError,
    ProviderUpstreamError,
)
from app.providers.base import BaseAIProvider, ProviderCompletion, ProviderMessage


class OpenAIProvider(BaseAIProvider):
    """OpenAI provider backed by AsyncOpenAI with configurable base URL and timeouts."""

    provider_name = "openai"

    def __init__(
        self,
        *,
        api_key: str,
        model_name: str,
        embedding_model: str,
        base_url: str | None = None,
    ) -> None:
        self._api_key = (api_key or "").strip()
        self.model_name = model_name
        self.embedding_model = embedding_model
        self._base_url = base_url

    def _get_client(self, timeout: float) -> AsyncOpenAI:
        if not self._api_key or self._api_key.startswith("your-"):
            raise ProviderConfigurationError(
                "AI_API_KEY is missing or placeholder. Set AI_API_KEY in backend/.env."
            )
        return AsyncOpenAI(
            api_key=self._api_key,
            base_url=self._base_url,
            timeout=httpx.Timeout(timeout),
        )

    @staticmethod
    def _build_messages(
        messages: list[ProviderMessage], system_instruction: str
    ) -> list[dict[str, str]]:
        payload = [{"role": "system", "content": system_instruction}]
        for msg in messages:
            payload.append({"role": msg.role, "content": msg.content})
        return payload

    async def generate(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> ProviderCompletion:
        client = self._get_client(timeout)
        try:
            response = await asyncio.wait_for(
                client.chat.completions.create(
                    model=self.model_name,
                    messages=self._build_messages(messages, system_instruction),
                    temperature=temperature,
                    max_tokens=max_tokens,
                ),
                timeout=timeout,
            )
            content = (response.choices[0].message.content or "").strip()
            return ProviderCompletion(
                content=content,
                provider=self.provider_name,
                model=self.model_name,
            )
        except (TimeoutError, asyncio.TimeoutError, APITimeoutError) as exc:
            raise ProviderTimeoutError("OpenAI request timed out.") from exc
        except OpenAIError as exc:
            raise ProviderUpstreamError(f"OpenAI upstream error: {exc}") from exc
        finally:
            await client.close()

    async def stream(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> AsyncIterator[str]:
        client = self._get_client(timeout)
        try:
            stream_resp = await asyncio.wait_for(
                client.chat.completions.create(
                    model=self.model_name,
                    messages=self._build_messages(messages, system_instruction),
                    temperature=temperature,
                    max_tokens=max_tokens,
                    stream=True,
                ),
                timeout=timeout,
            )
            async for chunk in stream_resp:
                if not chunk.choices:
                    continue
                delta = chunk.choices[0].delta.content
                if delta:
                    yield delta
        except (TimeoutError, asyncio.TimeoutError, APITimeoutError) as exc:
            raise ProviderTimeoutError("OpenAI stream timed out.") from exc
        except OpenAIError as exc:
            raise ProviderUpstreamError(f"OpenAI streaming error: {exc}") from exc
        finally:
            await client.close()

    async def embed(
        self,
        texts: list[str],
        *,
        timeout: float,
    ) -> list[list[float]]:
        if not texts:
            return []
        client = self._get_client(timeout)
        try:
            response = await asyncio.wait_for(
                client.embeddings.create(model=self.embedding_model, input=texts),
                timeout=timeout,
            )
            return [item.embedding for item in response.data]
        except (TimeoutError, asyncio.TimeoutError, APITimeoutError) as exc:
            raise ProviderTimeoutError("OpenAI embedding request timed out.") from exc
        except OpenAIError as exc:
            raise ProviderUpstreamError(f"OpenAI embedding error: {exc}") from exc
        finally:
            await client.close()
