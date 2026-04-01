"""
database/db.py — SQLAlchemy engine + session factory for SQLite.
Call `init_db()` once at app startup to create all tables.
"""

import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from contextlib import contextmanager

# Import config (adjust path if running standalone)
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from config import DATABASE_URL

logger = logging.getLogger(__name__)

# ─── Engine & Session ─────────────────────────────────────────────────────────
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},   # needed for SQLite + Flask
    echo=False,                                   # set True for SQL query logging
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# ─── Declarative Base (shared across models) ──────────────────────────────────
Base = declarative_base()


# ─── Helper: get a DB session ─────────────────────────────────────────────────
@contextmanager
def get_db():
    """
    Context manager that provides a SQLAlchemy session and ensures it is
    always closed (and rolled back on error).

    Usage:
        with get_db() as db:
            db.add(some_record)
            db.commit()
    """
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception as exc:
        db.rollback()
        logger.error("DB session error, rolling back: %s", exc)
        raise
    finally:
        db.close()


def init_db():
    """
    Create all tables defined in SQLAlchemy models.
    Import models here so they register with Base before create_all().
    """
    from database import models  # noqa: F401 — registers ORM models
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created / verified at: %s", DATABASE_URL)
