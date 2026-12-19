"""Domain exceptions and uniform HTTP error responses for Kalvi AI."""


class AppError(Exception):
    """Base application error translated into structured JSON error payloads."""

    def __init__(
        self,
        message: str,
        *,
        status_code: int = 500,
        code: str = "internal_error",
        details: dict | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code
        self.details = details or {}


class ProviderConfigurationError(AppError):
    def __init__(self, message: str = "AI provider is not configured on the server.") -> None:
        super().__init__(message, status_code=503, code="provider_not_configured")


class ProviderTimeoutError(AppError):
    def __init__(self, message: str = "AI provider timed out while generating a response.") -> None:
        super().__init__(message, status_code=504, code="provider_timeout")


class ProviderUpstreamError(AppError):
    def __init__(self, message: str = "Upstream AI provider request failed.", details: dict | None = None) -> None:
        super().__init__(message, status_code=502, code="provider_upstream_error", details=details)


class RateLimitExceededError(AppError):
    def __init__(self, retry_after_seconds: int) -> None:
        super().__init__(
            f"Too many requests. Please wait {retry_after_seconds} seconds before trying again.",
            status_code=429,
            code="rate_limit_exceeded",
            details={"retry_after_seconds": retry_after_seconds},
        )
        self.retry_after_seconds = retry_after_seconds


class ConversationNotFoundError(AppError):
    def __init__(self, conversation_id: str) -> None:
        super().__init__(
            f"Conversation '{conversation_id}' was not found.",
            status_code=404,
            code="conversation_not_found",
            details={"conversation_id": conversation_id},
        )


class SafetyViolationError(AppError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=400, code="safety_policy_blocked")
