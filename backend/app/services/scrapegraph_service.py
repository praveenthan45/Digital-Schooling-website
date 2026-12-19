"""ScrapeGraphAI integration (https://github.com/ScrapeGraphAI/Scrapegraph-ai.git)
for general-knowledge web lookup and educational URL content extraction.
"""

import asyncio
from dataclasses import dataclass, field
import importlib.util
import json
from typing import Any

from app.core.config import Settings
from app.schemas.ai import SourceReference


@dataclass
class ScrapeGraphResult:
    summary: str = ""
    sources: list[SourceReference] = field(default_factory=list)
    used: bool = False
    error: str | None = None


class ScrapeGraphService:
    """Runs ScrapeGraphAI SmartScraperGraph / SearchGraph with provider-agnostic env config."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    @staticmethod
    def is_package_installed() -> bool:
        return importlib.util.find_spec("scrapegraphai") is not None

    def _build_graph_config(self) -> dict[str, Any]:
        model_prefix = "openai" if self._settings.ai_provider == "openai" else "gemini"
        model_id = self._settings.ai_model_name
        if not model_id.startswith(f"{model_prefix}/"):
            model_id = f"{model_prefix}/{model_id}"

        config: dict[str, Any] = {
            "llm": {
                "api_key": self._settings.ai_api_key,
                "model": model_id,
                "temperature": self._settings.ai_temperature,
            },
            "verbose": False,
            "headless": self._settings.scrapegraph_headless,
            "max_results": self._settings.scrapegraph_max_results,
        }
        if self._settings.ai_base_url and self._settings.ai_provider == "openai":
            config["llm"]["base_url"] = self._settings.ai_base_url
        return config

    def _run_sync(self, query: str, source_url: str | None = None) -> tuple[Any, list[str]]:
        """Invoke ScrapeGraphAI graphs synchronously (executed in a worker thread)."""
        from scrapegraphai.graphs import SearchGraph, SmartScraperGraph

        config = self._build_graph_config()
        if source_url:
            graph = SmartScraperGraph(
                prompt=(
                    f"Extract accurate educational facts to answer this student/parent question clearly: {query}"
                ),
                source=source_url,
                config=config,
            )
            result = graph.run()
            return result, [source_url]

        graph = SearchGraph(
            prompt=(
                f"Find accurate, student-friendly educational facts and source references for: {query}"
            ),
            config=config,
        )
        result = graph.run()
        urls: list[str] = []
        considered = getattr(graph, "considered_urls", None)
        if isinstance(considered, list):
            urls = [str(u) for u in considered if isinstance(u, str)]
        return result, urls

    @staticmethod
    def _normalize_output(raw: Any, urls: list[str]) -> ScrapeGraphResult:
        if raw is None:
            return ScrapeGraphResult(used=False)

        sources = [SourceReference(url=u, engine="scrapegraphai") for u in urls[:5]]
        if isinstance(raw, dict):
            # Extract URLs nested inside ScrapeGraphAI output if present
            for key in ("sources", "urls", "links"):
                val = raw.get(key)
                if isinstance(val, list):
                    for item in val[:5]:
                        if isinstance(item, str) and item.startswith("http"):
                            sources.append(SourceReference(url=item, engine="scrapegraphai"))
            summary = json.dumps(raw, ensure_ascii=False, indent=2)
        else:
            summary = str(raw).strip()

        # Deduplicate sources by URL
        seen: set[str] = set()
        unique_sources: list[SourceReference] = []
        for src in sources:
            if src.url not in seen:
                seen.add(src.url)
                unique_sources.append(src)

        return ScrapeGraphResult(
            summary=summary[:3500],
            sources=unique_sources,
            used=bool(summary),
        )

    async def research(self, query: str, source_url: str | None = None) -> ScrapeGraphResult:
        """Run ScrapeGraphAI within configured timeout, failing gracefully if unavailable."""
        if not self._settings.scrapegraph_enabled or not self._settings.is_provider_configured:
            return ScrapeGraphResult(used=False)

        if not self.is_package_installed():
            return ScrapeGraphResult(
                used=False,
                error="scrapegraphai package not installed in Python environment.",
            )

        try:
            raw, urls = await asyncio.wait_for(
                asyncio.to_thread(self._run_sync, query, source_url),
                timeout=self._settings.scrapegraph_timeout_seconds,
            )
            return self._normalize_output(raw, urls)
        except asyncio.TimeoutError:
            return ScrapeGraphResult(used=False, error="ScrapeGraphAI research timed out.")
        except Exception as exc:
            return ScrapeGraphResult(used=False, error=f"ScrapeGraphAI fallback: {exc}")
