import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, declarative_base

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
ENV_PATH = BACKEND_DIR / ".env"
if ENV_PATH.is_file():
    load_dotenv(dotenv_path=ENV_PATH, override=False)


def _resolve_database_url() -> str:
    raw_url = (os.getenv("DATABASE_URL") or "").strip()
    if not raw_url:
        return f"sqlite:///{(BACKEND_DIR / 'oorum_blood.db').as_posix()}"

    if raw_url.startswith("postgres://"):
        return "postgresql://" + raw_url[len("postgres://"):]

    if raw_url.startswith("sqlite:///") and not raw_url.startswith("sqlite:///:memory:"):
        sqlite_path = raw_url[len("sqlite:///"):]
        is_abs_win = len(sqlite_path) >= 2 and sqlite_path[1] == ":"
        if not sqlite_path.startswith("/") and not is_abs_win:
            resolved = (BACKEND_DIR / sqlite_path).resolve()
            return f"sqlite:///{resolved.as_posix()}"

    return raw_url


DATABASE_URL = _resolve_database_url()

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    echo=False
)

if DATABASE_URL.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
