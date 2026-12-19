# Kalvi AI FastAPI Backend

Modular, provider-agnostic Python FastAPI backend powering **Kalvi AI** for KalviNet Academy (South Indian LKG–Class 12 Tamil-medium digital school).

See the root [README.md](../README.md) for the complete Docker Compose, Nginx HTTPS, backup, error-monitoring, and deployment guide.

## Key Modules
- `app/api/routes.py` — Public chatbot, SSE streaming, conversations, feedback, preferences, and health endpoints (`/api/ai/*`).
- `app/api/admin_routes.py` — RBAC-protected administrator knowledge-management endpoints (`/api/admin/rag/*`, requires `role == "admin"` JWT).
- `app/providers/` — `BaseAIProvider` separating `OpenAIProvider` and `GeminiProvider` from business logic.
- `app/rag/` — Security allowlist/denylist, React/HTML/PDF/TXT extractors, 600-token/100-overlap chunker, multilingual embeddings, persistent ChromaDB store, untrusted-data prompt framing, and hybrid reranker.
- `app/learning/` — 15 K–12 subjects, 5 grade bands, 9 teaching modes, secure AST calculator, and time-sensitive live-info guardrails.
- `app/memory/` & `app/db/` — Ephemeral guest TTL memory, MySQL-ready SQLAlchemy entities (`conversations`, `messages`, `user_preferences`, `message_feedback`, `rag_documents`, `rag_audit_logs`, `unanswered_questions`, `rag_sync_jobs`), and bounded summarization.
- `app/core/monitoring.py` & `app/core/usage_monitor.py` — Optional PII-scrubbed Sentry error monitoring and daily request/spend limits.
- `app/services/scrapegraph_service.py` — `ScrapeGraphAI` (`SmartScraperGraph` / `SearchGraph`) integration for optional live general-knowledge research.

## Quick Commands
```powershell
copy backend\.env.example backend\.env
backend\.venv\Scripts\python.exe backend\scripts\ingest_knowledge.py --verify-persistence
backend\.venv\Scripts\python.exe -m pytest backend\tests -v
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```
