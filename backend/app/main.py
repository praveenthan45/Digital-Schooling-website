"""FastAPI entrypoint configuring CORS, structured error handling, and Kalvi AI routes."""

import logging
from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.admin_routes import router as admin_rag_router
from app.api.routes import router as ai_router
from app.core.config import get_settings
from app.core.exceptions import AppError, RateLimitExceededError
from app.core.logging_utils import SensitiveDataRedactionFilter
from app.core.monitoring import init_error_monitoring
from app.schemas.ai import ErrorResponse


def create_app() -> FastAPI:
    settings = get_settings()
    logging.basicConfig(
        level=getattr(logging, settings.log_level.upper(), logging.INFO),
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )
    redaction_filter = SensitiveDataRedactionFilter()
    root_logger = logging.getLogger()
    if not any(isinstance(f, SensitiveDataRedactionFilter) for f in root_logger.filters):
        root_logger.addFilter(redaction_filter)
    for handler in root_logger.handlers:
        if not any(isinstance(f, SensitiveDataRedactionFilter) for f in handler.filters):
            handler.addFilter(redaction_filter)

    init_error_monitoring(settings)

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Kalvi AI dual-purpose backend for KalviNet Academy (RAG + LLM + ScrapeGraphAI).",
        docs_url="/api/ai/docs" if settings.app_env != "production" else None,
        openapi_url="/api/ai/openapi.json" if settings.app_env != "production" else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        headers = {}
        if isinstance(exc, RateLimitExceededError):
            headers["Retry-After"] = str(exc.retry_after_seconds)
        body = ErrorResponse(code=exc.code, message=exc.message, details=exc.details)
        return JSONResponse(status_code=exc.status_code, content=body.model_dump(), headers=headers)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
        body = ErrorResponse(
            code="validation_error",
            message="Request payload validation failed.",
            details={"errors": jsonable_encoder(exc.errors())},
        )
        return JSONResponse(status_code=422, content=body.model_dump())

    @app.exception_handler(Exception)
    async def handle_unexpected_error(_request: Request, exc: Exception) -> JSONResponse:
        logging.getLogger("kalvi_ai").exception("Unhandled backend exception: %s", exc)
        body = ErrorResponse(
            code="internal_server_error",
            message="An unexpected server error occurred.",
            details={},
        )
        return JSONResponse(status_code=500, content=body.model_dump())

    app.include_router(ai_router)
    app.include_router(admin_rag_router)
    return app


app = create_app()
