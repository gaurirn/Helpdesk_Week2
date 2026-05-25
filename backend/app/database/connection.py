"""
Database connection and session management using SQLAlchemy.
Uses SQLite for easy local setup — swap DATABASE_URL for PostgreSQL in production.
"""
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

# Resolve absolute path so the DB file is always next to main.py,
# regardless of which directory the process is started from.
_DB_PATH = Path(__file__).resolve().parent.parent.parent / "helpdesk.db"
DATABASE_URL = f"sqlite:///{_DB_PATH}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy models."""
    pass


def get_db():
    """FastAPI dependency — yields a DB session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables on first run."""
    from app.models import ticket  # noqa: F401
    Base.metadata.create_all(bind=engine)
