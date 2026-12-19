"""Controlled conversation summarization keeping LLM context bounded without losing key follow-up details."""

import re

from app.providers.base import ProviderMessage


def _compact_snippet(text: str, max_len: int = 120) -> str:
    cleaned = re.sub(r"\s+", " ", text or "").strip()
    if len(cleaned) <= max_len:
        return cleaned
    return cleaned[: max_len - 1].rstrip() + "…"


def build_short_term_window_and_summary(
    messages: list[ProviderMessage],
    *,
    existing_summary: str = "",
    short_term_limit: int = 6,
    max_summary_chars: int = 800,
) -> tuple[str, list[ProviderMessage]]:
    """Split history into a bounded rolling summary of older turns + verbatim short-term window."""
    if len(messages) <= short_term_limit:
        return existing_summary[:max_summary_chars], list(messages)

    older = messages[:-short_term_limit]
    recent = messages[-short_term_limit:]

    summary_parts: list[str] = []
    if existing_summary.strip():
        summary_parts.append(existing_summary.strip())

    for msg in older:
        prefix = "User" if msg.role == "user" else "Kalvi AI"
        snippet = _compact_snippet(msg.content, 110)
        line = f"- {prefix}: {snippet}"
        if line not in summary_parts:
            summary_parts.append(line)

    merged = "\n".join(summary_parts).strip()
    if len(merged) > max_summary_chars:
        # Keep the newest summarized context lines within the strict character budget
        kept: list[str] = []
        total = 0
        for line in reversed(summary_parts):
            cost = len(line) + 1
            if total + cost > max_summary_chars:
                break
            kept.append(line)
            total += cost
        merged = "\n".join(reversed(kept))

    return merged, recent
