# Production FastAPI backend container for Kalvi AI (RAG + LLM + ScrapeGraphAI)
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Create non-root runtime user
RUN groupadd --system appuser && useradd --system --gid appuser --home-dir /app appuser

COPY backend/requirements.txt ./requirements.txt
RUN pip install --upgrade pip && pip install -r requirements.txt

COPY backend/app ./app
COPY backend/scripts ./scripts
COPY backend/data/approved_docs ./data/approved_docs
# Copy approved public React source files only (read-only knowledge sync source)
COPY src/config ./website_src/src/config
COPY src/mockData ./website_src/src/mockData
COPY src/pages/AboutPage.jsx ./website_src/src/pages/AboutPage.jsx
COPY src/pages/ContactPage.jsx ./website_src/src/pages/ContactPage.jsx

RUN mkdir -p /app/data/chroma /app/data/approved_docs \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/ai/health', timeout=5)" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--proxy-headers"]
