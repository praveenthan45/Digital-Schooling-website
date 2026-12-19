# KalviNet Academy & Kalvi AI

South Indian Tamil-first digital schooling platform (LKG to Class 12, Tamil Nadu Samacheer Kalvi) powered by a React + Vite frontend and a modular Python FastAPI AI backend (**Kalvi AI**) featuring persistent ChromaDB RAG, 7-intent routing, K–12 educational intelligence, optional ScrapeGraphAI web lookup, MySQL-ready conversation memory, and an RBAC-protected Admin Knowledge Management dashboard (`/admin/kalvi-ai`).

> **Deployment Status:** All production configs, Dockerfiles, Nginx HTTPS templates, backup scripts, and automated tests are prepared in this repository. **No live production deployment has been performed yet.** Until real AI API keys, JWT secrets, TLS certificates, and MySQL credentials are configured, the frontend operates cleanly in clearly labelled **Simulated Preview** mode and backend tests run against mocked providers.

---

## Project Structure

```text
.
├── src/                         # React + Vite + Tailwind CSS frontend
│   ├── components/interactive/  # KalviAiWidget, Markdown/KaTeX renderer
│   ├── components/dashboard/    # KalviAiKnowledgeManager (/admin/kalvi-ai)
│   └── services/kalviAiService.js
├── backend/                     # Python FastAPI backend (Kalvi AI)
│   ├── app/
│   │   ├── api/                 # Public (/api/ai/*) & Admin RBAC (/api/admin/rag/*)
│   │   ├── admin/               # Safe upload, draft->approve->publish, audit trail
│   │   ├── core/                # Config, auth (JWT), rate limit, monitoring, usage caps
│   │   ├── db/                  # MySQL-compatible SQLAlchemy ORM models
│   │   ├── learning/            # 15 subjects, AST calculator, grade pedagogy
│   │   ├── memory/              # Ephemeral guest TTL + bounded summary + persistence
│   │   ├── providers/           # Common BaseAIProvider (OpenAI / Gemini)
│   │   ├── rag/                 # Extractors, chunker, embeddings, persistent ChromaDB
│   │   └── services/            # 7-intent router, safety, ScrapeGraphAI, chat service
│   ├── data/approved_docs/      # Approved PDF/TXT/MD source documents
│   ├── scripts/ingest_knowledge.py
│   ├── tests/                   # Unit, integration, security & RAG accuracy tests
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── deploy/
│   ├── nginx/kalvinet.conf      # SPA + /api proxy + SSE unbuffered streaming + TLS template
│   ├── nginx/certs/             # Production TLS certs (gitignored)
│   └── scripts/
│       ├── backup.sh            # Linux ChromaDB + SQLite + optional MySQL backup
│       ├── backup_windows.ps1   # Windows ChromaDB + SQLite backup
│       └── sync_knowledge.sh    # Cron-ready incremental RAG sync
├── Dockerfile.frontend
├── docker-compose.yml
├── .env.example                 # Public Vite env template (NO SECRETS)
└── .gitignore
```

---

## 1. Security & Secrets Rules

- **Never put secrets in `VITE_*` variables or commit `.env` files.** `VITE_*` variables are embedded directly into public browser bundles.
- Keep `AI_API_KEY`, `AUTH_JWT_SECRET`, `DATABASE_URL`, and `SENTRY_DSN` strictly inside `backend/.env` (or your cloud secret manager).
- `.gitignore` excludes `.env`, `backend/.env`, `*.pem`/`*.key`/`*.crt`, `backend/data/chroma/`, `backend/data/kalvi_memory.db*`, confidential uploads in `backend/data/approved_docs/*`, `*.sql`, `backups/`, and `.venv/`.

---

## 2. Local Development

### Frontend (React + Vite on port `4455`)
```powershell
npm install
copy .env.example .env.local   # Optional; leave VITE_API_BASE_URL empty for mock preview
npm run dev
```

