"""Optional error monitoring integration (Sentry) with strict PII/secret redaction."""

import logging

from app.core.config import Settings
from app.core.logging_utils import redact_log_text

logger = logging.getLogger("kalvi_ai.monitoring")


def _scrub_sentry_event(event: dict, _hint: dict) -> dict:
    """Remove potential API keys, tokens, or Aadhaar-like IDs before sending telemetry."""
    message = event.get("message")
    if isinstance(message, str):
        event["message"] = redact_log_text(message)
    req = event.get("request")
    if isinstance(req, dict):
        headers = req.get("headers")
        if isinstance(headers, dict):
            for key in list(headers.keys()):
                if key.lower() in ("authorization", "cookie", "x-api-key"):
                    headers[key] = "[REDACTED]"
    return event


def init_error_monitoring(settings: Settings) -> bool:
    """Initialize Sentry only when SENTRY_DSN is set and sentry-sdk is installed."""
    dsn = (settings.sentry_dsn or "").strip()
    if not dsn or dsn.startswith("your-"):
        return False

    try:
        import sentry_sdk

        sentry_sdk.init(
            dsn=dsn,
            environment=settings.app_env,
            release=settings.app_version,
            send_default_pii=False,
            traces_sample_rate=0.1 if settings.app_env == "production" else 0.0,
            before_send=_scrub_sentry_event,
        )
        logger.info("Sentry error monitoring initialized (PII scrubbing enabled).")
        return True
    except ImportError:
        logger.warning("SENTRY_DSN is configured, but sentry-sdk is not installed.")
        return False
