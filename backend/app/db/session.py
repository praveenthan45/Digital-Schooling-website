"""SQLAlchemy engine and session factory supporting MySQL (production) and SQLite (dev/test)."""

from pathlib import Path
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import sessionmaker

from app.db.models import Base

BACKEND_ROOT = Path(__file__).resolve().parents[2]


def normalize_database_url(raw_url: str) -> str:
    """Resolve relative sqlite:/// paths inside backend/ while leaving mysql+pymysql:// untouched."""
    url = (raw_url or "").strip()
    if url.startswith("sqlite:///") and not url.startswith("sqlite:///:memory:"):
        rel_path = url[len("sqlite:///") :]
        db_path = Path(rel_path)
        if not db_path.is_absolute():
            db_path = (BACKEND_ROOT / db_path).resolve()
        db_path.parent.mkdir(parents=True, exist_ok=True)
        return f"sqlite:///{db_path.as_posix()}"
    return url


def create_db_engine(database_url: str) -> Engine:
    resolved = normalize_database_url(database_url)
    kwargs: dict = {"pool_pre_ping": True}
    if resolved.startswith("sqlite"):
        kwargs["connect_args"] = {"check_same_thread": False}
    engine = create_engine(resolved, **kwargs)

    if resolved.startswith("sqlite"):
        @event.listens_for(engine, "connect")
        def _set_sqlite_pragma(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    Base.metadata.create_all(bind=engine)
    return engine


def create_session_factory(engine: Engine) -> sessionmaker:
    return sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
