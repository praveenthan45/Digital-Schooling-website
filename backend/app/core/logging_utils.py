"""Sensitive-data redaction filter for all Python application logs."""

import logging
import re

LOG_REDACTION_PATTERNS = (
    (re.compile(r"\bsk-[A-Za-z0-9_-]{12,}\b"), "[REDACTED_API_KEY]"),
    (re.compile(r"\bAIza[0-9A-Za-z_-]{16,}\b"), "[REDACTED_API_KEY]"),
    (re.compile(r"(?i)(bearer\s+)[A-Za-z0-9._\-]{12,}"), r"\1[REDACTED_TOKEN]"),
    (re.compile(r"(?i)(api[_-]?key[=:]\s*['\"]?)[A-Za-z0-9._\-]{8,}"), r"\1[REDACTED_KEY]"),
    (re.compile(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b"), "[REDACTED_ID]"),
)


def redact_log_text(text: str) -> str:
    cleaned = str(text or "")
    for pattern, replacement in LOG_REDACTION_PATTERNS:
        cleaned = pattern.sub(replacement, cleaned)
    return cleaned


class SensitiveDataRedactionFilter(logging.Filter):
    """Logging filter scrubbing credentials, JWT bearer tokens, and Aadhaar-like IDs."""

    def filter(self, record: logging.LogRecord) -> bool:
        try:
            formatted = record.getMessage()
            redacted = redact_log_text(formatted)
            if redacted != formatted:
                record.msg = redacted
                record.args = ()
        except Exception:
            pass
        return True
