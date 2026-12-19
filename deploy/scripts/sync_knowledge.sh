#!/usr/bin/env bash
# Cron-ready knowledge base synchronization script (incremental SHA-256 deduplicated).
set -euo pipefail

if command -v docker >/dev/null 2>&1 && [ -f "./docker-compose.yml" ]; then
  docker compose --profile jobs run --rm rag-sync
else
  ./backend/.venv/bin/python backend/scripts/ingest_knowledge.py --verify-persistence
fi
