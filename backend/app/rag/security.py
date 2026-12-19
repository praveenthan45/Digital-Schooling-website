"""Strict allowlist/denylist rules ensuring private or confidential data is never indexed."""

from pathlib import Path
import re

# Private / internal paths that MUST NEVER enter ChromaDB
BLOCKED_PATH_SEGMENTS = (
    "dashboards",
    "dashboard",
    "lms",
    "admin",
    "studentdashboard",
    "parentdashboard",
    "teacherdashboard",
    "admindashboard",
    "dashboardsdata",
    "lmsdata",
    "navigation.js",
    "demoauthcontext",
    "enrollpage",
    "schoolloginmodal",
    "node_modules",
    ".git",
    ".env",
    "__pycache__",
    ".venv",
    "unpublished",
    "draft",
    "private",
    "secret",
    "credentials",
    "kalvi_memory",
    "conversations",
    "user_preferences",
    "message_feedback",
    ".sqlite",
    "mysql",
)

# Public routes explicitly forbidden from indexing
BLOCKED_ROUTE_PREFIXES = (
    "/dashboard",
    "/student",
    "/parent",
    "/teacher",
    "/admin",
    "/lms",
    "/login",
    "/signin",
    "/auth",
    "/portal",
)

# Sensitive content patterns redacted before chunking
SECRET_REDACTION_PATTERNS = (
    (re.compile(r"\bsk-[A-Za-z0-9_-]{16,}\b"), "[REDACTED_API_KEY]"),
    (re.compile(r"\bAIza[0-9A-Za-z_-]{20,}\b"), "[REDACTED_API_KEY]"),
    (re.compile(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b"), "[REDACTED_ID]"),
    (re.compile(r"(?i)(bearer\s+)[A-Za-z0-9._\-]{16,}"), r"\1[REDACTED_TOKEN]"),
)


def is_path_allowed(path: str | Path) -> bool:
    """Return False if a file path matches any private, internal, or credential rule."""
    normalized = str(path).replace("\\", "/").lower()
    parts = [p for p in normalized.split("/") if p]
    for blocked in BLOCKED_PATH_SEGMENTS:
        if any(blocked == part or blocked in part for part in parts):
            return False
    return True


def is_route_allowed(url_or_route: str) -> bool:
    """Return False if a route targets private dashboards, auth portals, or LMS screens."""
    lower = (url_or_route or "").strip().lower()
    for prefix in BLOCKED_ROUTE_PREFIXES:
        if lower == prefix or lower.startswith(f"{prefix}/") or lower.startswith(f"{prefix}?"):
            return False
    return True


def redact_sensitive_patterns(text: str) -> str:
    """Scrub accidental tokens, keys, or 12-digit ID numbers before storing in ChromaDB."""
    cleaned = text
    for pattern, replacement in SECRET_REDACTION_PATTERNS:
        cleaned = pattern.sub(replacement, cleaned)
    return cleaned
