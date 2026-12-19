#!/usr/bin/env bash
# Backup persistent ChromaDB storage, approved documents, and MySQL/SQLite databases.
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

mkdir -p "$BACKUP_DIR"

# 1. Persistent ChromaDB backup
if [ -d "./backend/data/chroma" ]; then
  tar -czf "${BACKUP_DIR}/chroma_${STAMP}.tar.gz" -C ./backend/data chroma
  echo "Backed up ChromaDB -> ${BACKUP_DIR}/chroma_${STAMP}.tar.gz"
fi

# 2. Local SQLite conversation memory backup (if used)
if [ -f "./backend/data/kalvi_memory.db" ]; then
  cp "./backend/data/kalvi_memory.db" "${BACKUP_DIR}/kalvi_memory_${STAMP}.db"
  echo "Backed up SQLite -> ${BACKUP_DIR}/kalvi_memory_${STAMP}.db"
fi

# 3. Optional MySQL backup (enabled when MYSQL_HOST is set)
if [ -n "${MYSQL_HOST:-}" ] && [ -n "${MYSQL_DATABASE:-}" ]; then
  mysqldump \
    --host="${MYSQL_HOST}" \
    --port="${MYSQL_PORT:-3306}" \
    --user="${MYSQL_USER:-kalvi_user}" \
    --password="${MYSQL_PASSWORD:-}" \
    --single-transaction \
    "${MYSQL_DATABASE}" | gzip > "${BACKUP_DIR}/mysql_${STAMP}.sql.gz"
  echo "Backed up MySQL -> ${BACKUP_DIR}/mysql_${STAMP}.sql.gz"
fi

# 4. Retention cleanup
find "$BACKUP_DIR" -type f -mtime +"$RETENTION_DAYS" -delete
echo "Backup complete (retention: ${RETENTION_DAYS} days)."