### Backend (FastAPI on port `8000`)
```powershell
copy backend\.env.example backend\.env
python -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

- Health check: `http://127.0.0.1:8000/api/ai/health`
- Interactive API docs (non-production only): `http://127.0.0.1:8000/api/ai/docs`
- Vite dev proxy forwards `/api/ai/*` to `http://127.0.0.1:8000`.

---

## 3. Knowledge Base Ingestion (Persistent ChromaDB)

```powershell
# Incremental sync (SHA-256 duplicate detection + stale chunk pruning)
backend\.venv\Scripts\python.exe backend\scripts\ingest_knowledge.py --verify-persistence

# Full rebuild (e.g. after switching embedding model/provider in backend/.env)
backend\.venv\Scripts\python.exe backend\scripts\ingest_knowledge.py --reset --verify-persistence
```

> **Note:** Private dashboards, LMS pages, auth modals, navigation menus, and conversation memory DBs are strictly excluded from ingestion.

---

## 4. Testing & Build Verification

```powershell
# Backend unit, integration, security, RAG accuracy, RBAC & memory tests
backend\.venv\Scripts\python.exe -m pytest backend\tests -v

# Frontend production build
npm run build
```

---

## 5. Production Deployment (Docker Compose + Nginx HTTPS)

1. Prepare environment files on the server (never commit them):
   - Copy `backend/.env.example` → `backend/.env` and set real `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL_NAME`, `AI_EMBEDDING_MODEL`, `AUTH_JWT_SECRET` (random 32+ bytes), `ALLOWED_ORIGINS`, `AI_MAX_DAILY_REQUESTS`, `AI_DAILY_BUDGET_USD`, and optional `SENTRY_DSN`.
   - For **MySQL**, set `DATABASE_URL=mysql+pymysql://<user>:<pass>@mysql:3306/kalvinet_ai` and provide `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` in your shell/compose `.env`.
2. Start the stack:
   ```bash
   # Default (React + Nginx + FastAPI + persistent ChromaDB + SQLite fallback)
   docker compose up -d --build

   # With optional MySQL 8.4 database
   docker compose --profile mysql up -d --build
   ```
3. Run the initial knowledge base sync into the persistent Docker volume:
   ```bash
   docker compose --profile jobs run --rm rag-sync
   ```
4. **Enable HTTPS (TLS 1.2/1.3):**
   - Place `fullchain.pem` and `privkey.pem` inside `deploy/nginx/certs/`.
   - Uncomment the `443:443` port mapping in `docker-compose.yml` and the TLS `server` block in `deploy/nginx/kalvinet.conf`.
   - Reload Nginx: `docker compose exec frontend nginx -s reload`.
5. **Streaming Support (SSE):** `deploy/nginx/kalvinet.conf` explicitly sets `proxy_buffering off` and `chunked_transfer_encoding on` for `/api/ai/chat/stream`.
6. **Health Checks:**
   - Frontend/Nginx: `GET /healthz`
   - Backend/Kalvi AI: `GET /api/ai/health`
   - Admin usage & spend monitoring (requires `role == "admin"` JWT): `GET /api/admin/rag/usage`

---

## 6. Operations: Backups, Sync & Error Monitoring

- **Backups:**
  - Linux/macOS (cron-friendly): `bash deploy/scripts/backup.sh` (ChromaDB `tar.gz`, optional SQLite copy, optional `mysqldump | gzip`, 14-day retention).
  - Windows: `powershell -ExecutionPolicy Bypass -File deploy\scripts\backup_windows.ps1`.
- **Scheduled Knowledge Sync:** `bash deploy/scripts/sync_knowledge.sh`.
- **Error Monitoring:** Set `SENTRY_DSN` in `backend/.env` and install `sentry-sdk[fastapi]>=2.0.0`. `backend/app/core/monitoring.py` initializes Sentry with `send_default_pii=False` and scrubs API keys, bearer tokens, and 12-digit IDs prior to transmission.
- **AI Spending Caps:** Controlled via `AI_MAX_DAILY_REQUESTS` and `AI_DAILY_BUDGET_USD`; returns HTTP `429 usage_limit_exceeded` when exceeded.
